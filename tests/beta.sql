-- Isolated PostgreSQL test fixture. Never run against a connected project.
create role anon;
create role authenticated;
create schema auth;
create table auth.users(id uuid primary key default gen_random_uuid(),email text,email_confirmed_at timestamptz,banned_until timestamptz);
create table auth.sessions(id uuid primary key default gen_random_uuid(),user_id uuid,not_after timestamptz);
create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;
create function auth.jwt() returns jsonb language sql as $$ select jsonb_build_object('session_id',current_setting('test.session')) $$;
-- migration
insert into auth.users(email) values ('unverified@example.org');
insert into auth.users(email,email_confirmed_at) select n||'@example.org',now() from generate_series(1,10) n;
do $$
declare own uuid; sid uuid;
begin
assert public.beta_remaining()=0;
begin
update auth.users set email_confirmed_at=now() where email='unverified@example.org';
raise exception 'Unexpected admission';
exception when raise_exception then if sqlerrm<>'Beta full' then raise; end if;
end;
insert into auth.users(email,email_confirmed_at) values ('OWNER@example.org',now()) returning id into own;
assert (select count(*) from mettle.members)=11;
assert (select seat from mettle.members where id=own)=0;
insert into auth.sessions(user_id) values(own) returning id into sid;
perform set_config('test.uid',own::text,true);
perform set_config('test.session',sid::text,true);
assert public.beta_save(own,0,'{"saved":[]}')=1;
assert public.beta_save(own,0,'{}') is null;
assert public.beta_save((select id from mettle.members where seat=1),0,'{}') is null;
assert public.beta_learner()->>'revision'='1';
assert not has_function_privilege('anon','public.beta_learner()','EXECUTE');
assert not has_schema_privilege('authenticated','mettle','USAGE');
delete from auth.sessions where id=sid;
assert public.beta_learner() is null;
end $$;