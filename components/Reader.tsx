"use client";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  PanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Maximize2,
  Minimize2,
  Check,
  Type,
} from "lucide-react";
import Link from "next/link";
import type { Course } from "@/lib/schema";
import { lessonKey, keyOf, ready, summary, unmet } from "@/lib/progress";
import { Outline } from "./Outline";
import { useProgress } from "./Progress";
import { RenderBlock } from "./Blocks";
export default function Reader({
  course: c,
  current,
}: {
  course: Course;
  current: string;
}) {
  const { data, update, status } = useProgress();
  const [focus, setFocus] = useState(false),
    [open, setOpen] = useState(false);
  const { lessons, finished } = summary(c, data);
  const index = lessons.findIndex((x) => x.id === current);
  const l = lessons[index],
    prev = lessons[index - 1],
    next = lessons[index + 1];
  const key = lessonKey(c, l),
    courseKey = keyOf(c);
  const path = "/learn/" + c.id + "/";
  const done = finished(l);
  const allowed = ready(c, l, data);
  const prerequisite = unmet(c, l, data);
  const pending = prerequisite?.lessons.find((x) => !finished(x));
  const moduleIndex = c.modules.findIndex((m) => m.lessons.includes(l));
  useEffect(() => {
    update((r) => ({ ...r, last: { ...r.last, [courseKey]: current } }));
  }, [update, courseKey, current]);
  return (
    <div
      className={
        "reader " +
        (focus ? "focusMode" : data.collapsed ? "outlineHidden" : "")
      }
    >
      <div className="tools row">
        <div className="flex items-center gap-4">
          {!focus && (
            <button
              className="desktopOutline textLink"
              aria-controls="sidebar"
              aria-expanded={!data.collapsed}
              onClick={() => update((r) => ({ ...r, collapsed: !r.collapsed }))}
            >
              {data.collapsed ? (
                <PanelLeftOpen size={19} />
              ) : (
                <PanelLeftClose size={19} />
              )}
              {data.collapsed ? "Show outline" : "Hide outline"}
            </button>
          )}
          <Link className="textLink" href={"/courses/" + c.id}>
            <ArrowLeft size={18} />
            Course overview
          </Link>
        </div>
        <div className="flex gap-1">
          <button
            aria-label="Large text"
            aria-pressed={data.large}
            title="Large text"
            className="icon"
            onClick={() => update((r) => ({ ...r, large: !r.large }))}
          >
            <Type size={20} />
          </button>
          <button
            aria-label={focus ? "Exit focus mode" : "Focus mode"}
            title={focus ? "Exit focus mode" : "Focus mode"}
            className="icon"
            onClick={() => {
              setFocus(!focus);
              setOpen(false);
            }}
          >
            {focus ? <Minimize2 size={19} /> : <Maximize2 size={19} />}
          </button>
          {!focus && (
            <button
              aria-label="Course outline"
              aria-controls="sidebar"
              aria-expanded={open}
              className="icon mobileOutline"
              onClick={() => setOpen(!open)}
            >
              <PanelLeft size={21} />
            </button>
          )}
        </div>
      </div>
      <div className="workspace">
        {!focus && (
          <aside id="sidebar" className={"sidebar " + (open ? "expanded" : "")}>
            <h2>{c.title}</h2>
            <Outline course={c} current={l.id} />
          </aside>
        )}
        <article className={"lesson stack " + (data.large ? "large" : "")}>
          <div className="label">
            Module {moduleIndex} ·{" "}
            {l.state === "demo" ? "Preview lesson" : "Lesson"} {moduleIndex}.
            {c.modules[moduleIndex].lessons.indexOf(l) + 1}
          </div>
          <h1>{l.title}</h1>
          {prerequisite && pending && (
            <div className="notice">
              You can read ahead. To mark this lesson complete, finish{" "}
              <Link className="underline" href={path + pending.id}>
                Module {c.modules.indexOf(prerequisite)} · {pending.title}
              </Link>
              .
            </div>
          )}
          <div className="localNote">
            {status === "Local preview"
              ? "Local preview · Saved in this browser."
              : "Account sync · " + status + "."}{" "}
            Use only fictional, public or redacted information.
          </div>
          <nav className="jumpList" aria-label="Jump to lesson activity">
            {l.blocks.map((b) =>
              "id" in b ? (
                <a href={"#work-" + b.id} key={b.id}>
                  {b.type === "choice"
                    ? "Activity"
                    : b.type === "check"
                      ? "Knowledge check"
                      : b.id === "projects"
                        ? "Simulation"
                        : b.id === "proposal"
                          ? "Project selection"
                          : b.title}
                  {data.passed.includes(key + ":" + b.id) ? " ✓" : ""}
                </a>
              ) : null,
            )}
          </nav>
          {l.state === "demo" && (
            <div className="demo">
              Demo · Progress is saved in this browser only.
            </div>
          )}
          {l.minutes && <span>{l.minutes} minutes</span>}
          {l.description && <p>{l.description}</p>}
          {l.objectives && (
            <section className="objective">
              <h3>Learning objective</h3>
              {l.objectives.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </section>
          )}
          {l.safety && <aside className="notice warn">{l.safety}</aside>}
          {l.blocks.map((b, i) =>
            b.type === "reading" &&
            b.style === "summary" &&
            !c.modules[moduleIndex].lessons.every(finished) ? null : (
              <RenderBlock item={b} base={key} key={key + ":" + i} />
            ),
          )}
          {l.references && (
            <section>
              <h2>References</h2>
              {l.references.map((x) => (
                <a
                  key={x.url}
                  className="block underline"
                  href={x.url}
                  rel="noreferrer"
                >
                  {x.title}
                </a>
              ))}
            </section>
          )}
          {l.checked && <p className="muted">Last checked {l.checked}</p>}
          {c.capstone && (
            <Link className="textLink" href={"/courses/" + c.id + "#project"}>
              View capstone checklist <ArrowRight size={17} />
            </Link>
          )}
          <div className="finish stack">
            {c.modules[moduleIndex].lessons.every(finished) && (
              <div className="notice" role="status">
                Module {moduleIndex} complete · All lessons and required
                activities finished.
              </div>
            )}
            {pending && (
              <Link className="textLink" href={path + pending.id}>
                Finish prerequisite · {pending.title}
              </Link>
            )}
            {!allowed && (
              <div className="pending">
                {l.blocks.map((b) =>
                  "id" in b &&
                  b.required &&
                  !data.passed.includes(key + ":" + b.id) ? (
                    <a key={b.id} href={"#work-" + b.id}>
                      {b.title || "Knowledge check"}
                    </a>
                  ) : null,
                )}
              </div>
            )}
            <div role="status">
              {done ? (
                <p className="flex gap-2 items-center">
                  <Check />
                  {l.state === "demo"
                    ? "Preview lesson complete"
                    : "Lesson complete"}
                </p>
              ) : (
                !allowed && (
                  <p className="muted">
                    {l.assessment === "review"
                      ? "Assessment pending. Grading is unavailable."
                      : "Finish the required activities to mark this lesson complete."}
                  </p>
                )
              )}
            </div>
            {!done && (
              <button
                className="btn"
                disabled={!allowed}
                onClick={() =>
                  update((r) =>
                    ready(c, l, r) && !r.done.includes(key)
                      ? { ...r, done: [...r.done, key] }
                      : r,
                  )
                }
              >
                <Check size={19} />
                Mark complete
              </button>
            )}
            <div className="row">
              {prev ? (
                <Link className="textLink" href={path + prev.id}>
                  <ArrowLeft size={18} />
                  Previous
                </Link>
              ) : (
                <span />
              )}
              <Link
                className={done ? "btn small" : "textLink"}
                href={next ? path + next.id : "/dashboard"}
              >
                {next ? "Next lesson" : "My learning"}
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
