"use client";
import Link from "next/link";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { projectData } from "@/lib/opportunity";
import { instructionData } from "@/lib/instructions";
import { prototypeData } from "@/lib/prototype";
import {
  baseline,
  headers,
  metrics,
  effort,
  questions,
  training,
  onboarding,
  memo,
  origins,
  decisions,
  names,
  stages,
  lesson,
  code,
  editValue,
  valueData,
} from "@/lib/value";
import { DataTable } from "./OpportunityVisual";
function save(name: string, content: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "mettle-" + name + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function ValueLab({
  block,
  base,
}: {
  block: Extract<Block, { type: "valueLab" }>;
  base: string;
}) {
  const { data, update } = useProgress();
  const course = base.slice(0, base.lastIndexOf(":")),
    id = block.id;
  const d = valueData(data, course),
    { get, passed } = d;
  const set = (changes: Record<string, string>) =>
    update((r) => editValue(r, course, id, changes));
  function field(k: string, label: string, options?: string[], value = get(k)) {
    const props = {
      value,
      onChange: (
        e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>,
      ) => set({ [k]: e.target.value }),
    };
    return (
      <label key={k}>
        {label}
        {options ? (
          <select {...props}>
            <option value="">Choose…</option>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : (
          <textarea {...props} rows={2} maxLength={1800} />
        )}
      </label>
    );
  }
  function number(
    k: string,
    label: string,
    whole = false,
    min = 0,
    max = 999999999,
  ) {
    return (
      <label key={k}>
        {label}
        <input
          type="number"
          inputMode={whole ? "numeric" : "decimal"}
          min={min}
          max={max}
          step={whole ? 1 : 0.001}
          value={get(k)}
          onChange={(e) => set({ [k]: e.target.value })}
        />
      </label>
    );
  }
  function origin(k: string) {
    return (
      <>
        {field(k, "Evidence type", origins)}
        {get(k) === "Estimated" &&
          field(k + "why", "How was this estimate produced?")}
      </>
    );
  }
  function reuse() {
    const changes: Record<string, string> = {};
    const seed = (k: string, v: string) => {
      if (!get(k).trim() && v) changes[k] = v;
    };
    if (id === "measures" && d.plan[0][0] === metrics[0][0] && d.avg)
      seed(
        "metric0-3",
        d.avg +
          " min/case · calculated from " +
          get("source4").toLowerCase() +
          " time and " +
          get("source3").toLowerCase() +
          " count",
      );
    if (id === "training") {
      seed("t2", d.op.get("role0"));
      seed("t3", d.op.get("role2"));
      seed("t4", d.op.get("role3"));
      seed("t7", prototypeData(data, course).get("d4"));
    }
    set(changes);
  }
  function download() {
    const prior = instructionData(data, course);
    save(
      "adoption-package",
      [
        projectData(data, course).report,
        prior.m.report,
        prior.report,
        prototypeData(data, course).report,
        d.op.rel.report,
        d.op.report,
        d.report,
      ].join("\n\n"),
    );
  }
  const pending = stages.slice(0, stages.indexOf(id)).find((k) => !passed(k));
  return (
    <section
      className="panel stack workbook mapping relLab opLab valueLab"
      id={"work-" + id}
    >
      <span className="label">
        {id === "memo" ? "Project" : id === "baseline" ? "Activity" : "Lab"} ·
        Required
      </span>
      <h3>{block.title}</h3>
      <p className="muted">
        Use practice records and role names only. Drafts stay in this browser.
      </p>
      {!d.op.passed("plan") ? (
        <Link className="textLink" href="/learn/ai-workflows/m7-6#work-plan">
          Confirm your Module 7 plan →
        </Link>
      ) : (
        <div className="mapNote">
          Module 7 · {d.op.status}
          {d.op.status !== "Proceed" && (
            <p>
              Keep the workflow on hold. Use fictional comparisons or estimates
              for this exercise.
            </p>
          )}
        </div>
      )}
      {pending && (
        <Link
          className="textLink"
          href={"/learn/ai-workflows/" + lesson(pending) + "#work-" + pending}
        >
          First confirm {names[pending]} →
        </Link>
      )}
      {id === "baseline" && (
        <>
          <p>
            Use completed cases only. Enter total active minutes for the entire
            observation period and whole numbers for counts. Explain each
            estimate.
          </p>
          {baseline.map((label, i) =>
            i === 5 ? (
              <div key={i} className="valueResult" role="status">
                <strong>Calculated average · {d.avg || "—"} min/case</strong>
                <p>Total active minutes ÷ completed cases</p>
              </div>
            ) : (
              <div key={i} className="mapPair">
                {[3, 4, 6, 7].includes(i)
                  ? number(
                      "b" + i,
                      i === 4 ? label + " (minutes)" : label,
                      i !== 4,
                      i === 3 ? 1 : 0,
                    )
                  : field("b" + i, label)}
                {origin("source" + i)}
              </div>
            ),
          )}
        </>
      )}
      {id === "measures" && (
        <>
          <p>
            Adapt the first five rows to your workflow. Keep a mix of time,
            quality and other measures. Label estimated baselines and explain
            them in the data source. Keep the safety gate.
          </p>
          <button className="textLink" onClick={reuse}>
            Use baseline average for active time
          </button>
          {d.plan.map((row, i) => (
            <details className="relCase" key={i}>
              <summary>
                {i + 1} · {row[0]} ·{" "}
                {row.every((x) => x.trim()) ? "Complete" : "Draft"}
              </summary>
              <div className="mapGrid">
                {headers.map((name, j) =>
                  i === 5 && [0, 1, 2, 4].includes(j) ? (
                    <div key={name}>
                      <strong>{name}</strong>
                      <p>{row[j]}</p>
                    </div>
                  ) : (
                    field("metric" + i + "-" + j, name, undefined, row[j])
                  ),
                )}
              </div>
            </details>
          ))}
          <DataTable title="Measurement plan" columns={headers} rows={d.plan} />
        </>
      )}
      {id === "effort" && (
        <>
          <p>
            Enter total active minutes across the same set of completed cases in
            both columns. Use zero for a step with no effort. Enter counts for
            the final two rows.
          </p>
          {number("n", "Comparable completed cases per process", true, 1)}
          {origin("trial")}
          {effort.map((label, i) =>
            i === 6 ? (
              <div className="valueResult" key={i}>
                <strong>Total active effort · minutes</strong>
                <p>
                  Manual · {d.totals[i][1] || "—"} / Assisted ·{" "}
                  {d.totals[i][2] || "—"}
                </p>
              </div>
            ) : (
              <div key={i} className="valuePair">
                <strong>{label}</strong>
                {number(
                  "manual" + i,
                  "Manual",
                  i > 6,
                  0,
                  i === 7 ? d.n || undefined : undefined,
                )}
                {number(
                  "assisted" + i,
                  "AI-assisted",
                  i > 6,
                  0,
                  i === 7 ? d.n || undefined : undefined,
                )}
              </div>
            ),
          )}
          <div role="status" className="valueResult">
            <strong>
              Calculated comparison · {get("trial") || "Choose evidence type"}
            </strong>
            {d.comparable ? (
              d.results.map((x) => <p key={x}>{x}</p>)
            ) : (
              <p>
                Enter non-negative values for each process. Quality counts
                cannot exceed completed cases.
              </p>
            )}
          </div>
          <p>
            Positive differences mean less effort with assistance. Negative
            differences mean more effort. Fixed setup and maintenance are
            separate.
          </p>
          {field("gate", "Did all required quality and safety gates pass?", [
            "Pass",
            "Fail",
            "Unknown",
          ])}
          {d.critical && (
            <p role="alert" className="notice warn">
              Stop and review the failed control or quality gate before
              adoption.
            </p>
          )}
          {questions.map((label, i) => field("q" + i, label))}
        </>
      )}
      {id === "training" && (
        <>
          <p>
            Document a proposed operating plan. If training or adoption is on
            hold, explain the conditions for restarting.
          </p>
          <button className="textLink" onClick={reuse}>
            Reuse earlier roles and fallback
          </button>
          <div className="mapGrid">
            {training.map((name, i) => field("t" + i, name))}
          </div>
          <h4 className="part">Five-minute onboarding</h4>
          <p>
            Write each part as you would explain it to a new user. Allow about
            one minute per topic.
          </p>
          {onboarding.map((label, i) => field("guide" + i, label))}
        </>
      )}

      {id === "memo" && (
        <>
          {stages.slice(0, 4).map((k) => (
            <Link
              className="textLink"
              key={k}
              href={"/learn/ai-workflows/" + lesson(k) + "#work-" + k}
            >
              {passed(k) ? "✓ Review" : "Confirm"} {names[k]} →
            </Link>
          ))}
          <p>
            Use the linked results below. Separate what you observed from
            calculations, estimates and judgement. Add missing evidence or
            limits explicitly.
          </p>
          <div className="mapNote">
            <strong>
              Trial · {get("n") || "—"} cases per process · {get("trial")}
            </strong>
            <p>Quality and safety · {get("gate") || "Pending"}</p>
            <p>
              Cases within quality gate · Manual {get("manual7")} / Assisted{" "}
              {get("assisted7")}
            </p>
            <p>
              Critical failures · Manual {get("manual8")} / Assisted{" "}
              {get("assisted8")}
            </p>
          </div>
          {d.blocked && (
            <p className="notice warn">
              Adoption requires a Proceed decision in Module 7, observed trial
              results, passing quality and safety gates and no critical
              failures. You can complete the memo with any other supported
              decision.
            </p>
          )}
          {memo.map((label, i) =>
            [0, 1, 4, 8, 13].includes(i) ? (
              <div className="mapNote" key={i}>
                <strong>{label}</strong>
                <p>{d.answers[i]}</p>
              </div>
            ) : i === 11 ? (
              field("decision", "Decision", decisions)
            ) : (
              field("memo" + i, label)
            ),
          )}
          {field(
            "estimates",
            "Estimates, assumptions and how they were derived",
          )}
          {field(
            "why",
            "Judgement · Why does the evidence support this decision?",
          )}
          <details>
            <summary>Preview adoption memo</summary>
            <div>{d.brief}</div>
          </details>
          <label className="mapVerify">
            <input
              type="checkbox"
              checked={get("verified") === "yes"}
              onChange={(e) => set({ verified: e.target.checked ? "yes" : "" })}
            />
            I have separated observed results, calculations, estimates and
            judgement and checked my decision against the evidence and stop
            conditions.
          </label>
        </>
      )}
      <div className="row">
        <button
          className="btn small"
          disabled={passed(id) || !d.ready(id)}
          onClick={() =>
            update((r) => ({ ...r, passed: [...r.passed, code(course, id)] }))
          }
        >
          Confirm {names[id]}
        </button>
        <span role="status" className="muted">
          {passed(id)
            ? "Confirmed"
            : d.ready(id)
              ? "Ready to confirm"
              : "Complete the remaining fields and checks."}
        </span>
      </div>
      {id === "memo" && passed(id) && (
        <>
          <button
            className="textLink"
            onClick={() => save("decision-memo", d.brief)}
          >
            Download decision memo
          </button>
          <button className="btn small" onClick={download}>
            Download project package · Modules 0–8
          </button>
        </>
      )}
    </section>
  );
}
