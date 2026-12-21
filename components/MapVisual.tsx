import {
  ArrowDown,
  ArrowRight,
  CornerDownRight,
  Undo2,
  ShieldCheck,
  OctagonX,
} from "lucide-react";
import { canvas } from "@/lib/mapping";
import type { Block } from "@/lib/schema";
const layers = [
  [
    "Source facts",
    "Date on an approved document, customer’s stated question, recorded order number, published product specification.",
  ],
  [
    "Instructions and transformations",
    "Extract the date, group questions, format information, identify missing fields, draft a summary.",
  ],
  [
    "Decisions and actions",
    "Approve a response, assign an owner, offer a remedy, change a record, send a message, make a commitment.",
  ],
];
const stages = [
  [
    "Input specification",
    "Allowed source",
    "Required fields",
    "Permitted format",
    "Prohibited or unnecessary data",
    "Validation checks",
  ],
  [
    "Processing rule",
    "Defined task",
    "Source boundaries",
    "Categories or criteria",
    "Missing-information rule",
    "Escalation rule",
  ],
  [
    "Output contract",
    "Required fields",
    "Allowed values",
    "Evidence or source reference",
    "Uncertainty label",
    "Reviewer",
    "Action allowed after approval",
  ],
];
const steps = [
  [
    "Receive",
    "Missing input → Request information",
    "Duplicate case → Merge or investigate",
  ],
  ["Prepare", "Conflicting input → Escalate"],
  [
    "AI-assisted step",
    "Unsupported category → Route to manual handling",
    "Technical failure → Use manual fallback",
  ],
  ["Review", "Unsafe output → Stop and report"],
  [
    "Approved action",
    "Incorrect approved result → Correct record and notify owner",
  ],
  ["Record"],
];
export function MapVisual({
  block: { layout, title },
}: {
  block: Extract<Block, { type: "mapVisual" }>;
}) {
  return (
    <figure className="plate mapFigure">
      <figcaption>{title}</figcaption>
      {layout === "canvas" && (
        <div className="mapBoard">
          {canvas.map((label, i) => (
            <div key={label} className={i === 5 ? "mapFocus" : ""}>
              <small>{String(i + 1).padStart(2, "0")}</small>
              {label}
            </div>
          ))}
          <strong>
            The AI-assisted step is one part of the workflow, not the workflow
            itself.
          </strong>
        </div>
      )}
      {layout === "layers" &&
        layers.map(([name, copy], i) => (
          <div key={name}>
            {i === 2 && (
              <div className="mapBoundary">
                <ShieldCheck />
                Human or authorised decision point — do not cross automatically
                unless the process has been deliberately designed, tested,
                authorised, and controlled.
              </div>
            )}
            <div className="mapTile">
              <span className="label">Layer 0{i + 1}</span>
              <h3>{name}</h3>
              {copy}
            </div>
          </div>
        ))}
      {layout === "contract" && (
        <div className="mapStages">
          {stages.map(([name, ...list], i) => (
            <div key={name} className="mapTile">
              <h3>{name}</h3>
              {list.map((item) => (
                <p key={item}>· {item}</p>
              ))}
              <div className="mapRisk">
                <ArrowDown size={16} />
                Flag, stop, or escalate
              </div>
              {i < 2 && <ArrowRight className="mapNext" />}
            </div>
          ))}
        </div>
      )}
      {layout === "approval" && (
        <div className="mapFlow">
          <div className="mapFocus">AI-assisted output</div>
          <div className="mapRisk">
            <OctagonX />
            Stop here if unsafe, unsupported or outside the workflow boundary.
          </div>
          <ArrowDown />
          <strong>Review criteria</strong>
          <ArrowDown />
          <div className="mapFocus">Reviewer checks source and output</div>
          <div className="mapStages">
            {[
              ["Pass", "Approve the defined next step."],
              ["Correct", "Edit the output and record the correction."],
              ["Escalate", "Route to the appropriate person or process."],
            ].map(([a, b]) => (
              <div key={a}>
                <ArrowDown />
                <div className="mapTile">
                  <h3>{a}</h3>
                  {b}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {layout === "exceptions" &&
        steps.map(([name, ...cases], i) => (
          <div key={name} className="mapFork">
            <strong>
              {name}
              {i < 5 && <ArrowDown size={20} />}
            </strong>
            <div>
              {cases.map((item) => (
                <p key={item}>
                  <CornerDownRight size={16} />
                  {item}
                </p>
              ))}
              {i === 4 && (
                <div className="mapRisk">
                  <Undo2 />
                  Correct or reverse · Only where reversal is actually possible.
                </div>
              )}
            </div>
          </div>
        ))}
    </figure>
  );
}
