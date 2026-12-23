import Link from "next/link";
import { learner } from "@/lib/account";
import { ArrowRight, CirclePlay } from "lucide-react";
import { meta, site } from "@/lib/site";
import { courses, samplePath } from "@/lib/content";
import { Cards } from "@/components/Cards";
import { Method } from "@/components/Method";
import Image from "next/image";
export const metadata = meta(site.tagline.join(" "), "/");
export default async function Home() {
  const member = await learner();
  return (
    <>
      <section className="hero">
        <Image
          alt=""
          src="/trail.webp"
          width={2079}
          height={756}
          preload
          className="landscape"
        />
        <div className="wrap">
          <div className="intro">
            <h1>
              {site.tagline[0]}
              <br />
              {site.tagline[1].split(" ").slice(0, -1).join(" ")}{" "}
              <em>{site.tagline[1].split(" ").at(-1)}</em>
            </h1>
            <p>
              Turn knowledge into practical skills with clear lessons,
              interactive exercises and real-world projects.
            </p>
            <div className="actions">
              <Link className="btn" href="/courses">
                Explore courses <ArrowRight size={20} />
              </Link>
              <Link className="textLink" href={member ? samplePath : "/signup"}>
                {member ? (
                  <>
                    <CirclePlay size={23} /> Start Module 0
                  </>
                ) : (
                  "Join the free beta"
                )}
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap collection">
        <div className="row sectionTitle">
          <h2>Our courses</h2>
          <Link href="/courses" className="textLink">
            View all courses <ArrowRight size={18} />
          </Link>
        </div>
        <Cards
          courses={courses
            .slice(0, 6)
            .map(({ id, title, category, cover, status }) => ({
              id,
              title,
              category,
              cover,
              status,
            }))}
        />
      </section>
      <Method />
      <section className="wrap feature">
        <div className="stack">
          <span className="label">Featured course</span>
          <h2>{courses[0].title}</h2>
          <p>{courses[0].description}</p>
          <Link href={"/courses/" + courses[0].id} className="btn">
            See course outline <ArrowRight />
          </Link>
        </div>
        <Image alt="" src={courses[0].cover} width={720} height={356} />
      </section>
    </>
  );
}
