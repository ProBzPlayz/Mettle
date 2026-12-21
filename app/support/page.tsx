import { meta } from "@/lib/site";
import Link from "next/link";
export const metadata = meta(
  "Contact & support",
  "/support",
  "Get help with lessons, saved courses and downloads.",
);
export default function Page() {
  const email = process.env.SUPPORT_EMAIL;
  return (
    <section className="wrap page narrow stack">
      <h1>Contact & support</h1>
      <h2>Learning on Mettle</h2>
      <details>
        <summary>Where is my progress saved?</summary>
        <p>
          Open{" "}
          <Link className="underline" href="/dashboard">
            My learning
          </Link>{" "}
          in the same browser and on the same device. Clearing site data or
          closing a private session can remove your progress.
        </p>
      </details>
      <details>
        <summary>Why can’t I complete a lesson?</summary>
        <p>
          Complete each required check first. Only published lessons can be
          opened while the course is in development.
        </p>
      </details>
      <details>
        <summary>Where are course files?</summary>
        <p>
          Find published downloads in the{" "}
          <Link className="underline" href="/resources">
            resource library
          </Link>
          . If a download fails, check your connection and browser download
          permissions.
        </p>
      </details>
      <h2>Contact Mettle</h2>
      {email && /^[^\s?@]+@[^\s?@]+\.[a-z]+$/i.test(email) ? (
        <a href={"mailto:" + email} className="textLink">
          {email}
        </a>
      ) : (
        <p>
          Direct support is not yet available. Contact details will appear here
          when confirmed.
        </p>
      )}
    </section>
  );
}
