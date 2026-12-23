"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Download,
  Plus,
  NotebookPen,
  CheckCircle2,
  Circle,
} from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import {
  changeInspection,
  inspectionData,
  names,
  tasks,
  stageKey,
  verdicts,
  type Table,
} from "@/lib/inspection";
const sequence = [
  "Source and purpose",
  "Rows and fields",
  "Definitions",
  "Completeness",
  "Consistency",
  "Coverage",
  "Suitability decision",
];
const findings = [
  [
    "Completeness",
    "4 blanks",
    "116 of 120 records have a category. Could the four blanks change the category ranking?",
  ],
  [
    "Uniqueness",
    "1 repeated ID",
    "E-087 appears on different dates with different categories. Are these updates, separate events or an ID error?",
  ],
  [
    "Consistency",
    "2 spellings",
    "Technical and technical differ in case. Would counting them separately split a group? Confirm the label rule and time unit.",
  ],
  [
    "Validity",
    "1 negative time",
    "A duration of −4 minutes needs investigation. Check dates, units and the calculation before summarising durations.",
  ],
];
const records = [
  [
    ["E-009", "2026-01-27", "", "Open", 36],
    ["E-044", "2026-01-09", "", "Open", 29],
    ["E-063", "2026-02-11", "", "Open", 24],
    ["E-114", "2026-03-04", "", "Open", 15],
  ],
  [
    ["E-087", "2026-03-17", "Billing", "Escalated", 42],
    ["E-087", "2026-03-28", "General", "Open", 13],
  ],
  [
    ["E-002", "2026-01-12", "Technical", "Escalated", 29],
    ["E-076", "2026-03-20", "technical", "Closed", 25],
  ],
  [["E-105", "2026-03-29", "Billing", "Closed", -4]],
];
const dictionary = [
  [
    "Enquiry ID",
    "Recorded case reference",
    "Text",
    "One code",
    "E-###",
    "Cannot link case",
    "Yes",
    "May repeat",
  ],
  [
    "Response minutes",
    "Recorded response duration",
    "Number",
    "Minutes",
    "Zero or more",
    "Unknown duration",
    "Yes",
    "Check negative values",
  ],
];
export function InspectionVisual({
  block: { title, layout },
}: {
  block: Extract<Block, { type: "inspectionVisual" }>;
}) {
  const [index, select] = useState(0);
  return (
    <figure className="panel stack analysisChart inspect">
      <figcaption>
        <span className="label">
          {layout === "steps"
            ? "Inspection guide"
            : "Synthetic enquiries · v01"}
        </span>
        <h3>{title}</h3>
      </figcaption>
      {layout === "steps" ? (
        <ol>
          {sequence.map((s, i) => (
            <li key={s}>
              <b>0{i + 1}</b>
              <strong>{s}</strong>
              <span>
                <NotebookPen size={15} />
                Record what you found
              </span>
            </li>
          ))}
        </ol>
      ) : layout === "dictionary" ? (
        <div className="mapGrid">
          {dictionary.map((row) => (
            <dl className="mapTile" key={row[0]}>
              {[
                "Field name",
                "Meaning",
                "Type",
                "Unit",
                "Allowed values",
                "Missing meaning",
                "Used?",
                "Limitation",
              ].map((label, i) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{row[i]}</dd>
                </div>
              ))}
            </dl>
          ))}
        </div>
      ) : (
        <>
          <p>
            Choose a check to inspect the original values in the 120-row
            practice file from lesson 2.2.
          </p>
          <div className="mapGrid">
            {findings.map(([label, stat], i) => (
              <button
                key={label}
                aria-pressed={index === i}
                onClick={() => select(i)}
              >
                {label}
                <strong>{stat}</strong>
              </button>
            ))}
          </div>
          <div className="stack" aria-live="polite">
            <div className="inspectRows">
              <table>
                <caption>{findings[index][0]} · selected records</caption>
                <thead>
                  <tr>
                    {[
                      "Enquiry ID",
                      "Date",
                      "Category",
                      "Status",
                      "Minutes",
                    ].map((x) => (
                      <th key={x}>{x}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records[index].map((row) => (
                    <tr key={row[0] + "/" + row[1]}>
                      {row.map((cell, i) => (
                        <td
                          key={i}
                          className={i === [2, 0, 2, 4][index] ? "flagged" : ""}
                        >
                          {cell === "" ? "Blank" : cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mapTile">
              <b>Effect on the question</b>
              <p>{findings[index][2]}</p>
            </div>
          </div>
        </>
      )}
    </figure>
  );
}
const help = {
  structure:
    "Apply the questions to your project data or the synthetic tag table above.",
  source:
    "Use the inspection copy or another safe dataset. Record unknowns explicitly and describe what you need to verify.",
  inspection:
    "Profile each relevant field and log each suspected issue separately. Count distinct values without blanks. Keep the original unchanged.",
  coverage:
    "Fill in the boundaries to preview your scope statement. Compare the observed sample with the intended population.",
  report:
    "Add an entry for every relevant field. Report what you found before preparation. All three suitability decisions are valid when supported by evidence.",
};
const labels = {
  field: "field",
  issue: "issue",
  dictionary: "dictionary entry",
};
export function InspectionLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "inspectionLab" }>;
  base: string;
}) {
  const { data, update } = useProgress();
  const c = base.slice(0, base.lastIndexOf(":"));
  const d = inspectionData(data, c);
  const [checking, show] = useState(false);
  const get = (n: string | number) => d.get(id, n);
  const change = (patch: Record<string, string>) =>
    update((r) => changeInspection(r, c, id, patch));
  const groups = d.groups(id),
    all = groups.flatMap((g) => g.items);
  const report = id === "report",
    issue = d.validate(id);
  const source = (n: number) => d.get("source", n);
  const fill: Record<number, string> =
    id === "source"
      ? { 6: d.brief(6) }
      : id === "coverage"
        ? {
            0: source(7),
            1: source(1),
            2: [source(4), source(5)].filter(Boolean).join(" – "),
            4: source(11),
            7: d.brief(6),
            8: source(7),
          }
        : report
          ? {
              0: source(0),
              1: [source(1), source(2)].filter(Boolean).join(" · "),
              2: d.get("inspection", "field1-1"),
              4: d.get("structure", 0),
              5: getPeriod(),
              10: d.passed("coverage") ? d.scope() : "",
            }
          : {};
  function getPeriod() {
    return [source(4), source(5)].filter(Boolean).join(" – ");
  }
  const blank = Object.fromEntries(
    Object.entries(fill).filter(([n, v]) => !get(n).trim() && v),
  );
  function exportNotes() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([d.notes(report ? tasks : [id])], {
        type: "text/plain;charset=utf-8",
      }),
    );
    a.download = "mettle-inspection-" + id + ".txt";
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
          Add {labels[t]}
        </button>
        {n > 1 && (
          <button
            className="textLink"
            onClick={() => change({ [t + "Count"]: String(n - 1) })}
          >
            Omit last {labels[t]}
          </button>
        )}
      </div>
    );
  }
  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping analysisLab inspectLab"
    >
      <span className="label">
        Required · {all.filter((x) => get(x.key).trim()).length} of {all.length}{" "}
        fields
      </span>
      <h3>{title}</h3>
      <p>{help[id]}</p>
      <p className="muted">
        Use safe examples only.
      </p>
      <div className="mapTile stack">
        <Link href="/learn/data-analysis/m1-5#work-brief" className="textLink">
          Analysis brief · 1.5 →
        </Link>
        {d.brief(5) && <p>{d.brief(5)}</p>}
        {d.brief(7) && <p>Period · {d.brief(7)}</p>}
        {Object.keys(blank).length > 0 && (
          <button className="textLink" onClick={() => change(blank)}>
            Use earlier answers in blank fields
          </button>
        )}
      </div>
      {report && (
        <details>
          <summary>Review evidence from 2.1–2.4</summary>
          {tasks.slice(0, 4).map((t, i) => (
            <div key={t}>
              <Link
                className="textLink"
                href={"/learn/data-analysis/m2-" + (i + 1) + "#work-" + t}
              >
                {d.passed(t) ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <Circle size={16} />
                )}
                {names[i]} →
              </Link>
              <p className="whitespace-pre-wrap">{d.notes([t])}</p>
            </div>
          ))}
        </details>
      )}

      {groups.map(({ title, items, table }, i) => (
        <div key={title} className="stack">
          <h4>{title}</h4>
          <div className="mapGrid">
            {items.map(({ key, label }, j) => (
              <label
                key={key}
                className={
                  items.length % 2 && j === items.length - 1
                    ? "col-span-full"
                    : ""
                }
              >
                {label}
                {report && key === "12" ? (
                  <select
                    value={get(key)}
                    onChange={(e) => change({ [key]: e.target.value })}
                  >
                    <option value="">Choose a decision</option>
                    {verdicts.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                ) : (
                  <textarea
                    rows={2}
                    maxLength={2000}
                    inputMode={
                      (table === "field" && j >= 1 && j <= 4) ||
                      (report && ["2", "3"].includes(key))
                        ? "numeric"
                        : "text"
                    }
                    value={get(key)}
                    onChange={(e) => change({ [key]: e.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
          {table && groups[i + 1]?.table !== table && controls(table)}
          {table === "field" && groups[i + 1]?.table !== "field" && (
            <label className="mapVerify">
              <input
                type="checkbox"
                checked={get("none") === "yes"}
                onChange={(e) =>
                  change({ none: e.target.checked ? "yes" : "" })
                }
              />
              No issues found. Explain the checks instead of including issue
              entries.
            </label>
          )}
          {id === "coverage" && i === 0 && (
            <div className="mapTile">
              <b>Scope statement</b>
              <p>{d.scope()}</p>
            </div>
          )}
        </div>
      ))}
      {report && get(12) && (
        <p className="mapTile">
          {
            [
              "Document remaining limits before preparation.",
              "Specify each condition that must be resolved before proceeding.",
              "Stop the current analysis. Record a revised question or a better source.",
            ][verdicts.indexOf(get(12))]
          }
        </p>
      )}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {report
          ? "I reviewed the evidence, recorded the limits and justified the next action for my current analysis question."
          : "I checked these notes against my dataset and analysis question."}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : checking
            ? issue ||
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
            if (!issue && get("review") === "yes")
              update((r) => ({
                ...r,
                passed: [...new Set([...r.passed, stageKey(c, id)])],
              }));
          }}
        >
          Confirm {id}
        </button>
        <button className="textLink" onClick={exportNotes}>
          <Download size={16} />
          {report ? "Export inspection pack" : "Export notes"}
        </button>
      </div>
    </section>
  );
}
