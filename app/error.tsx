"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="page wrap narrow stack">
      <h1>We couldn’t load this page</h1>
      <p>Check your connection and try again.</p>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
