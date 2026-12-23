import { requireLearner } from "@/lib/account";
import { Profile, Preferences } from "@/components/Account";
export const metadata = { title: "Account settings", robots: { index: false } };
export default async function Page() {
  const user = await requireLearner("/account");
  return (
    <section className="wrap page narrow stack">
      <Profile email={user.email} owner={user.seat === 0} />
      <Preferences />
    </section>
  );
}
