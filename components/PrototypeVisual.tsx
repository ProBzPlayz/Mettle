"use client";
import { useState } from "react";
import { ArrowDown, ArrowRight, CheckCircle2, OctagonX } from "lucide-react";
import { checks } from "@/lib/prototype";
import { DataTable } from "./OpportunityVisual";
import type { Block } from "@/lib/schema";
const flow = [
  [
    "Can a manual AI-assisted process answer the main question?",
    "Yes → Start with the manual path.",
    "No → Continue.",
  ],
  [
    "Does the task mainly require consistent fields or tables?",
    "Yes → Consider a document or spreadsheet path.",
    "No → Continue.",
  ],
  [
    "Does a controlled trigger reduce repeated work without adding high consequence?",
    "Yes → Consider a form-based or no-code path.",
    "No → Keep the process manual or investigate a programmatic path separately.",
  ],
  [
    "Does the prototype need code?",
    "Only if the value is clear, the code can be tested, and the risks are controlled.",
    null,
  ],
];
const pipeline = [
  "Define required fields",
  "Create or select safe examples",
  "Remove unnecessary information",
  "Check for identifying details",
  "Label the dataset",
  "Store with limited access",
  "Use only for the prototype",
];
const stages = [
  ["Input only", "load one safe practice case."],
  ["AI-assisted transformation", "apply the structured instruction."],
  ["Structured output", "return the defined fields."],
  ["Human review", "compare the output with the source and record the result."],
];
const trace = [
  "Case ID",
  "Input version",
  "Workflow version",
  "Instruction version",
  "Run date",
  "Raw output location",
  "Reviewer",
  "Review result",
  "Correction",
  "Escalation or stop reason",
  "Next action",
  "Retention note",
];
export function PrototypeVisual({
  block: { title, layout },
}: {
  block: Extract<Block, { type: "prototypeVisual" }>;
}) {
  const [step, go] = useState(1);
  const total = layout === "run" ? 4 : 12;
  const controls = (
    <div className="row">
      <button
        className="textLink"
        disabled={step === 1}
        onClick={() => go(step - 1)}
      >
        Back
      </button>
      <span className="label">
        {step} / {total}
      </span>
      <button
        className="btn small"
        onClick={() => go(step === total ? 1 : step + 1)}
      >
        {step === total
          ? "Replay"
          : layout === "run"
            ? "Next stage"
            : "Next item"}
        <ArrowRight size={16} />
      </button>
    </div>
  );
  return (
    <figure className="plate prototypeFigure">
      <figcaption>{title}</figcaption>
      {layout === "path" && (
        <>
          {flow.map(([q, yes, no], i) => (
            <div className="protoStep" key={q}>
              <span>0{i + 1}</span>
              <div>
                <strong>{q}</strong>
                <p>{yes}</p>
                {no && <small>{no}</small>}
              </div>
            </div>
          ))}
          <p>
            Complexity is not evidence of quality. Choose the smallest prototype
            that can produce useful evidence.
          </p>
        </>
      )}
      {layout === "dataset" && (
        <div className="protoChain">
          {pipeline.map((label, i) => (
            <div key={label}>
              {i > 0 && <ArrowDown size={18} />}
              <strong>{label}</strong>
              {i === 3 && (
                <div className="protoStop">
                  <OctagonX />
                  Uncertain or sensitive → Do not use. Replace or clarify
                  permission.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {layout === "run" && (
        <>
          <div aria-live="polite">
            {stages.slice(0, step).map(([a, b], i) => (
              <div key={a} className="protoStep">
                <span>0{i + 1}</span>
                <div>
                  <strong>{a}</strong>
                  <p>{b}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="protoStop">
            <OctagonX />
            <div>
              <b>Do not connect yet</b>
              <p>
                Sending, publishing, record changes, payments and external
                notifications
              </p>
            </div>
          </div>
          {controls}
        </>
      )}
      {layout === "links" && (
        <>
          <div className="mapPair">
            <div className="protoChain">
              {[
                "Safe input",
                "AI-assisted extraction",
                "Human review",
                "Approved internal record",
              ].map((x, i) => (
                <div key={x}>
                  {i > 0 && <ArrowDown size={18} />}
                  <strong>{x}</strong>
                </div>
              ))}
            </div>
            <div className="mapNote">
              Every connection needs an owner, a purpose, an allowed data set, a
              validation check, and a failure path.
            </div>
          </div>
          <div className="protoStop">
            <OctagonX />
            <div>
              <b>Not connected in prototype</b>
              <p>
                External message sending · Public publishing · Payment approval
                · Access changes · Customer commitment
              </p>
            </div>
          </div>
        </>
      )}
      {layout === "log" && (
        <>
          <span className="label">
            Fictional run · Scroll across to inspect
          </span>
          <DataTable
            columns={trace}
            title="Prototype trace"
            rows={[
              [
                "CASE-002",
                "dataset-v1",
                "workflow-v1",
                "instruction-v2",
                "2026-12-21",
                "Results table",
                "Learner",
                "Corrected",
                "Tuesday → not stated",
                "Unconfirmed timing",
                "Include in test findings",
                "Remove after course review",
              ],
            ]}
          />
          <p>
            Record only what is necessary for traceability. Protect or replace
            sensitive information.
          </p>
        </>
      )}
      {layout === "gate" && (
        <>
          <div aria-live="polite">
            {checks.slice(0, step).map((x) => (
              <div key={x} className="protoStep">
                <CheckCircle2 />
                {x}
              </div>
            ))}
          </div>
          {step === 12 && (
            <div className="mapNote">
              Choose at the gate below · Ready for testing / Redesign before
              testing / Stop and investigate
            </div>
          )}
          {controls}
        </>
      )}
    </figure>
  );
}
