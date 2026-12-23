"use client";
import { useState } from "react";
import Link from "next/link";
import { Download, Plus, ArrowRight } from "lucide-react";
import type { Block } from "@/lib/schema";
import { charts } from "@/lib/charts";
import { findingsData } from "@/lib/findings";
import { comparisonData } from "@/lib/comparison";
import { inspectionData } from "@/lib/inspection";
import {
  limitsData,
  editLimit,
  limitKey,
  statuses,
  stages,
  names,
} from "@/lib/limits";
import { useProgress } from "./Progress";

const ladder = [
  ["Recorded value", "What appears in the source."],
  ["Calculated result", "What follows from a stated formula."],
  [
    "Observed pattern",
    "A difference, association, or trend in the selected records.",
  ],
  [
    "Interpretation",
    "A possible meaning considered with context and alternatives.",
  ],
  ["Recommendation", "An action proportionate to the evidence and risk."],
];
const examples = [
  "The register contains 72 completed cases in 100 January records.",
  "72 ÷ 100 gives a recorded completion proportion of 72%.",
  "February recorded 78 of 100 completed, six percentage points above January.",
  "The difference may reflect a change in case mix or recording practice.",
  "Check case mix and recording rules before changing the process.",
];
const review = [
  ["Privacy", "Does it reveal more information than needed?"],
  ["Coverage", "Who is missing or under-recorded?"],
  ["Fairness", "Could definitions or errors affect groups differently?"],
  ["Impact", "What could happen if the audience interprets it incorrectly?"],
];
const lessons = [
  "Two records plus a rare event and a location may expose someone. Remove unnecessary detail and review whether aggregation is enough.",
  "Only recorded requests are shown. People without access to the reporting channel may be absent.",
  "Compare collection methods and missingness before judging one area against another.",
  "Using these counts to allocate services could disadvantage an under-recorded area. Seek qualified review for consequential uses.",
];
export function LimitsVisual({
  block: { title, layout },
}: {
  block: Extract<Block, { type: "limitsVisual" }>;
}) {
  const [index, select] = useState(0),
    [aggregate, merge] = useState(false);
  return (
    <figure className="panel stack analysisChart limitsFig">
      <figcaption>
        <span className="label">Fictional records · Explore the evidence</span>
        <h3>{title}</h3>
      </figcaption>
      {layout === "ladder" ? (
        <>
          <div className="strengthSteps">
            {ladder.map(([label, detail], i) => (
              <button
                key={label}
                aria-pressed={index === i}
                onClick={() => select(i)}
                style={{ width: 100 - 4 * i + "%" }}
              >
                <b>
                  0{i + 1} · {label}
                </b>
                {detail}
              </button>
            ))}
          </div>
          <p className="mapTile" aria-live="polite">
            {examples[index]}
          </p>
          <b>
            Do not move to a stronger level without the evidence and design
            required for it.
          </b>
        </>
      ) : (
        <>
          <div className="reviewGrid">
            <div className="reviewSample stack">
              <b>Requests by area</b>
              {(aggregate
                ? [
                    ["North", 36],
                    ["Other areas", 20],
                  ]
                : [
                    ["North", 36],
                    ["West", 18],
                    ["East · rare event", 2],
                  ]
              ).map(([name, value]) => (
                <div key={name}>
                  <div className="reviewLabel">
                    <span>{name}</span>
                    <b>{value}</b>
                  </div>
                  <div className="reviewTrack" aria-hidden="true">
                    <i style={{ width: (Number(value) / 40) * 100 + "%" }} />
                  </div>
                </div>
              ))}
              <button
                onClick={() => merge(!aggregate)}
                aria-pressed={aggregate}
              >
                {aggregate ? "Show original groups" : "Aggregate West and East"}
              </button>
              <small>
                56 records ·{" "}
                {aggregate
                  ? "Grouped for review. Check for disclosure through other totals."
                  : "Internal example. Review before sharing."}
              </small>
            </div>
            {review.map(([label, detail], i) => (
              <button
                key={label}
                aria-pressed={index === i}
                onClick={() => select(i)}
              >
                <b>{label}</b>
                {detail}
              </button>
            ))}
          </div>
          <p className="mapTile" aria-live="polite">
            {lessons[index]}
          </p>
          <div className="sharePath">
            {statuses.map((x, i) => (
              <span key={x}>
                {i > 0 && <ArrowRight size={15} />}
                {x}
              </span>
            ))}
          </div>
        </>
      )}
    </figure>
  );
}
const help = {
  scope:
    "Define the records you can describe and where the conclusion stops. Recheck the scope if preparation changed the dataset.",
  language:
    "Rewrite each claim and identify the missing evidence. Compare with the examples after trying your own wording.",
  fairness:
    "Review a dashboard panel for its intended audience. Describe types of fields or risks only. Never enter identifying details.",
  limits:
    "Label each evidence type in your project. If you made no estimate, say so. Link each material limitation to its effect and next action. Use full sentences for the five parts of the note.",
};
const rewrites = [
  "Registrations rose during the campaign. Comparable periods and other publicity need checking.",
  "The mean summarises recorded responses. It does not establish how non-respondents felt.",
  "The pattern appeared in the observed period. Next month’s result is unknown.",
  "The result describes the selected records. Coverage of other groups is unknown.",
  "This category had the most records. A performance judgement would need a defined standard and comparable exposure.",
];
export function LimitsLab({
  block: { title, id },
  base,
}: {
  block: Extract<Block, { type: "limitsLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, ask] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = limitsData(data, c),
    dash = charts(data, c),
    prior = inspectionData(data, c);
  const board = dash.board,
    final = id === "limits",
    get = (k: string) => d.get(id, k);
  const change = (patch: Record<string, string>) =>
    update((r) => editLimit(r, c, id, patch));
  const groups = d.groups(id),
    fields = groups.flatMap((g) => g.items),
    issue = d.validate(id);
  const coverage = (n: number) => prior.get("coverage", n);
  const fill: Record<string, string> =
    id === "scope"
      ? {
          s0: coverage(7),
          s1: coverage(8),
          s2: board("e1"),
          s3: board("d2"),
          s4: coverage(3),
          s5: coverage(4),
          s6: coverage(5),
          s7: board("e3"),
          s11: coverage(6),
        }
      : id === "fairness"
        ? {
            f0: board("d0"),
            f1: board("d1"),
            f2: d.get("scope", "s1"),
            f3: d.get("scope", "s6"),
          }
        : final
          ? {
              note1: board("d3"),
              note3: board("e2"),
              note4: d.status === statuses[0] ? board("e5") : "",
            }
          : {};
  const blanks = Object.fromEntries(
    Object.entries(fill).filter(([k, v]) => v && !get(k).trim()),
  );
  function download() {
    const text = d.review(final ? stages : [id]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "mettle-" + id + "-review.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return (
    <section
      className="panel stack workbook mapping analysisLab limitsLab"
      id={"work-" + id}
    >
      <span className="label">
        Required · {fields.filter((x) => get(x.key).trim()).length} of{" "}
        {fields.length} fields
      </span>
      <h3>{title}</h3>
      <p>{help[id]}</p>
      <p className="muted">
         Use safe, fictional examples only.
      </p>
      <div className="mapTile stack">
        <Link
          className="textLink"
          href="/learn/data-analysis/m6-5#work-dashboard"
        >
          Evidence dashboard · 6.5 →
        </Link>
        <b>{board("d0")}</b>
        <p>{board("d3")}</p>
        <details>
          <summary>Review findings and dashboard context</summary>
          <div className="whitespace-pre-wrap">
            {[
              findingsData(data, c).notes(["findings"]),
              comparisonData(data, c).result(),
              board("e2"),
              board("e3"),
              board("e4"),
            ]
              .filter(Boolean)
              .join("\n\n")}
          </div>
        </details>
        {final && (
          <details>
            <summary>Review scope, wording and sharing limits</summary>
            <div className="whitespace-pre-wrap">
              {d.review(stages.slice(0, 3))}
            </div>
          </details>
        )}
        {Object.keys(blanks).length > 0 && (
          <button className="textLink" onClick={() => change(blanks)}>
            Use earlier answers in blank fields
          </button>
        )}
      </div>

      {groups.map(({ title, items }, i) => (
        <div key={title} className="stack">
          <h4>{title}</h4>
          <div className="mapGrid">
            {items.map(({ label, key, options }, j) => (
              <label
                key={key}
                className={
                  key.startsWith("note") ||
                  (items.length % 2 && j === items.length - 1)
                    ? "col-span-full"
                    : ""
                }
              >
                {label}
                {options ? (
                  <select
                    value={get(key)}
                    onChange={(e) => change({ [key]: e.target.value })}
                  >
                    <option value="">Choose…</option>
                    {options.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                ) : (
                  <textarea
                    value={get(key)}
                    rows={2}
                    maxLength={1800}
                    onChange={(e) => change({ [key]: e.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
          {id === "language" && i < 5 && (
            <details>
              <summary>Compare with one possible rewrite</summary>
              <p className="mapTile">{rewrites[i]}</p>
            </details>
          )}
          {final && i === d.count && (
            <>
              <div className="flex flex-wrap gap-4">
                <button
                  className="textLink"
                  disabled={d.count >= 50}
                  onClick={() => change({ count: String(d.count + 1) })}
                >
                  <Plus size={16} />
                  Add limitation
                </button>
                {d.count > 1 && (
                  <button
                    className="textLink"
                    onClick={() => change({ count: String(d.count - 1) })}
                  >
                    Omit last limitation
                  </button>
                )}
              </div>
              <div
                className="findingTable"
                role="region"
                aria-label="Limitations and actions"
                tabIndex={0}
              >
                <table>
                  <thead>
                    <tr>
                      {["Source", "Limitation", "Effect", "Next action"].map(
                        (x) => (
                          <th scope="col" key={x}>
                            {x}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: d.count }, (_, n) => (
                      <tr key={n}>
                        {[0, 1, 2, 3].map((j) => (
                          <td key={j}>{get("l" + (n + 1) + "-" + j) || "—"}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      ))}
      {id === "scope" && (
        <p className="mapTile whitespace-pre-wrap">{d.scope()}</p>
      )}
      {id === "fairness" && get("f10") && get("f10") !== "No" && (
        <p className="mapTile" role="status">
          Stop the proposed use and seek qualified, authorised review. You can
          document that decision here.
        </p>
      )}
      {final && (
        <div className="mapTile stack">
          <b>Sharing decision · {d.status || "Pending review"}</b>
          <p>
            {d.note() || "Your five sentences will appear here as one note."}
          </p>
          <Link
            href="/learn/data-analysis/m7-4#work-fairness"
            className="textLink"
          >
            Review restrictions and reviewer · 7.4 →
          </Link>
        </div>
      )}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {final
          ? "I checked the note against my evidence and carried the sharing restrictions into the next step."
          : "I checked the wording, scope and limits of my answers."}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : show
            ? issue ||
              (!get("review")
                ? "Review your work and tick the confirmation."
                : "Ready to confirm.")
            : "Self-review only. Completing the exercise does not authorise sharing."}
      </p>
      <div className="flex flex-wrap gap-4">
        <button
          className="btn small"
          disabled={d.passed(id)}
          onClick={() => {
            ask(true);
            if (!issue && get("review") === "yes")
              update((r) => ({
                ...r,
                passed: [...new Set([...r.passed, limitKey(c, id)])],
              }));
          }}
        >
          Confirm {names[stages.indexOf(id)].toLowerCase()}
        </button>
        <button className="textLink" onClick={download}>
          <Download size={16} />
          {final ? "Export private review pack" : "Export review notes"}
        </button>
      </div>
    </section>
  );
}
