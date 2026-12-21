"use client";
import { useState } from "react";
import { ArrowDown, ArrowRight, Download } from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { prompts, editFrame } from "@/lib/framing";
const audience = [
  ["Understand the question", "Scope and definitions", "Brief introduction"],
  ["Verify the result", "Data source and method", "Notes or appendix"],
  ["See the main pattern", "Findings table or visual", "Main page"],
  [
    "Judge how much to trust it",
    "Limitations and uncertainty",
    "Limitations note",
  ],
  [
    "Decide what happens next",
    "Options and recommendation",
    "Decision section",
  ],
];
const stages = [
  "Broad concern",
  "Decision to support",
  "Specific question",
  "Defined population, period and measure",
  "Analysis brief",
];
const examples = [
  "Our service feels slow.",
  "Should the team review completion delays?",
  "What share of enquiries met the target?",
  "January enquiries · share completed within two days",
  "Report the share and missing dates to the service lead.",
];
const measureFields = [
  "Measure name",
  "Plain-language definition",
  "Numerator",
  "Denominator",
  "Unit",
  "Time period",
  "Included records",
  "Excluded records",
  "Missing-value treatment",
  "Why this measure fits the question",
  "Known limitation",
];
export function FrameVisual({
  block: { title, layout },
}: {
  block: Extract<Block, { type: "frameVisual" }>;
}) {
  const [step, choose] = useState(0);
  const [total, set] = useState(50);
  const rate = Number((3000 / total).toFixed(1));
  const values = [
    "Recorded completion share",
    "Share marked completed in the selected month",
    "30 marked completed",
    total + " eligible cases",
    "Percentage",
    "January 2026",
    "One record per synthetic case",
    "Duplicates and test cases",
    "Keep unknown statuses in the base and report them separately.",
    "Shows how often completion is recorded.",
    "A missing update can hide completed work.",
  ];
  return (
    <figure className="panel stack analysisChart frame">
      <figcaption>
        <span className="label">Worked example</span>
        <h3>{title}</h3>
      </figcaption>
      {layout === "path" ? (
        <>
          <div className="framePath">
            {stages.map((x, i) => (
              <div key={x}>
                {i > 0 && <ArrowDown size={16} />}
                <button
                  style={{ width: 100 - i * 7 + "%" }}
                  aria-pressed={step === i}
                  onClick={() => choose(i)}
                >
                  0{i + 1} · {x}
                </button>
              </div>
            ))}
          </div>
          <p aria-live="polite" className="mapTile">
            {examples[step]}
          </p>
          <strong>
            If the question cannot be defined, the calculation cannot be judged.
          </strong>
        </>
      ) : layout === "audience" ? (
        <>
          <div className="frameRow frameHead">
            <b>Audience need</b>
            <b>Analysis content</b>
            <b>Output form</b>
          </div>
          {audience.map(([need, content, form]) => (
            <div key={need} className="frameRow">
              <strong>{need}</strong>
              <span>
                <ArrowRight size={16} />
                {content}
              </span>
              <span>
                <ArrowRight size={16} />
                {form}
              </span>
            </div>
          ))}
        </>
      ) : (
        <>
          <label>
            Eligible cases · {total}
            <input
              type="range"
              min={30}
              max={100}
              value={total}
              onChange={(e) => set(Number(e.target.value))}
            />
          </label>
          <div className="frameRate">
            <b>
              30 ÷ {total} {3000 % total ? "≈" : "="} {rate}%
            </b>
            <div>
              <i style={{ width: rate + "%" }} />
            </div>
          </div>
          <p>
            Change the denominator while keeping 30 completions. Watch how the
            share changes.
          </p>
          <dl>
            {measureFields.map((x, i) => (
              <div key={x}>
                <dt>{x}</dt>
                <dd>{values[i]}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </figure>
  );
}
const hints = [
  [
    "Define the completion target and the cases in scope.",
    "What proportion of synthetic service cases were completed within the defined target time during the first quarter, by service category?",
    "Check for completion times, a target definition, categories and dates.",
  ],
  [
    "Separate how often tasks run late from possible causes.",
    "What share of fictional tasks due in May closed after their due date?",
    "Specify how to report tasks still open at month end.",
  ],
  [
    "Choose one meaning of best and define the comparison base.",
    "Among synthetic orders delivered in March, what proportion was returned within 30 days by product?",
    "Allow the full return window for every order.",
  ],
  [
    "Compare like periods without assuming a cause.",
    "How did median active minutes per completed enquiry differ in the four weeks before and after the change?",
    "Check for changes in the mix of enquiries.",
  ],
];
const groups: Record<string, Record<number, string>> = {
  audience: { 0: "People and roles", 4: "Authority and evidence" },
  measures: {
    0: "Completion rate",
    6: "Average active time",
    12: "Median response time",
    18: "Escalation rate",
    24: "Choose a measure",
  },
  brief: {
    0: "Purpose and audience",
    5: "Question and scope",
    11: "Data and safeguards",
    14: "Output and review",
  },
};
const instructions = {
  audience:
    "Use roles and fictional examples. Identify what the owner can decide and what evidence they need.",
  rewrite:
    "Rewrite each question with a population, measure and period. Compare your wording with one possible response.",
  measures:
    "Define four measures for a fictional project. When a fraction does not apply, explain the method instead. For a median, describe ordering the values and finding the middle.",
  brief:
    "Review your earlier work and write one main question. Use safe practice data and role names only.",
};

export function FrameLab({
  block: { title, id },
  base,
}: {
  block: Extract<Block, { type: "frameLab" }>;
  base: string;
}) {
  const { data, update } = useProgress();
  const [review, show] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    key = base + ":" + id;
  const passed = data.passed.includes(key);
  const get = (n: number | string, stage: string = id) =>
    data.entries?.[c + ":analysis:" + stage + n] ?? "";
  const change = (patch: Record<string, string>) =>
    update((r) => editFrame(r, c, id, patch));
  const labels = prompts[id];
  const missing = labels.filter((_, i) => !get(i).trim());
  const brief = id === "brief";
  const issue = missing.length
    ? "Complete the next blank field — " + missing[0]
    : !get("safe")
      ? "Review and confirm your answers."
      : "";
  const fill: Record<number, string> =
    id === "audience"
      ? {
          0: get(0, "topic"),
          2: get(2, "topic"),
          6: get(5, "topic"),
          8: get(6, "topic"),
        }
      : brief
        ? {
            0: get(0, "audience") || get(0, "topic"),
            1: get(1, "audience"),
            2: get(2, "audience"),
            3: get(0, "setup"),
            4: get(4, "audience"),
            5: get(1, "topic"),
            6: get(3, "topic"),
            7: get(4, "topic"),
            9: [get(24, "measures"), get(26, "measures")]
              .filter(Boolean)
              .join("\n"),
            11: get(9, "setup"),
            13: get(13, "setup"),
            15: get(25, "measures") || get(8, "audience"),
            18: get(5, "audience"),
          }
        : {};
  const suggestions = Object.fromEntries(
    Object.entries(fill).filter(([i, x]) => x && !get(i).trim()),
  );
  function download() {
    const content = [title, ...labels.map((x, i) => x + "\n" + get(i))].join(
      "\n\n",
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "mettle-" + id + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return (
    <section
      className="panel stack workbook mapping analysisLab frameLab"
      id={"work-" + id}
    >
      <span className="label">
        Required · {labels.length - missing.length} of {labels.length} fields
      </span>
      <h3>{title}</h3>
      <p>{instructions[id]}</p>
      <p className="muted">
        Saved in this browser. Keep private information out of your answers.
      </p>
      {(brief || id === "audience") && (
        <div className="mapTile stack">
          <b>{get(0, "topic") || "No provisional topic saved yet"}</b>
          {Object.keys(suggestions).length > 0 && (
            <button className="textLink" onClick={() => change(suggestions)}>
              Use earlier answers in blank fields
            </button>
          )}
          {brief && (
            <details>
              <summary>Review source answers</summary>
              {Object.entries(fill).map(
                ([n, v]) =>
                  v && (
                    <p key={n}>
                      <b>{labels[Number(n)]}</b> · {v}
                    </p>
                  ),
              )}
            </details>
          )}
        </div>
      )}
      <div className={id === "measures" ? "mapGrid" : "stack"}>
        {labels.map((label, i) => (
          <div
            key={label}
            className={id === "measures" && i >= 24 ? "col-span-full" : ""}
          >
            {groups[id]?.[i] && <h4>{groups[id][i]}</h4>}
            <label>
              {id === "rewrite" ? "“" + label + "”" : label.split(" · ").at(-1)}
              {id === "rewrite" && <span className="muted">{hints[i][0]}</span>}
              <textarea
                rows={id === "rewrite" ? 3 : 2}
                maxLength={2000}
                value={get(i)}
                onChange={(e) => change({ [i]: e.target.value, safe: "" })}
              />
            </label>
            {id === "rewrite" && (
              <details>
                <summary>Compare with an example</summary>
                <p>{hints[i][1]}</p>
                <p className="muted">{hints[i][2]}</p>
              </details>
            )}
          </div>
        ))}
      </div>
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={!!get("safe")}
          onChange={(e) => change({ safe: e.target.checked ? "yes" : "" })}
        />
        {brief
          ? "I reviewed the question, scope, measure, audience, safe-data plan and limits against my latest project notes."
          : id === "rewrite"
            ? "Each revision names a population, measure and period."
            : id === "measures"
              ? "I checked each definition, unit, base and missing-value rule."
              : "I checked the owner’s authority and the evidence needed for the decision."}
      </label>
      <p role="status">
        {passed
          ? "Confirmed in this browser."
          : review
            ? issue
            : "Self-review · no automatic grading"}
      </p>
      <div className="flex flex-wrap gap-4">
        <button
          className="btn small"
          disabled={passed}
          onClick={() => {
            show(true);
            if (!issue)
              update((r) => ({
                ...r,
                passed: [...new Set([...r.passed, key])],
              }));
          }}
        >
          Confirm{" "}
          {
            {
              audience: "audience",
              rewrite: "questions",
              measures: "measures",
              brief: "brief",
            }[id]
          }
        </button>
        <button className="textLink" onClick={download}>
          <Download size={16} />
          Export {brief ? "brief" : "answers"}
        </button>
      </div>
    </section>
  );
}
