"use client";
import { useState } from "react";
import Link from "next/link";
import { Download, Plus, ArrowDown } from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import {
  stats,
  fmt,
  stages,
  minimum,
  findingsData,
  editFindings,
  key,
  guidance,
  type Stage,
} from "@/lib/findings";
const groups = [
  [8, 9, 10, 10, 11],
  [4, 7, 10, 13, 14],
];
const path = [
  "Prepared records",
  "Define measure",
  "Calculate",
  "Check denominator and scope",
  "Describe result",
  "Record limitation",
];
function Plot({ values, name }: { values: number[]; name: string }) {
  const s = stats(values);
  return (
    <div className="mapTile stack">
      <b>Group {name}</b>
      <svg
        viewBox="0 0 260 115"
        role="img"
        aria-label={"Recorded active times " + values.join(", ")}
      >
        <line x1="20" y1="80" x2="240" y2="80" stroke="currentColor" />
        {[4, 6, 8, 10, 12, 14].map((v) => (
          <text
            key={v}
            x={20 + (v - 4) * 22}
            y="102"
            textAnchor="middle"
            fill="currentColor"
            fontSize="13"
          >
            {v}
          </text>
        ))}
        <line
          x1="152"
          x2="152"
          y1="12"
          y2="80"
          stroke="currentColor"
          strokeDasharray="4 4"
        />
        {values.map((v, i) => (
          <circle
            key={i}
            cx={20 + (v - 4) * 22}
            cy={65 - 21 * (i - values.indexOf(v))}
            r={8}
            fill="var(--action)"
          />
        ))}
      </svg>
      <p>
        Mean {s.mean} · Median {s.median} · Range {s.range}
      </p>
    </div>
  );
}
export function FindingsVisual({
  block: { layout, title },
}: {
  block: Extract<Block, { type: "findingsVisual" }>;
}) {
  const [last, set] = useState(45),
    [rate, toggle] = useState(false);
  const x = stats([8, 9, 10, 11, last]);
  return (
    <figure className="panel stack analysisChart findingsFig">
      <figcaption>
        <span className="label">
          {layout === "path" ? "Analysis guide" : "Worked example"}
        </span>
        <h3>{title}</h3>
      </figcaption>
      {layout === "path" ? (
        <ol>
          {path.map((s, i) => (
            <li key={s}>
              <b>
                0{i + 1} · {s}
              </b>
              {i === 2 && (
                <span>
                  Unexpected result? Check preparation, definitions and data
                  quality before interpreting.
                </span>
              )}
              {i < 5 && <ArrowDown size={16} />}
            </li>
          ))}
        </ol>
      ) : layout === "numeric" ? (
        <>
          <label>
            Fifth response time · {last} minutes
            <input
              type="range"
              min="11"
              max="90"
              value={last}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <div className="mapGrid" aria-live="polite">
            {[
              ["Mean", fmt(x.mean)],
              ["Median", fmt(x.median)],
            ].map(([k, v]) => (
              <div key={k} className="mapTile">
                {k}
                <strong>{v} min</strong>
              </div>
            ))}
          </div>
          <p>
            Recorded response time in minutes · 5 included (8, 9, 10, 11, {last}
            ) · 0 missing
          </p>
          <p>
            Minimum {x.min} · Maximum {x.max} · Range {x.range} · 90th
            percentile {x.p90}
          </p>
          <p className="muted">
            Nearest rank places the 90th percentile at the fifth observation
            here. Move the slider to see how a long case affects the mean. The
            five times alone cannot explain the delay.
          </p>
        </>
      ) : layout === "spread" ? (
        <>
          <div className="mapGrid">
            {groups.map((values, i) => (
              <Plot key={i} name={i ? "B" : "A"} values={values} />
            ))}
          </div>
          <b>Same centre does not mean same pattern.</b>
          <p>
            Each dot represents one recorded active time. Both plots use the
            same scale. The dashed line marks the median. Judging performance
            requires a defined standard.
          </p>
        </>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {["Total requests", "Per operating day"].map((s, i) => (
              <button
                key={s}
                aria-pressed={rate === !!i}
                onClick={() => toggle(!!i)}
              >
                {s}
              </button>
            ))}
          </div>
          {["January", "February"].map((m, i) => {
            const v = (rate ? [5, 7] : [100, 70])[i];
            return (
              <div className="stack" key={m}>
                <b>
                  {m} · {v} {rate ? "per day" : "requests"}
                </b>
                <div className="findBar">
                  <div style={{ width: (v / (rate ? 7 : 100)) * 100 + "%" }} />
                </div>
              </div>
            );
          })}
          <p role="status">
            {rate
              ? "February recorded seven requests per operating day, up from five. This comparison accounts for the shorter window."
              : "February recorded fewer requests over ten operating days. January had twenty operating days."}
          </p>
        </>
      )}
    </figure>
  );
}
function Summary({ rows }: { rows: string[][] }) {
  if (!rows.length) return null;
  return (
    <div
      className="findingTable"
      role="region"
      aria-label="Summary table"
      tabIndex={0}
    >
      <table>
        <thead>
          <tr>
            {rows[0].map((x) => (
              <th scope="col" key={x}>
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(1).map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j}>{v || "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
const help: Record<Stage, string> = {
  categories:
    "Use one row per distinct, non-overlapping category. Enter a zero for any absent category and record the reason. The table calculates both denominators and shows percentages to one decimal place.",
  numeric:
    "Choose a primary measure for each situation and justify it. Other measures may work when their purpose is clear.",
  distribution:
    "Enter safe, invented numbers separated by commas. Use a decimal point. Leave missing records out of the numeric lists and count them separately. Compare groups in the same unit.",
  periods:
    "Identify a check for each claim, then compare two periods using a consistent definition of an operating day.",
  selection:
    "Compare three or more candidates and select at least one. Your choices form a short rationale below.",
  findings:
    "Record at least two findings. State the unit and denominator where relevant. Keep possible explanations separate from what the data shows.",
};
const addNames = ["category", "", "group", "period", "candidate", "finding"];
const sample: Partial<Record<Stage, Record<string, string>>> = {
  categories: {
    "r0-0": "General",
    "r0-1": "50",
    "r1-0": "Technical",
    "r1-1": "30",
    "r2-0": "Other",
    "r2-1": "10",
    missing0: "10",
  },
  distribution: {
    field0: "Active time · minutes",
    field1: "0",
    field2: groups.flat().join(", "),
    "r0-0": "Team A",
    "r0-1": groups[0].join(", "),
    "r1-0": "Team B",
    "r1-1": groups[1].join(", "),
  },
  periods: {
    "r0-0": "January",
    "r0-1": "100",
    "r0-2": "20",
    "r1-0": "February",
    "r1-1": "70",
    "r1-2": "10",
  },
};

export function FindingsLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "findingsLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [review, set] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = findingsData(data, c),
    final = id === "findings";
  const get = (k: string) => d.get(id, k);
  const earlier = (k: string) => data.entries?.[c + ":" + k] ?? "";
  const change = (patch: Record<string, string>) =>
    update((r) => editFindings(r, c, id, patch));
  const groups = d.groups(id),
    fields = groups.flatMap((g) => g.items),
    issue = d.validate(id);
  const table = d.table(id),
    n = d.count(id),
    which = stages.indexOf(id);
  const question = earlier("analysis:brief5");
  const fill: Record<string, string> = final
    ? {
        s0: d.simulation ? "" : earlier("m3-6:log:version0"),
        s1: d.simulation ? "" : earlier("m3-1:files:f6"),
        s3: question,
      }
    : id === "selection"
      ? {
          reason0: earlier("analysis:brief2"),
          "r0-0": question,
          "r1-0": question,
          "r2-0": question,
        }
      : sample[id] || {};
  const blanks = Object.fromEntries(
    Object.entries(fill).filter(([k, v]) => v && !get(k).trim()),
  );
  function exportWork() {
    const content = d.notes(final ? stages : [id]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "mettle-descriptive-" + id + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping analysisLab findingsLab"
    >
      <span className="label">
        Required · {fields.filter((x) => get(x.key).trim()).length} of{" "}
        {fields.length} fields
      </span>
      <h3>{title}</h3>
      <p>{help[id]}</p>
      <p className="muted">
        Use only safe examples.
      </p>
      <div className="mapTile stack">
        <Link className="textLink" href="/learn/data-analysis/m3-6#work-log">
          Preparation log · {d.decision || "3.6"} →
        </Link>
        {question && <p>{question}</p>}
        {d.simulation ? (
          <p>
            Use fictional data for practice. Your preparation decision does not
            yet support analysis of the original source.
          </p>
        ) : (
          <p>
            {earlier("m3-6:log:version0")} · {earlier("m3-6:log:decision2")}
          </p>
        )}
        {sample[id] && (
          <p>
            The worked examples are separate exercises. Use one consistent
            dataset for your final table.
          </p>
        )}
        {Object.keys(blanks).length > 0 && (
          <button className="textLink" onClick={() => change(blanks)}>
            {sample[id]
              ? "Use example in blank fields"
              : "Use earlier answers in blank fields"}
          </button>
        )}
        {final && (
          <details>
            <summary>Review summaries and selected measures</summary>
            <div className="whitespace-pre-wrap">
              {d.notes(stages.slice(0, 5))}
            </div>
          </details>
        )}
      </div>
      {groups.map(({ title, items }, i) => (
        <div key={title} className="stack">
          <h4>{title}</h4>
          <div className="mapGrid">
            {items.map(({ key: k, label, options }, j) => (
              <label
                key={k}
                className={
                  items.length % 2 && j === items.length - 1
                    ? "col-span-full"
                    : ""
                }
              >
                {label}
                {options ? (
                  <select
                    value={get(k)}
                    onChange={(e) => change({ [k]: e.target.value })}
                  >
                    <option value="">Choose…</option>
                    {options.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                ) : (
                  <textarea
                    rows={2}
                    maxLength={2000}
                    value={get(k)}
                    onChange={(e) => change({ [k]: e.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
          {id === "numeric" && get(items[0].key) && (
            <p className="mapTile">{guidance[i]}</p>
          )}
          {items[0].key === "r" + (n - 1) + "-0" && (
            <div className="flex flex-wrap gap-4">
              <button
                className="textLink"
                disabled={n >= 60}
                onClick={() => change({ count: String(n + 1) })}
              >
                <Plus size={16} />
                Add {addNames[which]}
              </button>
              {n > minimum[id] && (
                <button
                  className="textLink"
                  onClick={() => change({ count: String(n - 1) })}
                >
                  Omit last entry
                </button>
              )}
            </div>
          )}
        </div>
      ))}
      {id === "selection" && <p className="mapTile">{d.explanation()}</p>}
      {table.length > 0 && (
        <>
          <h4>{final ? "First findings table" : "Calculated summary"}</h4>
          <Summary rows={table} />
          {final && <p>{d.source()}</p>}
          {id === "categories" && (
            <p className="muted">
              A dash means the record is excluded or the denominator is zero.
              Rounding may affect the sum of displayed shares.
            </p>
          )}
        </>
      )}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {final
          ? "I checked the scope, units, missing values, denominators and limitations. I separated observed results from possible explanations."
          : "I reviewed the measures and limits against the question."}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : review
            ? issue ||
              (!get("review")
                ? "Review your work and tick the confirmation."
                : "Ready to confirm.")
            : "Self-review · no automatic grading"}
      </p>
      <div className="flex flex-wrap gap-4">
        <button
          className="btn small"
          disabled={d.passed(id)}
          onClick={() => {
            set(true);
            if (!issue && get("review") === "yes")
              update((r) => ({
                ...r,
                passed: [...new Set([...r.passed, key(c, id)])],
              }));
          }}
        >
          Confirm {id}
        </button>
        <button className="textLink" onClick={exportWork}>
          <Download size={16} />
          {final ? "Export findings pack" : "Export notes"}
        </button>
      </div>
    </section>
  );
}
