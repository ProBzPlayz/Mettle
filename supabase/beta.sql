-- Run once in a NEW Supabase project's SQL editor, after replacing the placeholder.
begin;
create schema mettle;
revoke all on schema mettle from public, anon, authenticated;
create table mettle.cohort (
 singleton boolean primary key default true check (singleton),
 owner_email text not null check (owner_email = lower(trim(owner_email)) and owner_email like '%_@_%._%' and owner_email <> 'replace-me@example.com'),
 taken integer not null default 0 check (taken between 0 and 10)
);
insert into mettle.cohort(owner_email) values (lower(trim('REPLACE-ME@example.com')));
create table mettle.members (
 id uuid primary key references auth.users(id) on delete cascade,
 seat smallint unique not null check (seat between 0 and 10),
 state jsonb check (jsonb_typeof(state)='object' and octet_length(state::text)<=2000000),
 revision bigint not null default 0,
 joined timestamptz not null default now()
);
alter table mettle.cohort enable row level security;
alter table mettle.members enable row level security;

-- Lock the single counter row on verification. The update and Auth change
-- commit together. Deleting a tester never recycles their first-ten place.
create function mettle.admit() returns trigger language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 if new.email_confirmed_at is null or new.email is null then return new; end if;
 if exists(select 1 from mettle.members where id=new.id) then return new; end if;
 if exists(select 1 from mettle.cohort where owner_email=lower(new.email)) then
   n:=0;
 else
   update mettle.cohort set taken=taken+1 where taken<10 returning taken into n;
   if n is null then raise exception 'Beta full'; end if;
 end if;
 insert into mettle.members(id,seat) values(new.id,n);
 return new;
end $$;
create trigger mettle_verified after insert or update of email_confirmed_at on auth.users
 for each row execute function mettle.admit();

create function public.beta_remaining() returns integer language sql stable security definer set search_path='' as $$
 select 10-taken from mettle.cohort
$$;
create function mettle.current_member() returns uuid language sql stable security definer set search_path='' as $$
 select u.id from auth.users u join auth.sessions s on s.user_id=u.id
 where u.id=auth.uid() and s.id=(auth.jwt()->>'session_id')::uuid
 and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<=now())
 and (s.not_after is null or s.not_after>now())
$$;
create function public.beta_learner() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('id',m.id,'email',u.email,'state',m.state,'revision',m.revision,'seat',m.seat)
 from mettle.members m join auth.users u on u.id=m.id where m.id=mettle.current_member()
$$;
create function public.beta_save(member_id uuid, expected bigint, payload jsonb) returns bigint language sql security definer set search_path='' as $$
 update mettle.members set state=payload, revision=revision+1
 where id=mettle.current_member() and id=member_id and revision=expected
 returning revision
$$;
revoke execute on all functions in schema mettle from public,anon,authenticated;
revoke execute on function public.beta_remaining(),public.beta_learner(),public.beta_save(uuid,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.beta_remaining() to anon,authenticated;
grant execute on function public.beta_learner(),public.beta_save(uuid,bigint,jsonb) to authenticated;
commit;
