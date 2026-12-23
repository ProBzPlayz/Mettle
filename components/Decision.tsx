"use client";
import { useState } from "react";
import Link from "next/link";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { charts } from "@/lib/charts";
import { limitsData } from "@/lib/limits";
import { findingsData } from "@/lib/findings";
import { comparisonData } from "@/lib/comparison";
import {
  stages,
  names,
  groups,
  decisionKey,
  editDecision,
  decisionData,
} from "@/lib/decision";
const chain = [
  [
    "Source records",
    "January service register v2 · How many requests closed within five days?",
  ],
  [
    "Preparation log",
    "Log P3 · Remove two duplicate IDs and retain 100 unique requests with full follow-up.",
  ],
  [
    "Measures",
    "Divide the number closed within five days by all 100 eligible requests.",
  ],
  ["Findings", "F1 · 72 of 100 requests closed within five days (72%)."],
  [
    "Visualisations",
    "Table T1 · Within five days, 72. Later or still open, 28.",
  ],
  ["Limitations", "One month of records. Case complexity is unknown."],
  [
    "Options",
    "Review the 28 cases or try a short triage pilot with oversight.",
  ],
  [
    "Recommendation",
    "Review the 28 cases first to identify plausible sources of delay.",
  ],
  ["Action", "Service lead checks anonymised routing logs by 14 February."],
  [
    "Review",
    "On 15 February, decide whether routing evidence warrants a pilot.",
  ],
];
export function DecisionVisual({
  block,
}: {
  block: Extract<Block, { type: "decisionVisual" }>;
}) {
  const [step, set] = useState(0);
  return (
    <figure className="panel stack analysisChart decisionFig">
      <figcaption>
        <span className="label">
          Fictional service register · Explore each step
        </span>
        <h3>{block.title}</h3>
      </figcaption>
      <div className="decisionPath">
        {chain.map(([label], i) => (
          <button key={label} aria-pressed={i === step} onClick={() => set(i)}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mapTile">
        <b>{chain[step][0]}</b>
        <p>{chain[step][1]}</p>
      </div>
      <p>
        Trace each important recommendation back to a defined question, source,
        calculation, visual or table, and limitation note.
      </p>
    </figure>
  );
}
const help = [
  "Frame a real choice. Identify who can authorise it and how the evidence could change their decision.",
  "Record three distinct findings. Use stable references to tables, visuals or calculations. Include evidence that challenges your preferred action.",
  "Compare two plausible responses. Consider keeping the current approach. Explain the scale and source of any scores.",
  "Refer to finding IDs and the options you weighed. If you cannot recommend action yet, explain what evidence you need and who will obtain it.",
  "Write a short first page. Your findings, options, recommendation and dashboard values appear in the assembled brief below. Review them before handover.",
];
const checks = [
  "I checked the choice, authority, time horizon and relevance of the evidence.",
  "I checked that calculations can be reproduced, observations are separate from explanations, and scope, limitations and relevance are clear.",
  "I compared the evidence, risks and trade-offs for both options.",
  "I checked evidence strength, approvals, safeguards and review conditions.",
  "I rehearsed the first page, revised unclear answers and checked the evidence trail and access restrictions.",
];
export function DecisionLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "decisionLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, ask] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = decisionData(data, c),
    prior = limitsData(data, c),
    dash = charts(data, c),
    board = dash.board,
    results = findingsData(data, c);
  const index = stages.indexOf(id),
    final = id === "handover",
    parts = groups(id),
    fields = parts.flatMap((g) => g.items);
  const get = (k: string) => d.get(id, k),
    change = (patch: Record<string, string>) =>
      update((r) => editDecision(r, c, id, patch));
  const fill: Record<string, string> =
    id === "choice"
      ? {
          2: board("d1"),
          5: prior.get("fairness", "f2"),
          9: prior.get("fairness", "f12"),
        }
      : id === "evidence"
        ? {
            "F1-0": board("d3"),
            "F1-1": board("e0"),
            "F1-2": board("d2"),
            "F1-4": board("e2"),
            "F1-6": board("e5"),
          }
        : id === "proposal"
          ? { 5: d.get("choice", "5"), 8: d.get("choice", "9") }
          : final
            ? {
                1: d.get("choice", "0"),
                2: board("e4"),
                3: board("e2"),
                4: d.get("proposal", "0"),
                5: board("d0"),
                6: board("d2"),
                7: board("e1"),
                9: prior.note(),
              }
            : {};
  const blanks = Object.fromEntries(
    Object.entries(fill)
      .filter(([k, v]) => v && !get(k).trim())
      .map(([k, v]) => [k, v.slice(0, 1800)]),
  );
  const issue = !prior.passed("limits")
    ? "Confirm your Module 7 limitations note first."
    : d.issue(id);
  const status = [
    results.simulation ? "Simulation only" : "Private working draft",
    prior.status || "Sharing review pending",
    prior.get("fairness", "f11"),
    prior.get("fairness", "f12"),
  ]
    .filter(Boolean)
    .join(" · ");
  const summary = [
    d.section("handover")[0],
    "Decision owner · " + d.get("choice", "1"),
    "Audience · " + d.get("choice", "2"),
    "Deadline · " + d.get("choice", "3"),
    "Action owner · " + d.get("proposal", "7"),
    "Review · " + d.get("proposal", "10"),
  ].join("\n");
  const visuals = dash.panels
    .map((p) =>
      [
        p.title,
        p.question,
        p.type + " · " + p.unit,
        ...p.points.map((x) => x.label + " · " + (x.value ?? "Missing")),
        p.alt,
      ].join("\n"),
    )
    .join("\n\n");
  const brief = [
    "Private decision brief · " + status,
    summary,
    d.section("handover")[1],
    ...d.section("choice"),
    ...d.section("evidence"),
    "Dashboard · exact values\n" + visuals,
    "Limitations and confidence\n" + prior.note(),
    ...d.section("options"),
    ...d.section("proposal"),
  ].join("\n\n");
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([brief], { type: "text/plain;charset=utf-8" }),
    );
    link.download = "mettle-private-decision-brief.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  return (
    <section
      className="panel stack workbook mapping analysisLab decisionLab"
      id={"work-" + id}
    >
      <span className="label">
        Required · {fields.filter((f) => get(f.key).trim()).length} of{" "}
        {fields.length} fields
      </span>
      <h3>{title}</h3>
      <p>{help[index]}</p>
      <p className="muted">
        Use fictional or safe aggregated examples only.
      </p>
      <div className="mapTile stack">
        <b>{status}</b>
        {prior.status !== "Safe to share" && (
          <p>
            Keep this exercise private. Resolve restrictions with an authorised
            reviewer before sharing or acting.
          </p>
        )}
        <Link className="textLink" href="/learn/data-analysis/m7-5#work-limits">
          Limitations and confidence · 7.5 →
        </Link>
        <details>
          <summary>Review evidence and previous answers</summary>
          <div className="whitespace-pre-wrap">
            {[
              board("d0"),
              results.notes(["findings"]),
              comparisonData(data, c).result(),
              prior.note(),
              ...stages.slice(0, index).flatMap(d.section),
            ].join("\n\n")}
          </div>
        </details>
        {Object.keys(blanks).length > 0 && (
          <button className="textLink" onClick={() => change(blanks)}>
            Use earlier answers in blank fields
          </button>
        )}
      </div>

      {parts.map(({ title, items }, i) => (
        <div className="stack" key={title}>
          {final && i === 2 && (
            <>
              <details>
                <summary>Preview assembled brief</summary>
                <div className="whitespace-pre-wrap">{brief}</div>
              </details>
              <Link
                className="textLink"
                href="/learn/data-analysis/m6-5#work-dashboard"
              >
                Review the original visuals · 6.5 →
              </Link>
              <p>
                Read only the first page below, or ask an authorised reviewer to
                do so if permitted. Record the answers, then revise anything
                unclear. Rehearsal notes stay out of the export.
              </p>
              <div className="mapTile whitespace-pre-wrap">{summary}</div>
            </>
          )}
          <h4>{title}</h4>
          <div className="mapGrid">
            {items.map(({ label, key }, j) => (
              <label
                key={key}
                className={
                  items.length % 2 && j === items.length - 1
                    ? "col-span-full"
                    : ""
                }
              >
                {label}
                <textarea
                  rows={2}
                  maxLength={1800}
                  value={get(key)}
                  onChange={(e) => change({ [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
        </div>
      ))}
      {(id === "evidence" || id === "options") && (
        <div
          className="decisionMatrix"
          tabIndex={0}
          role="region"
          aria-label={title}
        >
          <table>
            <caption>
              {id === "evidence" ? "Findings table" : "Option comparison"}
            </caption>
            <thead>
              <tr>
                <th scope="col">Criterion</th>
                {parts.map((p) => (
                  <th key={p.title} scope="col">
                    {p.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {parts[0].items.map(({ label }, i) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {parts.map((p) => (
                    <td key={p.title}>{get(p.items[i].key) || "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {checks[index]}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : show
            ? issue || "Ready to confirm."
            : "Self-review only. Confirmation does not authorise sharing."}
      </p>
      <div className="flex flex-wrap gap-4">
        <button
          className="btn small"
          disabled={d.passed(id)}
          onClick={() => {
            ask(true);
            if (!issue)
              update((r) => ({
                ...r,
                passed: [...new Set([...r.passed, decisionKey(c, id)])],
              }));
          }}
        >
          Confirm {names[index].toLowerCase()}
        </button>
        {final && (
          <button
            className="textLink"
            disabled={!d.passed(id) || !!issue}
            onClick={download}
          >
            Export private decision brief
          </button>
        )}
      </div>
    </section>
  );
}
