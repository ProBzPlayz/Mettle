import Dashboard from "@/components/Dashboard";
import { courses, forNavigation } from "@/lib/content";
import { requireLearner } from "@/lib/account";
import { Profile } from "@/components/Account";
import { remaining } from "@/lib/supabase";
export const metadata = { title: "My learning", robots: { index: false } };
export default async function Page() {
  const user = await requireLearner("/dashboard");
  const left = user.seat === 0 ? await remaining() : null;
  return (
    <section className="wrap page stack">
      {user.id === "preview" ? (
        <>
          <h1>My learning</h1>
          <p className="notice">
            Local preview · Changes stay in this browser.
          </p>
        </>
      ) : (
        <Profile email={user.email} owner={user.seat === 0} />
      )}
      {left !== null && (
        <p className="notice">
          {10 - left} of 10 tester places claimed · Your owner place is
          separate.
        </p>
      )}
      <Dashboard courses={courses.map((c) => forNavigation(c))} />
    </section>
  );
}
