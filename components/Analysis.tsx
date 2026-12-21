"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CornerLeftUp,
  Search,
  Table2,
  ListChecks,
  ChartColumn,
  MessageSquareText,
  Flag,
} from "lucide-react";
import type { Block } from "@/lib/schema";
import { topics, fields, editAnalysis, type Stage } from "@/lib/analysis";
import { useProgress } from "./Progress";

const path = [
  ["Question", "What are we trying to understand?"],
  ["Data", "Which records may help answer it?"],
  ["Preparation", "Are the records usable and documented?"],
  ["Analysis", "Which calculations or comparisons fit the question?"],
  ["Explanation", "What does the evidence show, and what are its limits?"],
  ["Decision", "What should happen next?"],
];
const portfolio = [
  ["Question", "Decision, audience, scope, analysis question."],
  ["Data", "Source note, data dictionary, coverage, safe-data plan."],
  [
    "Preparation",
    "Quality report, missing values, duplicates, transformations, preparation log.",
  ],
  ["Analysis", "Measures, calculations, comparison rules, findings table."],
  [
    "Communication",
    "Visualisations, definitions, limitations, accessibility, responsible-use note.",
  ],
  [
    "Decision",
    "Recommendation, next action, owner, review date, and reflection.",
  ],
];
const icons = [
  Search,
  Table2,
  ListChecks,
  ChartColumn,
  MessageSquareText,
  Flag,
];
export function AnalysisVisual({
  block: { layout, title },
}: {
  block: Extract<Block, { type: "analysisVisual" }>;
}) {
  const [other, set] = useState(false);
  const loop = layout === "path";
  if (layout === "records")
    return (
      <figure className="panel stack analysisChart">
        <figcaption>
          <span className="label">January · one dot per enquiry</span>
          <h3>{title}</h3>
        </figcaption>
        <div aria-hidden="true" className="recordGrid">
          {Array.from({ length: 120 }, (_, i) => (
            <i key={i} className={other === i >= 72 ? "selected" : ""} />
          ))}
        </div>
        <div className="mapPair">
          {["Marked completed", "Without a completed status"].map((x, i) => (
            <button
              key={x}
              aria-pressed={other === !!i}
              onClick={() => set(!!i)}
            >
              <strong>{i ? "48 · 40%" : "72 · 60%"}</strong>
              {x}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {other
            ? "The remaining 48 may include finished work. Check how often staff update the status before calling these unresolved."
            : "72 of 120 records carry the completed label. Select the other group to explore what the label leaves out."}
        </p>
      </figure>
    );
  return (
    <figure className="panel stack analysisChart">
      <figcaption>
        <span className="label">
          {loop ? "Analysis cycle" : "Project guide"}
        </span>
        <h3>{title}</h3>
      </figcaption>
      <ol className="dataPath">
        {(loop ? path : portfolio).map(([a, b], i) => {
          const Icon = icons[i];
          return (
            <li key={a}>
              <div>
                <Icon size={22} />
                <small>0{i + 1}</small>
              </div>
              <strong>{a}</strong>
              {b}
              {i < 5 && <ArrowRight className="connector" size={18} />}
            </li>
          );
        })}
      </ol>
      {loop ? (
        <div className="dataReturn">
          <CornerLeftUp aria-hidden size={20} />
          Decision → Question · New information or changed context
        </div>
      ) : (
        <p>
          Each group depends on the ones before it. If a source changes, review
          every calculation, chart and conclusion that uses it.
        </p>
      )}
    </figure>
  );
}

const sections: Record<number, string> = {
  0: "Current process",
  8: "Practice dataset",
  14: "Files and access",
  19: "Baseline questions · use complete sentences",
};
export function AnalysisLab({
  block: { id, title, required },
  base,
}: {
  block: Extract<Block, { type: "analysisLab" }>;
  base: string;
}) {
  const { data, update } = useProgress();
  const [review, show] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":"));
  const key = base + ":" + id,
    setup = id === "setup",
    passed = data.passed.includes(key),
    topicReady = data.passed.includes(c + ":m0-3:topic");
  const get = (n: number | string, stage: Stage = id) =>
    data.entries?.[c + ":analysis:" + stage + n] ?? "";
  const change = (patch: Record<string, string>) => {
    update((r) => editAnalysis(r, c, id, patch));
  };
  const labels = fields[id];
  const missing = labels.filter((_, i) => !get(i).trim());
  const same =
    setup && get(14).trim().toLowerCase() === get(15).trim().toLowerCase();
  const issue =
    setup && !topicReady
      ? "Confirm your provisional topic in lesson 0.3 first."
      : missing.length
        ? "Complete the remaining fields, starting with “" + missing[0] + "”."
        : same
          ? "Use distinct names for the original and working copy."
          : !get("safe")
            ? "Confirm the safe-data boundary."
            : "";
  function download() {
    const blob = new Blob(
      [
        [
          "Mettle 02 · Project notes",
          ...(["inventory", "topic", "setup"] as const).map((stage) =>
            fields[stage]
              .map((label, i) =>
                get(i, stage) ? label + "\n" + get(i, stage) : "",
              )
              .filter(Boolean)
              .join("\n\n"),
          ),
        ].join("\n\n"),
      ],
      { type: "text/plain;charset=utf-8" },
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "mettle-analysis-notes.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping analysisLab"
    >
      <span className="label">
        {required
          ? "Required · " +
            (labels.length - missing.length) +
            " of " +
            labels.length +
            " fields"
          : "Optional reflection"}
      </span>
      <h3>{title}</h3>
      <p className="muted">
        Drafts stay in this browser. Describe the process using invented or safe
        examples. Leave out names, private records and actual file paths.
      </p>
      {id === "topic" && (
        <label>
          Start with an example or write your own
          <select
            value={topics.includes(get(0)) ? get(0) : ""}
            onChange={(e) => change({ 0: e.target.value })}
          >
            <option value="">Custom topic</option>
            {topics.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      )}
      {setup && (
        <div className="mapTile stack">
          <b>{get(0, "topic") || "Choose a project topic"}</b>
          {get(1, "topic")}
          <Link
            className="textLink"
            href="/learn/data-analysis/m0-3#work-topic"
          >
            {topicReady ? "Review" : "Confirm"} topic in 0.3 →
          </Link>
          {topicReady && (
            <button
              className="textLink"
              onClick={() =>
                change({
                  0: get(0) || get(1, "topic"),
                  4: get(4) || get(2, "topic"),
                  6: get(6) || get(6, "topic"),
                })
              }
            >
              Use topic answers in blank baseline fields
            </button>
          )}
        </div>
      )}
      {labels.map((label, i) => (
        <div key={label}>
          {setup && sections[i] && <h4>{sections[i]}</h4>}
          <label>
            {label}
            {setup && i === 8 ? (
              <select
                value={get(i)}
                onChange={(e) => change({ [i]: e.target.value })}
              >
                <option value="">Select a source</option>
                {["Synthetic", "Public", "Properly redacted"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            ) : (
              <textarea
                rows={setup && i >= 19 ? 3 : 2}
                maxLength={2000}
                value={get(i)}
                onChange={(e) => change({ [i]: e.target.value })}
                placeholder={
                  setup && i === 14
                    ? "synthetic_enquiries_original.csv"
                    : setup && i === 15
                      ? "synthetic_enquiries_working_v01.csv"
                      : undefined
                }
              />
            )}
          </label>
        </div>
      ))}
      {required && (
        <>
          <label className="mapVerify">
            <input
              type="checkbox"
              checked={!!get("safe")}
              onChange={(e) => change({ safe: e.target.checked ? "yes" : "" })}
            />
            I will use synthetic, authorised public or properly redacted data
            only, and avoid consequential decisions about real people.
          </label>
          <p className="muted">
            {setup
              ? "Check your process description, file names and six answers."
              : "Revising a confirmed topic reopens the baseline for review."}{" "}
            Confirmation is a self-check.
          </p>
          <p role="status">
            {passed ? "Confirmed in this browser." : review ? issue : ""}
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
              {setup ? "Confirm baseline" : "Confirm topic"}
            </button>
            <button className="textLink" onClick={download}>
              Export project notes
            </button>
          </div>
        </>
      )}
    </section>
  );
}
