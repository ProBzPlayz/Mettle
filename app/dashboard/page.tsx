import Dashboard from "@/components/Dashboard";
import { courses, forNavigation } from "@/lib/content";
import { learner } from "@/lib/account";
export const metadata = { title: "My learning", robots: { index: false } };
export default async function Page() {
  const user = await learner();
  return (
    <section className="wrap page stack">
      <h1>My learning</h1>
      {user.mode === "preview" && (
        <div className="notice">
          Local mode · Progress, project drafts and saved courses stay in this
          browser. Accounts and enrolment are not available yet.
        </div>
      )}
      <Dashboard courses={courses.map((c) => forNavigation(c))} />
    </section>
  );
}
