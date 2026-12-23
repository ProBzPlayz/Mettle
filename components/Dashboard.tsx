"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Settings2 } from "lucide-react";
import { Cards } from "./Cards";
import { Meter } from "./Outline";
import { useProgress } from "./Progress";
import { summary, blank, requiredIds, lessonKey } from "@/lib/progress";
import type { Course } from "@/lib/schema";
export default function Dashboard({ courses }: { courses: Course[] }) {
  const { data, update, status } = useProgress();
  const [confirm, setConfirm] = useState(false);
  const saved = courses.filter((c) => data.saved.includes(c.id));
  const stats = courses.map((c) => summary(c, data));
  return (
    <>
      <div className="betaStats">
        <div>
          <strong>{stats.filter((x) => x.last && !x.complete).length}</strong>In
          progress
        </div>
        <div>
          <strong>{stats.reduce((n, x) => n + x.count, 0)}</strong>Lessons
          complete
        </div>
        <div>
          <strong>{saved.length}</strong>Saved courses
        </div>
      </div>
      {[...courses]
        .sort(
          (a, b) =>
            Number(!!summary(b, data).last) - Number(!!summary(a, data).last),
        )
        .map((c) => {
          const { next, last, count, lessons, modules, complete } = summary(
            c,
            data,
          );
          if (!next) return null;
          const preview = lessons.some((l) => l.state === "demo");
          const pending = requiredIds(next).filter(
            (id) => !data.passed.includes(lessonKey(c, next) + ":" + id),
          );
          const path = "/learn/" + c.id + "/";
          return (
            <section key={c.id} className="panel dash">
              <Image alt="" src={c.cover} width={720} height={356} />
              <div className="stack">
                <span className="label">
                  {complete
                    ? "Course complete"
                    : count === lessons.length
                      ? "Available lessons complete"
                      : last
                        ? "Continue learning"
                        : preview
                          ? "Try the learning preview"
                          : "Start a course"}
                </span>
                <h2>
                  <Link href={"/courses/" + c.id}>{c.title}</Link>
                </h2>
                <Meter
                  count={count}
                  total={lessons.length}
                  label={preview ? "Preview lessons" : "Available lessons"}
                />
                {!preview && (
                  <p>
                    {modules} of {c.modules.length} modules complete
                  </p>
                )}
                {last && (
                  <Link className="muted underline" href={path + last.id}>
                    Last opened · {last.title}
                  </Link>
                )}
                {count !== lessons.length && (
                  <p>
                    Up next · {next.title}
                    {pending.length > 0 && " · " + pending.length + " required"}
                  </p>
                )}
                <div className="flex flex-wrap gap-4">
                  <Link
                    className="btn small"
                    href={
                      complete && c.capstone
                        ? path +
                          (c.id === "data-analysis"
                            ? "m9-6#work-package"
                            : "m9-6#work-portfolio")
                        : path + next.id
                    }
                  >
                    {complete && c.capstone
                      ? c.id === "data-analysis"
                        ? "Review analysis package"
                        : "Review portfolio"
                      : count === lessons.length
                        ? "Review lesson"
                        : last
                          ? "Continue"
                          : preview
                            ? "Preview a lesson"
                            : "Start lesson"}{" "}
                    <ArrowRight size={18} />
                  </Link>
                  {c.capstone && (
                    <Link
                      className="textLink"
                      href={"/courses/" + c.id + "#project"}
                    >
                      Capstone checklist
                    </Link>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      <section id="saved" className="stack mt-6">
        <h2>Saved courses</h2>
        {saved.length ? (
          <Cards courses={saved} />
        ) : (
          <>
            <p>Use the bookmark button on a course to keep it here.</p>
            <Link href="/courses" className="textLink">
              Explore courses <ArrowRight size={18} />
            </Link>
          </>
        )}
      </section>
      <section className="panel stack mt-5">
        <div className="row">
          <h3 className="flex items-center gap-2">
            <Settings2 size={20} />
            Reading preferences
          </h3>
          <Link className="textLink" href="/resources">
            Resource library <ArrowRight size={17} />
          </Link>
        </div>
        <label>
          <input
            type="checkbox"
            checked={data.large}
            onChange={() => update((r) => ({ ...r, large: !r.large }))}
          />{" "}
          Larger lesson text
        </label>
        {confirm ? (
          <div className="stack">
            <p>
              Remove all project drafts, progress, bookmarks and preferences
              {status === "Local preview"
                ? "from this browser"
                : "from your account on every device"}
              ?
            </p>
            <div className="flex flex-wrap gap-5">
              <button className="btn small" onClick={() => setConfirm(false)}>
                Cancel
              </button>
              <button
                className="danger"
                onClick={() => {
                  update((r) => (r.name ? { ...blank, name: r.name } : blank));
                  setConfirm(false);
                }}
              >
                Yes, clear data
              </button>
            </div>
          </div>
        ) : (
          <button className="danger" onClick={() => setConfirm(true)}>
            {status === "Local preview"
              ? "Clear local data"
              : "Reset learning data"}
          </button>
        )}
      </section>
    </>
  );
}
