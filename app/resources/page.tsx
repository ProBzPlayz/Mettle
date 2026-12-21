import { courses } from "@/lib/content";
import { available } from "@/lib/progress";
import { meta } from "@/lib/site";
import { Resource } from "@/components/Blocks";
import Link from "next/link";
export const metadata = meta(
  "Resource library",
  "/resources",
  "Download resources grouped by Mettle course and lesson.",
);
export default function Page() {
  const groups = courses
    .map((c) => ({
      c,
      items: available(c).flatMap((l) =>
        l.blocks
          .filter((b) => b.type === "resource")
          .map((item) => ({ l, item })),
      ),
    }))
    .filter((g) => g.items.length);
  return (
    <section className="wrap page narrow stack">
      <h1>Resource library</h1>
      {groups.length ? (
        groups.map(({ c, items }) => (
          <div className="stack mt-4" key={c.id}>
            <h2>{c.title}</h2>
            {items.map(({ l, item }, i) => (
              <div key={i} className="stack">
                <Link className="textLink" href={"/learn/" + c.id + "/" + l.id}>
                  {l.title}
                </Link>
                <Resource item={item} />
              </div>
            ))}
          </div>
        ))
      ) : (
        <p>No resources have been published yet.</p>
      )}
    </section>
  );
}
