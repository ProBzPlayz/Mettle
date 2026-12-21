import { getCourse, forNavigation } from "@/lib/content";
import { meta, site } from "@/lib/site";
import { available } from "@/lib/progress";
import { Save, Status } from "@/components/Cards";
import { Outline, Project } from "@/components/Outline";
import Link from "next/link";
import Image from "next/image";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const c = getCourse((await params).id);
  return meta(
    c.title,
    "/courses/" + c.id,
    c.description || c.title + " • " + c.status + " at Mettle.",
    c.cover,
  );
}
export default async function Page({ params }: Props) {
  const c = getCourse((await params).id);
  const first = available(c)[0];
  return (
    <article itemScope itemType="https://schema.org/Course">
      <section className="tint">
        <div className="wrap overview">
          <Link href="/courses" className="textLink">
            <ArrowLeft size={17} />
            All courses
          </Link>
          <div className="feature">
            <div className="stack">
              <div className="flex items-center flex-wrap gap-3">
                <span className="label">{c.category}</span>
                <Status value={c.status} />
              </div>
              <h1 itemProp="name">{c.title}</h1>
              {c.description && <p itemProp="description">{c.description}</p>}
              <div className="flex gap-3 flex-wrap">
                {first && (
                  <Link
                    className="btn"
                    href={"/learn/" + c.id + "/" + first.id}
                  >
                    {first.state === "demo"
                      ? "Preview a lesson"
                      : "Start learning"}{" "}
                    <ArrowRight size={18} />
                  </Link>
                )}
                <Save course={forNavigation(c)} full />
              </div>
              <span className="muted">{site.price}</span>
            </div>
            <Image alt="" src={c.cover} width={720} height={356} preload />
          </div>
        </div>
      </section>
      <div className="wrap page syllabus">
        <div className="stack">
          {c.modules.length ? (
            <>
              <h2>Course outline</h2>
              <p>
                {c.modules.length} modules ·{" "}
                {c.modules.flatMap((m) => m.lessons).length} lessons
                {first?.state === "demo"
                  ? " planned. Preview lessons use demonstration material."
                  : available(c).length ===
                      c.modules.flatMap((m) => m.lessons).length
                    ? " available."
                    : " planned. " +
                      available(c).length +
                      " lessons available."}
              </p>
              <Outline course={forNavigation(c)} />
            </>
          ) : (
            <>
              <h2>Course details</h2>
              <p>
                The full outline and learning outcomes are still being prepared.
                You can save this course to find it again in My learning.
              </p>
              <Link className="textLink" href="/how-it-works">
                How learning works <ArrowRight size={18} />
              </Link>
            </>
          )}
          {c.capstone && <Project course={forNavigation(c)} />}
        </div>
        <aside className="stack">
          {c.audience && (
            <>
              <h3>Who it’s for</h3>
              <p>{c.audience}</p>
            </>
          )}
          {c.prerequisites && <p>Prerequisites • {c.prerequisites}</p>}
          {c.duration && <p>Duration • {c.duration}</p>}
          {c.outcomes ? (
            <>
              <h3>Learning outcomes</h3>
              <ul className="outcomes">
                {c.outcomes.map((x) => (
                  <li key={x}>
                    <Check size={17} />
                    {x}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="panel stack">
              <h3>Explore the catalogue</h3>
              <Link className="textLink" href="/courses">
                View all courses <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
