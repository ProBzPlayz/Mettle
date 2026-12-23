"use client";
import { useState } from "react";
import Link from "next/link";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import {
  capData,
  editCap,
  key,
  groups,
  risks,
  safety,
  status,
  stages,
} from "@/lib/capstone";
import { decisionData, stages as decisions } from "@/lib/decision";
import { limitsData, stages as limits } from "@/lib/limits";
import { inspectionData, tasks } from "@/lib/inspection";
import { preparation, steps } from "@/lib/preparation";
import { charts } from "@/lib/charts";
import { findingsData } from "@/lib/findings";
import { comparisonData } from "@/lib/comparison";

const path = [
  "Decision",
  "Question",
  "Source and scope",
  "Data dictionary",
  "Quality report",
  "Preparation log",
  "Measures",
  "Findings",
  "Visualisations",
  "Limitations",
  "Responsible-use review",
  "Options",
  "Recommendation",
  "Action and review",
  "Reflection",
];
const hints = [
  "Name the choice and who can make it.",
  "Specify the measure, period and comparison.",
  "Identify included records and excluded groups.",
  "Define each field, unit and missing code.",
  "Quantify gaps and their likely effects.",
  "Preserve the original and log each change.",
  "Reproduce the calculation with the same filters.",
  "Trace each result to a table or calculation.",
  "Check labels, scales, alternatives and exact values.",
  "Explain what the evidence cannot establish.",
  "Check privacy, fairness and access restrictions.",
  "Compare costs, impact and reversibility.",
  "Match the strength of the action to the evidence.",
  "Assign an owner, a review date and a stop rule.",
  "Describe an assumption you revised.",
];
export function CapVisual({ title }: { title: string }) {
  const [n, pick] = useState(0);
  return (
    <figure className="panel stack analysisChart decisionFig">
      <figcaption>
        <span className="label">Explore the evidence trail</span>
        <h3>{title}</h3>
      </figcaption>
      <div className="decisionPath">
        {path.map((label, i) => (
          <button key={label} aria-pressed={i === n} onClick={() => pick(i)}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            {label}
          </button>
        ))}
      </div>
      <div className="mapTile stack" aria-live="polite">
        <b>
          {path[n]} · {hints[n]}
        </b>
        <ul className="list-disc pl-5">
          {[
            "Can another reviewer understand it?",
            "Is it supported by the evidence?",
            "Is it recorded rather than assumed?",
            "Does it avoid unnecessary harm or exposure?",
          ].map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
const help = [
  "Build from your brief. Use synthetic data if permission or safety is uncertain.",
  "Index each section. Record safe references only. Check the content against the source and the rest of the package before choosing Checked or Final. Record any remaining question. The decision record and reflection can stay drafted until the final review in 9.6.",
  "Document what you checked and how. Recalculate independently. Explain any discrepancy and resolve it before confirming.",
  "Describe each check and the action you took. Stop unsafe use and record escalation. Never include identifying details.",
  "Rehearse your answers, then record the outcome separately. If a decision is deferred, record what would allow it to proceed.",
  "Pass the quiz, complete the README and reflect on your work. Use the rubric for self-review. Correct any critical failure before confirming. Keep original files and the accessible dashboard alongside the review copy.",
];
const confirm = [
  "I checked the decision, question, scope and authority to use these data.",
  "I checked the references and identified any remaining work on the decision record and reflection.",
  "I independently checked the calculations and resolved discrepancies.",
  "I addressed the risks and ruled out or escalated high-impact use.",
  "I documented unanswered questions, ownership and review conditions.",
  "I reviewed all 16 components and finalised the decision record and reflection. They agree across files and are ready for private review.",
];
const locations = [
  "9.1 Project summary",
  "8.1 Decision framing",
  "9.1 Analysis question",
  "2.2 Data source",
  "2.5 Dictionary",
  "2.5 Quality report",
  "3.6 Preparation log",
  "4.5 Measure selection",
  "8.2 Findings",
  "6.5 Dashboard",
  "6.5 Chart notes",
  "7.5 Limitations",
  "7.4 Fairness",
  "8.5 Decision brief",
  "9.5 Decision record",
  "9.6 Reflection",
];
export function CapLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "capLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, ask] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = capData(data, c),
    brief = decisionData(data, c),
    prior = limitsData(data, c),
    dash = charts(data, c),
    results = findingsData(data, c);
  const i = stages.indexOf(id),
    final = id === "package",
    board = id === "assembly",
    parts = groups(id),
    fields = parts.flatMap((x) => x.items);
  const get = (k: string) => d.get(id, k),
    frame = (k: string) => d.get("charter", k),
    choice = (k: string) => brief.get("choice", k),
    proposal = (k: string) => brief.get("proposal", k);
  const change = (patch: Record<string, string>) =>
    update((r) => editCap(r, c, id, patch));
  const fill: Record<string, string> =
    i === 0
      ? {
          1: choice("0"),
          2: choice("1"),
          3: choice("2"),
          4: brief.get("handover", "5"),
          5: prior.get("scope", "s0"),
          6: prior.get("scope", "s3"),
          7: dash.board("e0"),
          12: choice("5"),
          14: choice("9"),
        }
      : board
        ? Object.fromEntries(
            locations.flatMap((x, j) => [
              [j + "-2", x],
              [j + "-1", frame("2")],
            ]),
          )
        : i === 4
          ? {
              10: frame("2"),
              13: proposal("6"),
              14: proposal("7"),
              15: proposal("10"),
              16: proposal("9"),
            }
          : final
            ? {
                0: frame("0"),
                3: frame("9"),
                4: frame("4"),
                5: frame("2"),
                9: prior.note(),
                r0: frame("1"),
              }
            : {};
  const blanks = Object.fromEntries(
    Object.entries(fill)
      .filter(([k, v]) => v && !get(k).trim())
      .map(([k, v]) => [k, v.slice(0, 1800)]),
  );
  const issue = d.issue(id);
  const restriction = [
    results.simulation ? "Simulation only" : "Private review",
    prior.status || "Sharing pending",
    prior.get("fairness", "f11"),
    prior.get("fairness", "f12"),
  ]
    .filter(Boolean)
    .join(" · ");
  function output() {
    const readme = d.section("package");
    return [
      "Mettle · Private capstone review",
      restriction,
      "Local self-review only. No sharing or operational approval.",
      readme[0],
      ...d.section("charter"),
      "Assembly status at lesson 9.2",
      ...d.section("assembly"),
      d.passed("package")
        ? "Final review · All 16 components confirmed by the learner."
        : "Final review pending",
      inspectionData(data, c).notes(tasks),
      preparation(data, c).notes(steps),
      results.notes(["selection", "findings"]),
      comparisonData(data, c).result(),
      dash.notes(["quality", "dashboard"]),
      prior.review(limits),
      ...decisions.slice(0, 4).flatMap(brief.section),
      ...brief.section("handover").slice(0, 2),
      ...d.section("audit"),
      ...d.section("signoff"),
      ...d.section("defence"),
      ...readme.slice(1),
      ...risks.map((r, j) => r + " · " + get("risk" + j)),
    ].join("\n\n");
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([output()], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "mettle-private-capstone.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  function select(k: string, options: string[]) {
    return (
      <select value={get(k)} onChange={(e) => change({ [k]: e.target.value })}>
        <option value="">Choose…</option>
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    );
  }
  return (
    <section
      className="panel stack workbook mapping analysisLab decisionLab"
      id={"work-" + id}
    >
      <span className="label">
        Required · {fields.filter((x) => get(x.key).trim()).length} of{" "}
        {fields.length} fields
      </span>
      <h3>{title}</h3>
      <p>{help[i]}</p>
      <p>
         Use role names or aliases and safe examples
        only. No files are uploaded.
      </p>
      <div className="mapTile stack">
        <b>{restriction}</b>
        <p>
          Keep restricted material private. Completion does not authorise
          sharing or action.
        </p>
        <Link
          href="/learn/data-analysis/m8-5#work-handover"
          className="textLink"
        >
          Review the decision brief · 8.5 →
        </Link>
        <details>
          <summary>Check earlier evidence</summary>
          <div className="whitespace-pre-wrap">
            {[
              ...brief.section("handover").slice(0, 2),
              ...brief.section("evidence"),
              prior.note(),
              ...brief.section("proposal"),
              ...stages.slice(0, i).flatMap(d.section),
            ].join("\n\n")}
          </div>
        </details>
        {Object.keys(blanks).length > 0 && (
          <button className="textLink" onClick={() => change(blanks)}>
            {board
              ? "Suggest locations and owners for blank fields"
              : "Use earlier answers in blank fields"}
          </button>
        )}
      </div>
      {board && (
        <b>
          {
            parts.filter((_, j) => status.slice(2).includes(get(j + "-0")))
              .length
          }{" "}
          of 16 checked or final
        </b>
      )}
      {parts.map(({ title, items }, j) => {
        const grid = (
          <div className="mapGrid">
            {items.map(({ key: k, label }, n) => (
              <label
                key={k}
                className={
                  items.length % 2 && n === items.length - 1
                    ? "col-span-full"
                    : ""
                }
              >
                {label}
                {board && n === 0 ? (
                  select(k, status)
                ) : (i === 0 && k === "9") || (final && k === "3") ? (
                  select(k, safety)
                ) : board && n === 5 ? (
                  <input
                    type="date"
                    value={get(k)}
                    onChange={(e) => change({ [k]: e.target.value })}
                  />
                ) : (
                  <textarea
                    rows={2}
                    maxLength={1800}
                    value={get(k)}
                    onChange={(e) => change({ [k]: e.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
        );
        return board ? (
          <details key={title} className="mapTile">
            <summary>
              {title} · {get(j + "-0") || "Not started"}
            </summary>
            {grid}
          </details>
        ) : (
          <div className="stack" key={title}>
            <h4>{title}</h4>
            {grid}
          </div>
        );
      })}
      {final && (
        <>
          <h4>Critical failure review</h4>
          <p>
            Mark each risk clear only after checking the corresponding evidence.
            Any unresolved issue blocks completion.
          </p>
          <div className="mapGrid">
            {risks.map((x, j) => (
              <label key={x}>
                {x}
                {select("risk" + j, ["Clear", "Needs revision"])}
              </label>
            ))}
          </div>
          <details>
            <summary>Preview private review copy</summary>
            <div className="whitespace-pre-wrap">{output()}</div>
          </details>
          <Link
            className="textLink"
            href="/learn/data-analysis/m6-5#work-dashboard"
          >
            Review supporting dashboard · 6.5 →
          </Link>
        </>
      )}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {confirm[i]}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : show
            ? issue || "Ready to confirm."
            : "Self-review only. No external submission or grading."}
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
                passed: [...new Set([...r.passed, key(c, id)])],
              }));
          }}
        >
          Confirm{" "}
          {
            [
              "framing",
              "board",
              "calculations",
              "review",
              "decision record",
              "package",
            ][i]
          }
        </button>
        {final && (
          <button
            className="textLink"
            disabled={!d.passed(id) || !!issue}
            onClick={download}
          >
            Export private capstone
          </button>
        )}
      </div>
    </section>
  );
}
