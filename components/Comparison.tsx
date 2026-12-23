"use client";
import { useState } from "react";
import Link from "next/link";
import { Scale, Download, ArrowRight } from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { findingsData } from "@/lib/findings";
import {
  comparisonData,
  changes,
  checks,
  claimNotes,
  code,
  editComparison,
  fmt,
  prompts,
  steps,
  type Step,
} from "@/lib/comparison";
const questions = [
  "Who or what is being compared?",
  "What period or scope applies?",
  "What is the unit of analysis?",
  "What measure and denominator are used?",
  "Are the groups comparable?",
  "What alternative explanations remain?",
];
export function CompareVisual({
  block: { title, layout },
}: {
  block: Extract<Block, { type: "compareVisual" }>;
}) {
  const [base, set] = useState(20),
    [rates, toggle] = useState(false);
  const relative = changes(base, base + 10).relative;
  return (
    <figure className="panel stack analysisChart compareFig">
      <figcaption>
        <span className="label">
          {layout === "checklist" ? "Plan the comparison" : "Worked example"}
        </span>
        <h3>{title}</h3>
      </figcaption>
      {layout === "checklist" ? (
        <>
          <div className="compareWheel">
            <div className="compareCentre">
              <Scale size={30} />A versus B
            </div>
            {questions.map((q, i) => (
              <div key={q}>
                <b>0{i + 1}</b>
                {q}
              </div>
            ))}
          </div>
          <div className="comparePath">
            Observed difference <ArrowRight size={16} /> Cautious interpretation{" "}
            <ArrowRight size={16} /> Proportionate next step
          </div>
        </>
      ) : layout === "baseline" ? (
        <>
          <label>
            Original count · {base}
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={base}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <div className="mapGrid" aria-live="polite">
            <div className="mapTile">
              {base} → {base + 10}
              <strong>+10 records</strong>
            </div>
            <div className="mapTile">
              Relative change
              <strong>
                {relative === null ? "Undefined" : fmt(relative) + "%"}
              </strong>
            </div>
          </div>
          <p>
            {base
              ? "The increase stays at 10 records. Change the starting count to see how the relative change depends on the baseline."
              : "Division by zero is undefined. Report the counts and the difference instead."}
          </p>
        </>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {["Show volume", "Show proportions"].map((x, i) => (
              <button
                key={x}
                aria-pressed={rates === !!i}
                onClick={() => toggle(!!i)}
              >
                {x}
              </button>
            ))}
          </div>
          {[100, 300].map((n, i) => (
            <div key={n} className="stack">
              <b>
                Group {i ? "B" : "A"} · {i ? 24 : 12} of {n} cases ·{" "}
                {i ? 8 : 12}%
              </b>
              <div
                className="comparisonTrack"
                aria-hidden="true"
                style={{ width: rates || i ? "100%" : "33.333%" }}
              >
                <div style={{ width: i ? "8%" : "12%" }} />
              </div>
            </div>
          ))}
          <p role="status">
            {rates
              ? "Each bar is now 100% of its group. A has the higher observed share."
              : "Bar length represents cases. The dark segment shows escalations. B recorded twice as many escalations."}
          </p>
          <b>
            Counts show volume. Rates show frequency relative to a defined base.
          </b>
        </>
      )}
    </figure>
  );
}
const help: Record<Step, string> = {
  definition:
    "Define both sides before calculating. If a measure has no numerator or denominator, state why it does not apply.",
  differences:
    "Use signed changes. Enter B minus A in the original units, or in percentage points for rates. Explain each change in words.",
  rates:
    "Compare synthetic groups with at most one event per opportunity. Each group uses the same event and base definitions.",
  campaign:
    "Choose the checks you would prioritise. Open each line of inquiry to consider what evidence could change the conclusion.",
  claims:
    "Use the before-and-after medians from 5.4. A proportionate recommendation can be supported without proving a cause.",
  comparison:
    "Use the same measure for both sides. Enter percentages as 5 and 8 for 5% and 8%. Check the calculated result before confirming.",
};
const confirmations = [
  "definition",
  "differences",
  "rates",
  "campaign review",
  "classifications",
  "comparison",
];
export function CompareLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "compareLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, review] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    prior = findingsData(data, c),
    d = comparisonData(data, c),
    final = id === "comparison";
  const get = (k: string) => d.get(id, k),
    def = (k: string) => d.get("definition", k);
  const change = (patch: Record<string, string>) =>
    update((r) => editComparison(r, c, id, patch));
  const groups = d.groups(id),
    fields = groups.flatMap((g) => g.items),
    issue = d.validate(id);
  const fill: Record<string, string> =
    id === "definition"
      ? {
          d0: prior.get("findings", "s3"),
          d4: prior.get("findings", "r0-0"),
          s1: prior.get("findings", "r0-2"),
          l1: prior.get("findings", "s4"),
        }
      : id === "rates"
        ? {
            e0: "Escalations",
            e1: "Cases",
            A0: "100",
            A1: "12",
            B0: "300",
            B1: "24",
          }
        : final
          ? {
              v4: [def("s2"), def("s3")].filter(Boolean).join(" / "),
              v5: [def("s1"), def("s4")].filter(Boolean).join(" · "),
              r4: def("l1"),
              n1: def("l4"),
            }
          : {};
  const blanks = Object.fromEntries(
    Object.entries(fill).filter(([k, v]) => v && !get(k).trim()),
  );
  function download() {
    const content = [
      prior.simulation ? "Simulation" : "Project",
      prior.source(),
      d.notes(final ? steps : [id]),
    ].join("\n\n");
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
      id={"work-" + id}
      className="panel stack workbook mapping analysisLab compareLab"
    >
      <span className="label">
        Required · {fields.filter((x) => get(x.key).trim()).length} of{" "}
        {fields.length} fields
      </span>
      <h3>{title}</h3>
      <p>{help[id]}</p>
      <p className="muted">
        Use safe examples only.
      </p>
      {(final || id === "definition") && (
        <div className="mapTile stack">
          <Link
            className="textLink"
            href="/learn/data-analysis/m4-6#work-findings"
          >
            Findings table · 4.6 →
          </Link>
          {prior.simulation && (
            <p>
              Continue with a fictional comparison. The original project is
              still in simulation mode.
            </p>
          )}
          <details>
            <summary>Review your findings</summary>
            <div className="whitespace-pre-wrap">
              {prior.notes(["findings"])}
            </div>
          </details>
          {final && (
            <>
              <Link
                className="textLink"
                href="/learn/data-analysis/m5-1#work-definition"
              >
                Comparison definition · 5.1 →
              </Link>
              <p>
                {def("d1")} vs {def("d2")} · {def("d4")}
              </p>
              <details>
                <summary>Review the comparison work</summary>
                <div className="whitespace-pre-wrap">
                  {d.notes(steps.slice(0, 5))}
                </div>
              </details>
            </>
          )}
        </div>
      )}

      {Object.keys(blanks).length > 0 && (
        <button className="textLink" onClick={() => change(blanks)}>
          {id === "rates"
            ? "Use example in blank fields"
            : "Use earlier answers in blank fields"}
        </button>
      )}
      {id === "rates" && (
        <label className="mapVerify">
          <input
            type="checkbox"
            checked={get("third") === "yes"}
            onChange={(e) => change({ third: e.target.checked ? "yes" : "" })}
          />
          Include group C
        </label>
      )}
      {id === "campaign" &&
        prompts.campaign.map((q, i) => (
          <div key={q} className="mapTile stack">
            <label className="mapVerify">
              <input
                type="checkbox"
                checked={get("check" + i) === "yes"}
                onChange={(e) =>
                  change({ ["check" + i]: e.target.checked ? "yes" : "" })
                }
              />
              {q}
            </label>
            {get("check" + i) && <p>{checks[i]}</p>}
          </div>
        ))}
      {groups.map(({ title, items }, i) => (
        <div key={title} className="stack">
          <h4>{title}</h4>
          <div className="mapGrid">
            {items.map(({ key: k, label, options }, j) => (
              <label
                key={k}
                className={
                  (items.length % 2 && j === items.length - 1) ||
                  id === "campaign"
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
                    maxLength={1800}
                    value={get(k)}
                    onChange={(e) => change({ [k]: e.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
          {id === "claims" && i < 5 && get(items[0].key) && (
            <p role="status" className="mapTile">
              {d.feedback(id, i) ? "Reconsider the evidence. " : "Correct. "}
              {claimNotes[i]}
            </p>
          )}
          {id === "differences" &&
            items.slice(0, 3).every((x) => get(x.key)) && (
              <p className="mapTile" role="status">
                {d.feedback(id, i) ||
                  "The calculation and units agree. Check the wording against your result."}
              </p>
            )}
          {id === "rates" && i === groups.length - 2 && (
            <div aria-live="polite" className="stack">
              {d.rates().map(({ name, rate, base, events }) => (
                <div key={name} className="mapTile">
                  <b>
                    {name} ·{" "}
                    {rate === null
                      ? "Enter a valid count and base"
                      : events + " / " + base + " = " + fmt(rate) + "%"}
                  </b>
                  {rate !== null && (
                    <div className="comparisonTrack mt-2">
                      <div style={{ width: rate + "%" }} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      {final && d.result() && (
        <div className="mapTile stack">
          <b>Comparison finding</b>
          <p className="whitespace-pre-wrap">{d.result()}</p>
        </div>
      )}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {final
          ? "I checked the comparison basis and separated observed results from explanations and recommendations."
          : "I reviewed my answers against the evidence."}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : show
            ? issue ||
              (!get("review")
                ? "Review your work and tick the confirmation."
                : "Ready to confirm.")
            : "Written responses use self-review."}
      </p>
      <div className="flex flex-wrap gap-4">
        <button
          className="btn small"
          disabled={d.passed(id)}
          onClick={() => {
            review(true);
            if (!issue && get("review") === "yes")
              update((r) => ({
                ...r,
                passed: [...new Set([...r.passed, code(c, id)])],
              }));
          }}
        >
          Confirm {confirmations[steps.indexOf(id)]}
        </button>
        <button className="textLink" onClick={download}>
          <Download size={16} />
          {final ? "Export comparison pack" : "Export notes"}
        </button>
      </div>
    </section>
  );
}
