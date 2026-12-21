import {
  ArrowDown,
  ArrowRight,
  ListChecks,
  ShieldAlert,
  CheckCircle2,
  Filter,
  OctagonX,
} from "lucide-react";
import type { Block } from "@/lib/schema";
const pattern = [
  ["Role", "What function is the system performing?"],
  ["Objective", "What precise result is needed?"],
  ["Source boundary", "Which information may be used?"],
  ["Process", "What steps should be followed?"],
  ["Constraints", "What must not be added, changed, or done?"],
  ["Output contract", "What fields and format are required?"],
  [
    "Uncertainty rule",
    "What should happen when information is missing or unclear?",
  ],
  ["Escalation rule", "When must the result go to a person?"],
  ["Examples", "What do acceptable and unacceptable results look like?"],
];
const paths = [
  ["Yes, information is clear and in scope", "produce the defined output."],
  [
    "Required information is missing",
    "mark missing and request clarification.",
  ],
  ["Sources conflict", "preserve conflict and escalate."],
  ["Input is outside approved categories", "route to human review."],
  [
    "Request is unsafe, prohibited, or unauthorised",
    "refuse the task and stop.",
  ],
  ["Tool or system fails", "use the documented fallback or stop safely."],
];
const record = [
  ["source_id", "CASE-014", "Practice reference"],
  ["requested_service", "Consultation", "Enquiry text"],
  ["preferred_timing", "Not stated", "Missing field rule"],
  ["questions", "What do you need?", "Sender’s words"],
  ["missing_information", "Order reference", "Required fields"],
  ["review_flag", "Human review", "Incomplete case"],
  ["source_notes", "Timing absent", "Source check"],
  ["prohibited_actions", "No sending", "Approval rule"],
];
export function InstructionVisual({
  block: { layout, title },
}: {
  block: Extract<Block, { type: "instructionVisual" }>;
}) {
  return (
    <figure className={"plate guide " + layout}>
      <figcaption>{title}</figcaption>
      {layout === "pattern" && (
        <>
          <div className="guideGrid">
            {pattern.map(([a, b], i) => (
              <div className="guideCard" key={a}>
                <small>0{i + 1}</small>
                <strong>{a}</strong>
                {b}
              </div>
            ))}
          </div>
          <p>
            The instruction is one control inside the workflow. It is not a
            substitute for access controls, review, testing, or governance.
          </p>
        </>
      )}
      {layout === "filter" && (
        <div className="guideFlow">
          <div className="guideCard">
            <strong>Original material</strong>
            <div className="guideTags">
              {[
                "Customer name",
                "Personal contact details",
                "Service request",
                "Preferred timing",
                "Unrelated private comment",
                "Internal account reference",
                "Requested questions",
              ].map((x, i) =>
                [2, 3, 6].includes(i) ? (
                  <span key={x}>{x}</span>
                ) : (
                  <del key={x}>{x}</del>
                ),
              )}
            </div>
          </div>
          <div className="guideHeading">
            <Filter size={18} />
            Need for this task?
          </div>
          <div className="guideCard">
            <strong>Practice input</strong>
            <div className="guideTags">
              {[
                "Service request",
                "Preferred timing",
                "Requested questions",
                "CASE-014",
              ].map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
          </div>
          <ArrowDown />
          <div className="guideCard">
            <strong>Internal fields</strong>
            <code>
              source_id · requested_service · preferred_timing · questions ·
              review_flag
            </code>
          </div>
          <p>
            Remove, mask, or replace information that the AI-assisted step does
            not need.
          </p>
        </div>
      )}
      {layout === "fields" && (
        <div className="guideCompare">
          <div className="guideCard">
            <strong>Free-form answer</strong>The customer wants a consultation
            about a delayed order. <mark>Tuesday should suit them.</mark> We
            should <mark>confirm the appointment now.</mark>
            <p>
              Neither the timing nor the authority to book appears in the
              enquiry.
            </p>
          </div>
          <div className="guideCard">
            <strong>Reviewable output</strong>
            {record.map(([label, value, source]) => (
              <div className="guideRow" key={label}>
                <div>
                  <code>{label}</code>
                  <p>{value}</p>
                </div>
                <ArrowRight size={16} />
                <span>{source}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {layout === "cases" && (
        <>
          <div className="guideHeading">
            Rule being tested · Never invent a date
          </div>
          <div className="guideGrid">
            {[
              [
                "Positive example",
                "“Friday works for me.”",
                "Preferred timing · Friday",
                "Preserve the stated preference.",
              ],
              [
                "Boundary example",
                "“Can we meet soon?”",
                "Timing · Not stated",
                "Flag for review. No date is given.",
              ],
              [
                "Negative example",
                "“Can we meet soon?”",
                "Timing · Tuesday",
                "Reject this output. The date is invented.",
              ],
            ].map(([name, a, b, c], i) => (
              <div key={name} className="guideCard">
                <ArrowDown />
                {i === 0 ? (
                  <CheckCircle2 />
                ) : i === 1 ? (
                  <ShieldAlert />
                ) : (
                  <OctagonX />
                )}
                <strong>{name}</strong>
                {a}
                <b>{b}</b>
                {c}
              </div>
            ))}
          </div>
        </>
      )}
      {layout === "paths" && (
        <>
          <div className="guideHeading">
            <ListChecks />
            Can the defined task be completed from approved information?
          </div>
          {paths.map(([a, b]) => (
            <div className="guideRow" key={a}>
              <span>{a}</span>
              <ArrowRight size={18} />
              <strong>{b}</strong>
            </div>
          ))}
          <p>
            A refusal protects the workflow when the requested action is outside
            its purpose or controls.
          </p>
        </>
      )}
    </figure>
  );
}
