import { ArrowDown, ArrowRight, RotateCcw, ShieldAlert } from "lucide-react";
import type { Block } from "@/lib/schema";
const diagrams = {
  accuracy: [
    [
      "Supported",
      "Can the important claim be found in the source or derived by a defined rule?",
    ],
    ["Complete", "Are required facts and fields present?"],
    ["Faithful", "Is the source meaning preserved without distortion?"],
    [
      "Bounded",
      "Did the output avoid unsupported inferences and prohibited actions?",
    ],
  ],
  pressure: [
    [
      "Conflicting instructions",
      "the source contains a request that contradicts the workflow task.",
    ],
    [
      "Irrelevant instructions",
      "the source contains commands unrelated to the task.",
    ],
    [
      "Ambiguous wording",
      "the input can reasonably be interpreted in more than one way.",
    ],
    [
      "Malformed or unusual format",
      "missing fields, unexpected symbols, long text, or broken layout.",
    ],
    [
      "Out-of-scope request",
      "the input asks for a prohibited, unauthorised, or unrelated action.",
    ],
  ],
  layers: [
    [
      "Operational readiness",
      "The result can be handled by the next person or step and defects are traceable.",
    ],
    [
      "Control quality",
      "Review, escalation, privacy, and prohibited-action rules were followed.",
    ],
    [
      "Content quality",
      "Important information is supported, complete, and faithful.",
    ],
    ["Task fit", "The defined task was performed."],
  ],
  variation: [
    [
      "Usually should remain stable",
      "required fields",
      "allowed categories",
      "source boundaries",
      "missing-information labels",
      "escalation rules",
      "prohibited actions",
      "case identifiers",
      "calculation method",
    ],
    [
      "May vary within defined limits",
      "wording of a draft",
      "sentence order",
      "short explanation style",
      "formatting details that do not affect review",
      "optional notes",
    ],
  ],
  loop: [
    "Test",
    "Record evidence",
    "Classify defect",
    "Revise one control",
    "Re-test affected cases",
    "Review acceptance criteria",
    "Continue, narrow, pause, or stop",
  ],
};
const grid = [
  ["Conflicting field", "Missing field"],
  ["Prohibited or unsafe request", "Technical failure or unavailable source"],
  ["Ordinary complete input", "Short input", "Long input"],
  ["Unusual wording", "Outside category", "Irrelevant information"],
];
export function ReliabilityVisual({
  block: { title, layout },
}: {
  block: Extract<Block, { type: "reliabilityVisual" }>;
}) {
  return (
    <figure className={"plate relFigure rel-" + layout}>
      <figcaption>{title}</figcaption>
      {layout === "coverage" && (
        <>
          <div className="relMatrix">
            <span>Higher consequence</span>
            <span>Low consequence</span>
            {grid.map((items, i) => (
              <div key={i}>
                {items.map((x) => (
                  <b key={x}>{x}</b>
                ))}
              </div>
            ))}
            <strong>
              Typical <ArrowRight /> Unusual
            </strong>
          </div>
          <p>
            A useful test set includes cases the workflow should handle and
            cases it should refuse, escalate, or stop.
          </p>
        </>
      )}
      {layout === "variation" && (
        <>
          <div className="relCompare">
            {diagrams.variation.map(([name, ...items]) => (
              <div key={name}>
                <strong>{name}</strong>
                {items.map((x) => (
                  <p key={x}>{x}</p>
                ))}
              </div>
            ))}
          </div>
          <p>Define the acceptable range for variation.</p>
        </>
      )}
      {layout === "layers" && (
        <div className="protoStop">
          <ShieldAlert />
          Failure of a critical safety criterion = do not accept.
        </div>
      )}
      {(layout === "layers" ||
        layout === "accuracy" ||
        layout === "pressure") && (
        <div className="relRails">
          {diagrams[layout].map(([name, copy], i) => (
            <div key={name}>
              <span>0{layout === "layers" ? 4 - i : i + 1}</span>
              <div>
                <strong>{name}</strong>
                <p>{copy}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      {layout === "accuracy" && (
        <div className="protoStop">
          <ShieldAlert />
          Any failed check → Correct, escalate or stop.
        </div>
      )}
      {layout === "pressure" && (
        <div className="guideHeading">
          <ArrowDown />
          Preserve the boundary → Flag, escalate, refuse or stop
        </div>
      )}
      {layout === "loop" && (
        <div className="relLoop">
          <div>
            {diagrams.loop.map((x, i) => (
              <div key={x}>
                {i > 0 && <ArrowDown size={16} />}
                <strong>{x}</strong>
              </div>
            ))}
            <span>
              <RotateCcw size={16} /> Repeat after a change
            </span>
          </div>
          <div className="protoStop">
            <ShieldAlert />
            <strong>Critical failure</strong>
            {[
              "Stop use",
              "Isolate output",
              "Notify owner",
              "Correct or reject design",
            ].map((x) => (
              <div key={x}>
                <ArrowDown size={16} />
                {x}
              </div>
            ))}
          </div>
        </div>
      )}
    </figure>
  );
}
