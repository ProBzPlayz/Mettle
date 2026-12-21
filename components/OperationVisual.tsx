import {
  ArrowDown,
  ArrowRight,
  Filter,
  ShieldAlert,
  UserRound,
  KeyRound,
  ClipboardList,
  RefreshCcw,
} from "lucide-react";
import type { Block } from "@/lib/schema";
import { classes } from "@/lib/operation";
const diagrams = {
  questions: [
    "Is the information necessary for this workflow step?",
    "Is the learner or organisation authorised to use it?",
    "Where may it be stored or transmitted?",
    "Who may access it?",
  ],
  access: [
    ["Identity", "Who is using the account or system?"],
    ["Permission", "What may that person or workflow access or change?"],
    ["Record", "What happened, and can it be reviewed?"],
    ["Lifecycle", "When is access granted, reviewed, changed, or removed?"],
  ],
  privacy: [
    ["Purpose", "Why is the information used?"],
    ["Necessity", "Is each field needed?"],
    ["Authority", "Is the organisation allowed to use it?"],
    ["Notice", "Do relevant people know what is happening where required?"],
    ["Access", "Who can see or change it?"],
    ["Sharing", "Which providers or systems receive it?"],
    ["Retention", "How long is it kept?"],
    [
      "Rights and requests",
      "How are corrections, restrictions, or other applicable requests handled?",
    ],
    ["Incident response", "What happens if information is exposed or misused?"],
  ],
  sources: [
    "Source identified",
    "Permission or licence checked",
    "Data used as needed",
    "Transformation recorded",
    "Output reviewed",
    "Attribution or ownership handled",
    "Publication or use approved",
  ],
  roles: [
    ["Owner", "responsible for the workflow’s purpose and operation."],
    ["Operator", "runs or monitors the workflow."],
    ["Reviewer", "checks outputs and makes permitted decisions."],
    ["Escalation contact", "handles exceptions or higher-risk cases."],
    ["Affected person or group", "may experience the workflow’s result."],
    ["Maintainer", "updates instructions, tools, permissions, and tests."],
  ],
  decision: [
    [
      "Proceed to measured operation",
      "The purpose is acceptable, information handling is controlled, human responsibility is clear, and evidence supports the design.",
    ],
    [
      "Redesign",
      "The purpose may be acceptable, but the workflow has a fixable weakness in data, review, permissions, fairness, or scope.",
    ],
    [
      "Escalate for qualified review",
      "The task affects important rights, money, safety, health, employment, legal position, or sensitive information and needs specialist or authorised oversight.",
    ],
    [
      "Reject",
      "The purpose or proposed action is deceptive, harmful, unauthorised, prohibited, unreviewable, or cannot be controlled adequately.",
    ],
  ],
};
const examples = [
  "Published service name",
  "Practice case ID",
  "Partner pricing",
  "Contact address",
  "Health note",
];
const icons = [UserRound, KeyRound, ClipboardList, RefreshCcw];
export function OperationVisual({
  block: { title, layout },
}: {
  block: Extract<Block, { type: "operationVisual" }>;
}) {
  return (
    <figure className={"plate opReview op-" + layout}>
      <figcaption>{title}</figcaption>
      {layout === "classes" && (
        <>
          <p>Open a card to check how each field should be handled.</p>
          <div className="opClass">
            {classes.map((label, i) => (
              <details key={label}>
                <summary>
                  {label} · {examples[i]}
                </summary>
                {diagrams.questions.map((q, n) => (
                  <p key={q}>
                    {n + 1}. {q}
                  </p>
                ))}
              </details>
            ))}
          </div>
          <div className="opFunnel">
            <strong>
              <Filter size={17} />
              Minimum necessary information
            </strong>
            <p>Remove pricing, address and health note</p>
            <ArrowDown />
            <b>AI-assisted step · Service name and practice ID</b>
          </div>
        </>
      )}
      {layout === "access" && (
        <div className="opTriangle">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M50 10 L15 80 H85 Z M50 80 V100"
              stroke="currentColor"
              fill="none"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {diagrams.access.map(([name, copy], i) => {
            const Icon = icons[i];
            return (
              <div key={name}>
                <Icon size={20} />
                <strong>{name}</strong>
                {copy}
              </div>
            );
          })}
        </div>
      )}
      {layout === "privacy" && (
        <>
          <div className="opOrbit">
            {diagrams.privacy.map(([name, copy], i) => (
              <div key={name} className={i === 8 ? "opIncident" : ""}>
                <strong>{name}</strong>
                {copy}
              </div>
            ))}
            <b>Your workflow</b>
          </div>
          <p>
            The right answer depends on context and applicable requirements.
          </p>
        </>
      )}
      {layout === "sources" && (
        <div className="protoChain">
          {diagrams.sources.map((name, i) => (
            <div key={name}>
              {i > 0 && <ArrowDown size={18} />}
              <strong>{name}</strong>
              {i === 1 && (
                <div className="protoStop">
                  <ShieldAlert />
                  Unclear rights → Stop. Obtain permission or choose another
                  source.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {layout === "roles" && (
        <>
          <div className="relRails">
            {diagrams.roles.map(([name, copy], i) => (
              <div key={name}>
                <span>0{i + 1}</span>
                <div>
                  <strong>{name}</strong>
                  {copy}
                </div>
              </div>
            ))}
          </div>
          <p>
            The AI system is a component. Responsibility remains with the people
            and organisations that design, deploy, and use it.
          </p>
        </>
      )}
      {layout === "decision" && (
        <div className="opOutcomes">
          {diagrams.decision.map(([name, copy], i) => (
            <div key={name}>
              <span>
                0{i + 1} <ArrowRight size={16} />
              </span>
              <strong>{name}</strong>
              {copy}
            </div>
          ))}
        </div>
      )}
    </figure>
  );
}
