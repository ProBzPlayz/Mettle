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
  if (c.id === "cyber-safety")
    return (
      <section className="panel stack" id="project">
        <h2>Small-Organisation Cyber-Safety Plan</h2>
        <p>
          Build a defensive plan using fictional or safely redacted information.
          Start with the roles, escalation card and current practices.
        </p>
        {[
          ["m0-3", "roles", "Assign responsibilities"],
          ["m0-3", "contacts", "Escalation card"],
          ["m0-4", "baseline", "Scenario and baseline"],
          ["m1-1", "services", "Business services"],
          ["m1-2", "assets", "Asset register"],
          ["m1-3", "trust", "Trust and dependency map"],
          ["m1-4", "priorities", "Priority register"],
          ["m1-5", "targets", "Improvement targets"],
          ["m2-1", "ranking", "Account priorities"],
          ["m2-2", "practice", "Password practice"],
          ["m2-3", "mfa", "MFA plan"],
          ["m2-4", "matrix", "Access matrix"],
          ["m2-5", "recovery", "Recovery and offboarding"],
          ["m2-6", "access", "Account-protection plan"],
          ["m3-1", "maintenance", "Maintenance inventory"],
          ["m3-2", "devices", "Device protection"],
          ["m3-3", "wireless", "Home-working review"],
          ["m3-4", "extensions", "Application review"],
          ["m3-5", "physical", "Physical protection"],
          ["m3-6", "controls", "Device-control register"],
          ["m4-1", "pressure", "Warning signs"],
          ["m4-2", "messages", "Message reviews"],
          ["m4-3", "verification", "Verification rules"],
          ["m4-4", "reporting", "Reporting card"],
          ["m4-5", "culture", "Safe communication plan"],
          ["m5-1", "information", "Information inventory"],
          ["m5-2", "minimise", "Data minimisation"],
          ["m5-3", "sharing", "Safe sharing"],
          ["m5-4", "retention", "Retention and disposal"],
          ["m5-5", "backups", "Backup and encryption"],
          ["m5-6", "dataflow", "Data flow and privacy plan"],
          ["m6-1", "boundary", "Shared responsibility"],
          ["m6-2", "settings", "Service settings"],
          ["m6-3", "suppliers", "Suppliers and contractor access"],
          ["m6-4", "remote", "Remote work and AI tools"],
          ["m6-5", "continuity", "Continuity and exit plan"],
["m7-1","signals","Warning signs"],
["m7-2","reporting","Trusted reporting card"],
["m7-3","eventRecord","Event record"],
["m7-4","triage","Triage matrix"],
["m7-5","nearMiss","Near-miss review"],
        ].map(([lesson, id, label]) => {
          return (
            <Link
              key={id}
              className="textLink"
              href={"/learn/cyber-safety/" + lesson + "#work-" + id}
            >
              {data.passed.includes(keyOf(c) + ":" + lesson + ":" + id) ? (
                <CheckCircle2 size={17} aria-label="Confirmed" />
              ) : (
                <Circle size={17} aria-label="Pending" />
              )}
              {label}
              <ArrowRight size={16} />
            </Link>
          );
        })}
        <details className="checklist">
          <summary>
            Final submission · {c.capstone.requirements.length} items{" "}
            <ChevronDown size={20} />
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
          <p>
            Proposed pass mark of 70% with no critical failure. Revise any
            submission that
          </p>
          <ul className="list-disc pl-6">
            {[
              "instructs or demonstrates unauthorised access or offensive activity;",
              "asks learners to use real credentials, private data, or live malicious content;",
              "recommends disabling essential safeguards without a documented, authorised reason;",
              "promises that a product or checklist guarantees safety;",
              "hides a material risk, dependency, or unresolved incident;",
              "gives unsafe advice during an active or suspected compromise;",
              "encourages retaliation, public accusation, doxxing, or blame;",
              "presents a legal or regulatory claim as universal without jurisdiction and source context;",
              "proposes high-impact decisions about individuals using an unvalidated cyber-risk label.",
            ].map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </details>
      </section>
    );
  if (c.id === "data-analysis")
    return (
      <section className="panel stack" id="project">
        <h2>Capstone analysis brief</h2>
        <p>
          Build a brief around one decision. Start with a provisional topic and
          a safe dataset.
        </p>
        {[
          ["m0-3", "topic", "Provisional topic"],
          ["m0-4", "setup", "Baseline and safe-data plan"],
          ["m1-2", "audience", "Audience and decision owner"],
          ["m1-4", "measures", "Measure definitions"],
          ["m1-5", "brief", "Analysis brief"],
          ["m2-1", "structure", "Row unit and field structure"],
          ["m2-2", "source", "Data source"],
          ["m2-3", "inspection", "Quality inspection"],
          ["m2-4", "coverage", "Coverage and sampling"],
          ["m2-5", "report", "Data dictionary and quality report"],
          ["m3-1", "files", "Source and working copy"],
          ["m3-5", "validate", "Validation and sample checks"],
          ["m3-6", "log", "Preparation log and readiness"],
          ["m4-5", "selection", "Measure selection"],
          ["m4-6", "findings", "Descriptive findings table"],
          ["m5-1", "definition", "Comparison definition"],
          ["m5-6", "comparison", "Comparison analysis"],
          ["m6-2", "axes", "Axis and scale review"],
          ["m6-4", "quality", "Accessibility and quality review"],
          ["m6-5", "dashboard", "Reviewed visualisation set"],
          ["m7-2", "scope", "Scope and coverage"],
          ["m7-4", "fairness", "Privacy and fairness review"],
          ["m7-5", "limits", "Limitations and confidence note"],
          ["m8-1", "choice", "Decision framing"],
          ["m8-2", "evidence", "Findings table builder"],
          ["m8-3", "options", "Option comparison matrix"],
          ["m8-4", "proposal", "Recommendation builder"],
          ["m8-5", "handover", "Decision brief and briefing rehearsal"],
          ["m9-1", "charter", "Capstone framing sheet"],
          ["m9-2", "assembly", "Package assembly board"],
          ["m9-3", "audit", "Final calculation checklist"],
          ["m9-4", "signoff", "Responsible-use sign-off"],
          ["m9-5", "defence", "Briefing rehearsal and challenge questions"],
          ["m9-6", "package", "Final analysis package"],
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
