"use client";
import type { Course } from "@/lib/schema";
import { summary, keyOf } from "@/lib/progress";
import { useProgress } from "./Progress";
import { ChevronDown, CheckCircle2, Circle, ArrowRight } from "lucide-react";
import { portfolioData } from "@/lib/portfolio";
import Link from "next/link";
export function Meter({
  count,
  total,
  label,
}: {
  count: number;
  total: number;
  label: string;
}) {
  return (
    <div className="meter">
      <div className="row">
        <b>{label}</b>
        <span>
          {count} of {total}
        </span>
      </div>
      <progress aria-label={label} value={count} max={total} />
    </div>
  );
}
export function Outline({
  course: c,
  current,
}: {
  course: Course;
  current?: string;
}) {
  const { data } = useProgress();
  const { lessons, finished, count } = summary(c, data);
  return (
    <div className="outlineList">
      {current && (
        <Meter
          count={count}
          total={lessons.length}
          label={
            lessons.some((l) => l.state === "demo")
              ? "Preview lessons"
              : "Available lessons"
          }
        />
      )}
      {c.modules.map((m, i) => (
        <details
          key={m.id}
          open={current ? m.lessons.some((l) => l.id === current) : i === 0}
        >
          <summary>
            <span>
              <small>Module {i}</small>
              {m.title}
            </span>
            <ChevronDown size={18} />
          </summary>
          {m.description && <p>{m.description}</p>}
          <ol>
            {m.lessons.map((l) => (
              <li key={l.id}>
                {lessons.includes(l) ? (
                  <Link
                    href={"/learn/" + c.id + "/" + l.id}
                    aria-current={current === l.id ? "step" : undefined}
                  >
                    {finished(l) ? (
                      <CheckCircle2 size={17} aria-label="Completed" />
                    ) : (
                      <Circle size={16} />
                    )}
                    <span>{l.title}</span>
                    {l.state === "demo" && <small>Preview</small>}
                  </Link>
                ) : (
                  <span>
                    {l.title}
                    <small>Planned</small>
                  </span>
                )}
              </li>
            ))}
          </ol>
        </details>
      ))}
      {current && c.capstone && (
        <Link className="textLink mt-3" href={"/courses/" + c.id + "#project"}>
          Capstone checklist <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
export function Project({ course: c }: { course: Course }) {
  const { data } = useProgress();
  if (!c.capstone) return null;
  if (c.id === "data-analysis")
    return (
      <section className="panel stack" id="project">
        <h2>Capstone analysis brief</h2>
        <p>
          Build a brief around one decision. Start with a provisional topic and
          a safe dataset. Your work stays in this browser.
        </p>
        {[
          ["m0-3", "topic", "Provisional topic"],
          ["m0-4", "setup", "Baseline and safe-data plan"],
          ["m1-2", "audience", "Audience and decision owner"],
          ["m1-4", "measures", "Measure definitions"],
          ["m1-5", "brief", "Analysis brief"],
        ].map(([lesson, id, label]) => (
          <Link
            className="textLink"
            key={id}
            href={"/learn/" + c.id + "/" + lesson + "#work-" + id}
          >
            {data.passed.includes(keyOf(c) + ":" + lesson + ":" + id) ? (
              <CheckCircle2 size={17} aria-label="Confirmed" />
            ) : (
              <Circle size={17} aria-label="Pending" />
            )}
            {label} <ArrowRight size={16} />
          </Link>
        ))}
        <details className="checklist">
          <summary>
            Final submission · 16 items <ChevronDown size={20} />
          </summary>
          <ol className="list-decimal pl-6">
            {c.capstone.requirements.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </details>
        <details className="checklist">
          <summary>
            Proposed rubric <ChevronDown size={20} />
          </summary>
          <ul className="stack">
            {c.capstone.rubric.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="mt-4">
            At least 70% overall, with no critical failure involving fabricated
            calculations, concealed data changes, privacy violation,
            discriminatory analysis, deceptive communication or a materially
            unsupported high-impact recommendation.
          </p>
          <p>
            Further investigation, better data collection, maintaining the
            current process or withholding a conclusion can all be sound
            recommendations. This guide does not grade your work.
          </p>
        </details>
      </section>
    );
  const d = portfolioData(data, keyOf(c));
  return (
    <section id="project" className="stack panel">
      <h2>Capstone project</h2>
      <p>
        Build an 18-section portfolio from your course evidence. Review it
        locally and export a copy in lesson 9.6. No files are uploaded or graded
        here.
      </p>
      <Meter
        label="Sections with evidence"
        count={d.evidence.filter(Boolean).length}
        total={c.capstone.requirements.length}
      />
      <details className="checklist">
        <summary>
          Project requirements <ChevronDown size={20} />
        </summary>
        {c.capstone.requirements.map((x, i) => (
          <Link
            key={x}
            className="flex gap-2 py-2"
            href={"/learn/" + c.id + "/m9-6#section-" + i}
          >
            {d.evidence[i] ? (
              <CheckCircle2 size={17} aria-label="Present" />
            ) : (
              <Circle size={17} aria-label="Incomplete" />
            )}
            {x}
          </Link>
        ))}
      </details>
      <Link
        className="textLink"
        href={
          "/learn/" +
          c.id +
          (d.passed("portfolio") ? "/m9-6#work-portfolio" : "/m9-1")
        }
      >
        {d.passed("portfolio") ? "Review portfolio" : "Open capstone"} →
      </Link>
    </section>
  );
}
