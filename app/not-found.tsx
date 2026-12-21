import Link from "next/link";
export default function Missing() {
  return (
    <section className="page wrap narrow stack">
      <span className="label">404</span>
      <h1>Page unavailable</h1>
      <p>This page may have moved or the lesson may still be in development.</p>
      <Link href="/courses" className="btn">
        Browse courses
      </Link>
    </section>
  );
}
