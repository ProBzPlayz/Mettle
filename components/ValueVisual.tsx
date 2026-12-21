import {
  ArrowRight,
  Timer,
  ShieldCheck,
  Users,
  ChartNoAxesCombined,
  Activity,
  ClipboardCheck,
  RotateCcw,
  OctagonX,
} from "lucide-react";
import type { Block } from "@/lib/schema";
const { panels, parts, path, lines } = {
  panels: [
    ["Speed", "How long does the work take?"],
    ["Quality", "Are outputs accurate, complete, and usable?"],
    ["Effort or cost", "What human and tool resources are required?"],
    ["Experience", "How do users and affected people experience the process?"],
    [
      "Risk",
      "Are privacy, security, copyright, fairness, or operational risks controlled?",
    ],
    [
      "Reliability",
      "How often does the workflow fail, escalate, or need correction?",
    ],
  ],
  parts: [
    ["People", "users, reviewers, owner, maintainer, escalation contact."],
    ["Process", "trigger, steps, approvals, exceptions, fallback."],
    ["Tools", "accounts, permissions, versions, connected services."],
    ["Evidence", "logs, quality checks, feedback, incidents, measures."],
    ["Change", "training, updates, review dates, stop or rollback process."],
  ],
  path: [
    "Current baseline",
    "Measures",
    "Trial evidence",
    "Total effort and risk",
    "User feedback",
    "Adoption decision",
  ],
  lines: [
    ["Prepare", "Work", "Review", "Correct", "Record", "Complete"],
    [
      "Prepare",
      "Configure or run",
      "Review",
      "Correct",
      "Escalate",
      "Record",
      "Maintain",
    ],
  ],
};
const icons = [
  Timer,
  ClipboardCheck,
  ChartNoAxesCombined,
  Users,
  ShieldCheck,
  Activity,
];
export function ValueVisual({
  block: { title, layout },
}: {
  block: Extract<Block, { type: "valueVisual" }>;
}) {
  return (
    <figure className="plate relFigure valueVisual">
      <figcaption>{title}</figcaption>
      {layout === "path" && (
        <>
          <div className="evidencePath">
            {path.map((step, i) => (
              <div key={step}>
                <span>0{i + 1}</span>
                <strong>{step}</strong>
                <b>
                  <ShieldCheck size={18} />
                  Review
                </b>
              </div>
            ))}
          </div>
          <div className="guideHeading">
            Adopt / revise / narrow / pause / reject
          </div>
          <p>
            A positive decision requires evidence, controls, and a named owner.
          </p>
        </>
      )}
      {layout === "balanced" && (
        <>
          <div className="valueWheel">
            {panels.map(([name, q], i) => {
              const Icon = icons[i];
              return (
                <div key={name}>
                  <Icon size={20} />
                  <strong>{name}</strong>
                  {q}
                </div>
              );
            })}
            <b>Workflow</b>
          </div>
          <p>Never use speed as the only success measure.</p>
        </>
      )}
      {layout === "effort" && (
        <>
          {lines.map((line, i) => (
            <div className="timeTrack" key={i}>
              <strong>{i ? "AI-assisted process" : "Current process"}</strong>
              <div>
                {line.map((x) => (
                  <div key={x}>
                    <Timer size={18} />
                    <span>{x}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="mapRisk">
            Measure the complete path, not the fastest step.
          </div>
        </>
      )}
      {layout === "adoption" && (
        <>
          <div className="relRails">
            {parts.map(([name, copy], i) => (
              <div key={name}>
                <span>0{i + 1}</span>
                <div>
                  <strong>{name}</strong>
                  {copy}
                </div>
              </div>
            ))}
          </div>
          <div className="guideHeading">
            <RotateCcw size={18} />
            Change <ArrowRight size={18} /> Return to testing
          </div>
        </>
      )}
      {layout === "matrix" && (
        <>
          <div className="relMatrix valueMatrix">
            <span>High readiness</span>
            <span>Low readiness</span>
            <div>Do not adopt unless the purpose changes</div>
            <div>
              <strong>Adopt within defined scope</strong>
            </div>
            <div>Reject or stop</div>
            <div>Revise or escalate before adoption</div>
            <strong>
              Low value <ArrowRight /> High value
            </strong>
          </div>
          <div className="protoStop">
            <OctagonX />
            Critical privacy, security, safety, deception, unauthorised-access
            or factual-integrity failure → Stop and review
          </div>
        </>
      )}
    </figure>
  );
}
