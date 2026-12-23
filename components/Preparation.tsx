"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  RotateCcw,
  Download,
  Plus,
  LockKeyhole,
} from "lucide-react";
import { useProgress } from "./Progress";
import type { Block } from "@/lib/schema";
import { inspectionData, tasks } from "@/lib/inspection";
import {
  preparation,
  prepKey,
  editPrep,
  steps,
  tables,
  type Table,
} from "@/lib/preparation";
const transforms = [
  [
    "event_date",
    "Extract calendar month",
    "event_month",
    "2026-03-20",
    "2026-03",
  ],
  [
    "duration_seconds",
    "Divide by 60 and keep decimals",
    "duration_minutes",
    "135 seconds",
    "2.25 minutes",
  ],
  [
    "category_original",
    "Use the approved label map",
    "category_standardised",
    "technical",
    "Technical",
  ],
];
const workflow = [
  "Original source",
  "Read-only copy",
  "Working copy",
  "Documented changes",
  "Validation",
  "Analysis-ready version",
];
const cycle = [
  "Inspect",
  "Propose rule",
  "Apply to working copy",
  "Validate",
  "Review",
  "Approve or revise",
  "Version",
];
export function PrepVisual({
  block: { title, layout },
}: {
  block: Extract<Block, { type: "prepVisual" }>;
}) {
  const [answers, set] = useState<boolean[]>([]);
  const [lost, lose] = useState(false);
  const [active, pick] = useState(0);
  const [from, rule, to, value, result] = transforms[active];
  const stages = layout === "cycle" ? cycle : workflow;
  const questions = [
    "Is the value missing?",
    "Do we know why?",
    "Is it needed for this calculation?",
    "Would the treatment change the meaning of the result?",
  ];
  const explanations = [
    [
      "Keep the observed value, including a verified zero.",
      "Check the source definition.",
    ],
    ["Record as unknown and investigate.", "Classify the reason."],
    [
      "Retain and report if relevant.",
      "Choose a documented treatment and explain the denominator.",
    ],
    [
      "Record the decision and validate the result.",
      "Revise the question or stop.",
    ],
  ];
  return (
    <figure className="panel stack analysisChart prepFig">
      <figcaption>
        <span className="label">
          {layout === "totals"
            ? "Reconciliation exercise"
            : "Preparation guide"}
        </span>
        <h3>{title}</h3>
      </figcaption>
      {layout === "missing" ? (
        <>
          {questions.map((q, i) =>
            i > answers.length || (i > 0 && answers[0] === false) ? null : (
              <div key={q} className="mapTile stack">
                <b>{q}</b>
                <div className="flex gap-3">
                  {[true, false].map((x) => (
                    <button
                      key={String(x)}
                      aria-pressed={answers[i] === x}
                      onClick={() => set([...answers.slice(0, i), x])}
                    >
                      {x ? "Yes" : "No"}
                    </button>
                  ))}
                </div>
                {answers[i] !== undefined && (
                  <p role="status">{explanations[i][Number(answers[i])]}</p>
                )}
              </div>
            ),
          )}
          <button className="textLink" onClick={() => set([])}>
            <RotateCcw size={16} />
            Start again
          </button>
        </>
      ) : layout === "transform" ? (
        <>
          <div className="flex flex-wrap gap-2">
            {["Date", "Duration", "Category"].map((x, i) => (
              <button
                key={x}
                aria-pressed={active === i}
                onClick={() => pick(i)}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="prepRule" aria-live="polite">
            <div>
              Original field<b>{from}</b>
              {value}
            </div>
            <ArrowRight />
            <div>
              Rule<b>{rule}</b>
            </div>
            <ArrowRight />
            <div>
              New field<b>{to}</b>
              {result}
            </div>
          </div>
          <p>
            <LockKeyhole size={16} className="inline" /> The original field
            remains available for checking.
          </p>
        </>
      ) : layout === "totals" ? (
        <>
          <div className="flex flex-wrap gap-2">
            {["Approved mapping", "Simulate two lost rows"].map((x, i) => (
              <button
                key={x}
                aria-pressed={lost === !!i}
                onClick={() => lose(!!i)}
              >
                {x}
              </button>
            ))}
          </div>
          {[
            [22, 5, 3, 40],
            [lost ? 28 : 30, 40],
          ].map((nums, i) => (
            <div key={i} className="stack">
              <b>
                {i ? "Prepared" : "Original"} · {nums.reduce((a, b) => a + b)}{" "}
                records
              </b>
              <div className="prepBar" aria-hidden="true">
                {nums.map((n, j) => (
                  <i
                    key={j}
                    style={{
                      width: (n / 70) * 100 + "%",
                      background: ["#145540", "#288767", "#8cbea0", "#e7ac55"][
                        j === nums.length - 1 ? 3 : j
                      ],
                    }}
                  />
                ))}
              </div>
              <p>
                {i
                  ? "Technical " + nums[0] + " · General 40"
                  : "Technical 22 · technical 5 · Tech 3 · General 40"}
              </p>
            </div>
          ))}
          <p className="mapTile" role="status">
            {lost
              ? "68 − 70 = −2. Trace the two missing technical records before continuing."
              : "70 − 70 = 0. The total is preserved. Check that each mapped record belongs in Technical."}
          </p>
        </>
      ) : (
        <>
          <ol>
            {stages.map((s, i) => (
              <li key={s}>
                <div>
                  <span>0{i + 1}</span>
                  {s}
                </div>
                {layout === "cycle" && i === 3 && (
                  <p>
                    <RotateCcw size={16} />
                    Check failed or meaning unclear? Return to 02 · Propose
                    rule.
                  </p>
                )}
                {i < stages.length - 1 && <ArrowDown size={16} />}
              </li>
            ))}
          </ol>
          {layout === "workflow" && (
            <p>
              Preserve original values where possible. Record why each change
              was made.
            </p>
          )}
        </>
      )}
    </figure>
  );
}
const help = {
  files:
    "Work on a copy only. Use roles, safe filenames and folder labels. Record unavailable details explicitly.",
  blanks:
    "For each situation choose a meaning and treatment, then explain the denominator and effect. Use held events as the base for attendance.",
  standardise:
    "Record each decision, including cases you retain for further review. If an issue is absent, describe the check and record no change.",
  derive:
    "Specify each rule, how it handles blanks and what could make it misleading. Then state which rules apply to your project.",
  validate:
    "Use prepared minus original for numeric differences. Log unresolved differences for review. Trace at least three sample records, using a simulation if needed.",
  log: "Add one entry per material change. Use role names and describe the prepared version without uploading records. Record unresolved issues and justify the next step.",
};
export function PrepLab({
  block: { title, id },
  base,
}: {
  block: Extract<Block, { type: "prepLab" }>;
  base: string;
}) {
  const { data, update } = useProgress();
  const [check, show] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = preparation(data, c),
    prior = inspectionData(data, c);
  const log = id === "log",
    get = (k: string) => d.get(id, k);
  function change(patch: Record<string, string>) {
    update((r) => editPrep(r, c, id, patch));
  }
  const groups = d.groups(id),
    all = groups.flatMap((g) => g.items);
  const error = d.validate(id);
  const fill: Record<string, string> = {};
  if (id === "files") {
    Object.assign(fill, {
      f0: prior.get("report", 0),
      f2: prior.get("source", 1),
      o0: prior.get("report", 2),
      o1: prior.get("report", 3),
      o3: prior.get("report", 5),
    });
  }
  if (id === "validate") fill["v0-0"] = d.get("files", "o0");
  if (log)
    for (let i = 1; i <= d.count(id, "change"); i++) {
      const row = "change" + i + "-";
      fill[row + "1"] = d.get("files", "a2");
      fill[row + "2"] = d.get("files", "f3");
      fill[row + "3"] = d.get("files", "f5");
    }
  const blank = Object.fromEntries(
    Object.entries(fill).filter(([k, v]) => v && !get(k).trim()),
  );
  function download() {
    const content = log
      ? [prior.notes(tasks), d.notes(steps)].join("\n\n")
      : d.notes([id]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "mettle-preparation-" + id + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  function controls(t: Table) {
    const n = d.count(id, t);
    return (
      <div className="flex flex-wrap gap-4">
        <button
          className="textLink"
          disabled={n >= 100}
          onClick={() => change({ [t + "Count"]: String(n + 1) })}
        >
          <Plus size={16} />
          Add {tables[t].toLowerCase()}
        </button>
        {n > (t === "sample" ? 3 : 1) && (
          <button
            className="textLink"
            onClick={() => change({ [t + "Count"]: String(n - 1) })}
          >
            Omit last entry
          </button>
        )}
      </div>
    );
  }
  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping analysisLab prepLab"
    >
      <span className="label">
        Required · {all.filter((x) => get(x.key).trim()).length} of {all.length}{" "}
        fields
      </span>
      <h3>{title}</h3>
      <p>{help[id]}</p>
      <p className="muted">
         Use fictional or authorised safe examples
        only.
      </p>
      <div className="mapTile stack">
        <Link href="/learn/data-analysis/m2-5#work-report" className="textLink">
          Inspection report · 2.5 →
        </Link>
        {prior.brief(5) && <p>{prior.brief(5)}</p>}
        {prior.get("report", 12) && (
          <p>
            <b>{prior.get("report", 12)}</b> · {prior.get("report", 14)}
          </p>
        )}
        {prior.get("report", 12) === "Unsuitable" && (
          <p>
            Keep this exercise simulated until you have a suitable source or a
            revised question.
          </p>
        )}
        {Object.keys(blank).length > 0 && (
          <button className="textLink" onClick={() => change(blank)}>
            Use earlier answers in blank fields
          </button>
        )}
        <details>
          <summary>Review earlier evidence</summary>
          <div className="whitespace-pre-wrap">
            {prior.notes(tasks)}
            {"\n\n"}
            {d.notes(steps.slice(0, steps.indexOf(id)))}
          </div>
        </details>
      </div>
      {groups.map(({ title, items, table }, i) => (
        <div key={title} className="stack">
          <h4>{title}</h4>
          <div className="mapGrid">
            {items.map(({ key, label, choices }, j) => (
              <label
                key={key}
                className={
                  items.length % 2 && j === items.length - 1
                    ? "col-span-full"
                    : ""
                }
              >
                {label}
                {choices ? (
                  <select
                    value={get(key)}
                    onChange={(e) => change({ [key]: e.target.value })}
                  >
                    <option value="">Choose…</option>
                    {choices.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                ) : (
                  <textarea
                    rows={2}
                    maxLength={2000}
                    value={get(key)}
                    onChange={(e) => change({ [key]: e.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
          {id === "blanks" &&
            i < 5 &&
            items.slice(0, 2).every((x) => get(x.key)) && (
              <p className="mapTile" role="status">
                {d.classify(i) ||
                  "This pairing fits the example. Explain the effect on the calculation."}
              </p>
            )}
          {table && groups[i + 1]?.table !== table && controls(table)}
        </div>
      ))}
      {log && d.unresolved() && (
        <p className="mapTile">
          Checks or changes need review. Document their effect before deciding
          how to continue.
        </p>
      )}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {log
          ? "I checked the source, prepared version, changes and remaining limitations against the question."
          : "I reviewed my decisions and preserved the original values."}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : check
            ? error ||
              (!get("review")
                ? "Review your notes and tick the confirmation."
                : "Ready to confirm.")
            : "Self-review · no automatic grading"}
      </p>
      <div className="flex flex-wrap gap-4">
        <button
          className="btn small"
          disabled={d.passed(id)}
          onClick={() => {
            show(true);
            if (!error && get("review") === "yes")
              update((r) => ({
                ...r,
                passed: [...new Set([...r.passed, prepKey(c, id)])],
              }));
          }}
        >
          Confirm{" "}
          {
            [
              "file setup",
              "treatments",
              "standardisation",
              "rules",
              "validation",
              "log",
            ][steps.indexOf(id)]
          }
        </button>
        <button className="textLink" onClick={download}>
          <Download size={16} />
          {log ? "Export preparation pack" : "Export notes"}
        </button>
      </div>
    </section>
  );
}
