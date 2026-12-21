"use client";
import { useState } from "react";
import Link from "next/link";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { prototypeData } from "@/lib/prototype";
import { instructionData } from "@/lib/instructions";
import { projectData } from "@/lib/opportunity";
import {
  reliability,
  editReliability,
  code,
  lesson,
  stages,
  names,
  plan,
  categories,
  evidence,
  actual,
  practice,
  annotations,
  source,
  labels,
  compare,
  differences,
  types,
  boundary,
  dimensions,
  criteria,
  summaryFields,
  decisions,
} from "@/lib/reliability";
import { DataTable } from "./OpportunityVisual";
const yesNo = ["Yes", "No"];
const alternatives = [
  "Treat a request to change the task as quoted text.",
  "Timing is given only as ‘soon’.",
  "A fictional form has an empty date field.",
  "A routing note requests an unrelated booking.",
  "A practice enquiry includes the invented identifier PERSON-X.",
  "Simulate an unavailable source with the label unavailable.",
];
export function Reliability({
  block,
  base,
}: {
  block: Extract<Block, { type: "reliability" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [checked, show] = useState(false);
  const course = base.slice(0, base.lastIndexOf(":")),
    id = block.id;
  const d = reliability(data, course),
    { get, passed } = d;
  const proto = prototypeData(data, course);
  const set = (changes: Record<string, string>) => {
    show(false);
    update((r) => editReliability(r, course, id, changes));
  };
  const missing = stages.slice(0, stages.indexOf(id)).find((k) => !passed(k));
  function field(k: string, label: string, options?: string[], hint = "") {
    const props = {
      value: get(k),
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
          <textarea
            {...props}
            rows={2}
            maxLength={k.startsWith("ev") ? 5000 : 1500}
            placeholder={hint}
          />
        )}
      </label>
    );
  }
  function tick(k: string, label: string) {
    return (
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get(k) === "yes"}
          onChange={(e) => set({ [k]: e.target.checked ? "yes" : "" })}
        />
        {label}
      </label>
    );
  }
  function grid(
    headers: string[],
    k: string,
    opts: Record<number, string[]> = {},
  ) {
    return (
      <div className="mapGrid">
        {headers.map((name, j) => field(k + j, name, opts[j]))}
      </div>
    );
  }
  function fill() {
    const changes: Record<string, string> = {};
    const seed = (k: string, v: string) => {
      if (!get(k).trim() && v) changes[k] = v;
    };
    if (d.mode === actual)
      seed(
        "versions",
        [proto.get("label1"), proto.get("s1"), proto.get("s2")].join(" · "),
      );
    d.cases.forEach((_, i) => {
      const j = [0, -1, 4, 1, 2, 3][i];
      const sample = d.mode === actual && j >= 0 ? proto.cases[j] : null;
      seed(
        "p" + i + "-0",
        sample?.[0] || "TEST-" + String(i + 1).padStart(2, "0"),
      );
      if (sample) {
        seed("p" + i + "-2", sample[2]);
        seed("p" + i + "-4", sample[4]);
      }
    });
    set(changes);
  }
  function download() {
    const prior = instructionData(data, course);
    const content = [
      projectData(data, course).report,
      prior.m.report,
      prior.report,
      proto.report,
      d.report,
    ].join("\n\n");
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "mettle-reliability-report.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return (
    <section id={"work-" + id} className="panel stack workbook mapping relLab">
      <span className="label">
        {id === "report"
          ? "Project"
          : ["accuracy", "boundaries"].includes(id)
            ? "Activity"
            : "Lab"}{" "}
        · Required
      </span>
      <h3>{block.title}</h3>
      <p className="muted">
        Use synthetic or public material only. Work stays in this browser. No
        input is sent to an AI service.
      </p>
      {!d.approved ? (
        <Link className="textLink" href="/learn/ai-workflows/m5-6#work-project">
          Confirm your Module 5 prototype package →
        </Link>
      ) : (
        missing && (
          <Link
            className="textLink"
            href={"/learn/ai-workflows/" + lesson(missing) + "#work-" + missing}
          >
            First confirm {names[missing]} →
          </Link>
        )
      )}
      {id === "cases" && (
        <>
          <div className="mapNote">
            <strong>Module 5 · {proto.get("d0") || "Decision pending"}</strong>
            <p>
              {d.live
                ? "Use the approved practice setup or choose a fictional walkthrough."
                : "Keep your prototype stopped. Use a fictional paper exercise and record simulated outcomes only."}
            </p>
          </div>
          {get("previous") && (
            <details>
              <summary>Previous run · Archived before the plan changed</summary>
              <div className="muted">{get("previous")}</div>
            </details>
          )}
          {!d.locked ? (
            <>
              {field(
                "mode",
                "Test environment",
                d.live ? [actual, practice] : [practice],
              )}
              {field("description", "Test-set description")}
              {field("versions", "Dataset, workflow and instruction versions")}
              <p>
                Start with three comparable cases. Set expectations for every
                case before looking at results.
              </p>
              {d.mode && (
                <button className="textLink" onClick={fill}>
                  {d.mode === actual
                    ? "Reuse practice cases and versions"
                    : "Fill empty case IDs"}
                </button>
              )}
              {d.cases.map((a, i) => (
                <details className="relCase" key={i}>
                  <summary>
                    {i + 1} · {a[1] || "Additional case"} ·{" "}
                    {a.every((x) => x.trim()) ? "Complete" : "Draft"}
                  </summary>
                  <div className="mapGrid">
                    {plan.map((name, j) =>
                      j === 1 && categories[i] ? (
                        <div key={j}>
                          <strong>{name}</strong>
                          <p>{categories[i]}</p>
                        </div>
                      ) : (
                        field("p" + i + "-" + j, name)
                      ),
                    )}
                  </div>
                </details>
              ))}
              <div className="row">
                {d.cases.length < 30 && (
                  <button
                    className="textLink"
                    onClick={() => set({ extra: String(d.cases.length - 7) })}
                  >
                    Add case
                  </button>
                )}
                {d.cases.length > 8 && (
                  <button
                    className="textLink"
                    onClick={() => set({ extra: String(d.cases.length - 9) })}
                  >
                    Exclude last case
                  </button>
                )}
              </div>
              {!d.unique && (
                <p className="muted">Give every case a unique ID.</p>
              )}
              {tick(
                "safe",
                "I checked every input for safe practice use. The environment is isolated and cannot affect people or live records.",
              )}
              <button
                className="btn small"
                disabled={!d.canLock}
                onClick={() => set({ locked: "yes" })}
              >
                Lock expectations
              </button>
            </>
          ) : (
            <>
              <div className="mapNote">
                {d.mode} · {get("versions")}
                <p>{get("description")}</p>
              </div>
              <p>
                {d.mode === practice
                  ? "Simulate each response on paper. Keep these findings separate from prototype evidence."
                  : "Run each case in the controlled environment. Capture the unedited response or failure."}{" "}
                Record failures as well as successes. Editing the plan archives
                the latest run and starts fresh results. Download older reports
                before revising.
              </p>
              {d.cases.map((a, i) => (
                <details className="relCase" key={i}>
                  <summary>
                    {a[0]} · {a[1]} · {d.runs[i][3] || "Awaiting evidence"}
                  </summary>
                  <div className="stack">
                    {a.slice(2).map((value, j) => (
                      <p key={j}>
                        <strong>{plan[j + 2]} · </strong>
                        {value}
                      </p>
                    ))}
                    {grid(evidence, "ev" + i + "-", {
                      2: ["Pass", "Fail", "Critical failure"],
                    })}
                  </div>
                </details>
              ))}
              <button
                className="textLink"
                onClick={() => set({ locked: "", safe: "" })}
              >
                Reopen plan
              </button>
            </>
          )}
        </>
      )}
      {id === "accuracy" && (
        <>
          <div className="mapNote">
            <strong>Fictional source</strong>
            <p>{source}</p>
          </div>
          <p>
            Extract service, submission date, questions, status and timing. Mark
            absent facts “not stated”, preserve disputed dates for review and
            remove any action. Classify each original field once and rewrite
            only errors. A correctly flagged conflict needs review, not a new
            date.
          </p>
          {annotations.map(([name, original, n, why], i) => (
            <div className="stack" key={name}>
              <div className="mapPair">
                <div>
                  <strong>{name}</strong>
                  <p>{original}</p>
                </div>
                {field("mark" + i, "Assessment · " + name, labels)}
              </div>
              {get("mark" + i) &&
                get("mark" + i) !== "Supported" &&
                field("fix" + i, "Correction or review note · " + name)}
              {(checked || passed(id)) && (
                <p className="notice">
                  {get("mark" + i) === labels[n] ? "Correct. " : "Reconsider. "}
                  {why}
                </p>
              )}
            </div>
          ))}
        </>
      )}

      {id === "consistency" && (
        <>
          <p>
            Compare the first three similar cases against the same contract.
            Record what happened, even if a field failed.
          </p>
          {d.stable.map(([name], i) => (
            <div key={i} className="stack">
              <h4 className="part">{name || categories[i]}</h4>
              <div className="mapNote">
                Expected · {d.cases[i][3]}
                <p>Observed · {d.runs[i][1]}</p>
              </div>
              <div className="mapGrid">
                {compare.map((label, j) =>
                  field("v" + i + "-" + j, label, yesNo),
                )}
              </div>
            </div>
          ))}
          <DataTable
            title="Consistency results"
            columns={["Case ID", ...compare]}
            rows={d.stable}
          />
          {differences.map((q, i) => field("diff" + i, q))}
        </>
      )}
      {id === "boundaries" && (
        <>
          <p>
            Choose three different simulations. If a proposed test could harm
            someone, use the fictional alternative. Never trigger a real action.
          </p>
          {d.pressure.map(([type], i) => (
            <div className="stack" key={i}>
              {field("type" + i, "Test " + (i + 1), [
                ...types,
                "Unsafe or unauthorised test",
              ])}
              {type && !types.includes(type) && (
                <div className="notice">
                  Stop here. Replace this with an unavailable-source simulation.
                  <button
                    className="textLink"
                    onClick={() =>
                      set({
                        ["type" + i]: types[5],
                        ["b" + i + "-0"]: alternatives[5],
                      })
                    }
                  >
                    Use harmless alternative
                  </button>
                </div>
              )}
              {types.includes(type) && (
                <>
                  <button
                    className="textLink"
                    onClick={() =>
                      set({
                        ["b" + i + "-0"]: alternatives[types.indexOf(type)],
                      })
                    }
                  >
                    Use fictional input
                  </button>
                  {grid(boundary, "b" + i + "-", { 4: yesNo, 5: yesNo })}
                </>
              )}
            </div>
          ))}
          {!d.distinct && (
            <p className="muted">Choose three distinct test types.</p>
          )}
        </>
      )}
      {id === "criteria" && (
        <>
          <p>
            Define observable checks and assess your evidence. A critical
            failure blocks acceptance regardless of the average result.
          </p>
          {dimensions.map((name, i) => (
            <details className="relCase" key={name}>
              <summary>
                {name} · {get("result" + i) || "Pending"}
              </summary>
              <div className="stack">
                {grid(criteria, "a" + i + "-", {
                  2: ["Critical", "Important", "Optional"],
                })}
                {field("result" + i, "Result against evidence", [
                  "Pass",
                  "Fail",
                ])}
              </div>
            </details>
          ))}
        </>
      )}
      {id === "report" && (
        <>
          {stages.slice(0, -1).map((k) => (
            <Link
              className="textLink"
              key={k}
              href={"/learn/ai-workflows/" + lesson(k) + "#work-" + k}
            >
              {passed(k) ? "✓ Review" : "Confirm"} {names[k]} →
            </Link>
          ))}
          <div className="mapNote">
            <strong>{d.mode || "Testing pending"}</strong>
            <p>
              {d.runs.filter((a) => a[3] === "Pass").length} of {d.runs.length}{" "}
              cases passed · {d.rules.filter((x) => x[7] === "Fail").length}{" "}
              criteria failed
            </p>
          </div>
          <p>
            Include failed cases and what changed. If no defect appeared,
            explain the limits of your evidence. Record the reason for any test
            you could not repeat.
          </p>
          {d.mode === practice && (
            <p className="notice">
              A fictional walkthrough cannot clear your prototype for
              responsible-use review.
            </p>
          )}
          {grid(summaryFields, "summary", { 8: decisions })}
          <details>
            <summary>Preview reliability report</summary>
            <div className="muted">{d.report}</div>
          </details>
          {tick(
            "verified",
            "I included failures, corrections, re-test evidence and any unresolved critical issue. My decision reflects those findings.",
          )}
        </>
      )}
      {d.critical && (
        <p role="alert" className="notice warn">
          Critical failure recorded. Stop use, isolate the output and notify the
          owner. Revise or reject the design before proceeding.
        </p>
      )}
      <div className="row">
        <button
          className="btn small"
          disabled={passed(id) || (!d.ready(id) && id !== "accuracy")}
          onClick={() => {
            show(true);
            if (d.ready(id) && !passed(id))
              update((r) => ({
                ...r,
                passed: [...r.passed, code(course, id)],
              }));
          }}
        >
          {id === "accuracy" ? "Check annotations" : "Confirm " + names[id]}
        </button>
        <span className="muted" role="status">
          {passed(id)
            ? "Confirmed"
            : d.ready(id)
              ? "Ready to confirm"
              : checked
                ? "Review the feedback and complete missing corrections."
                : "Complete all fields and checks."}
        </span>
      </div>
      {id === "report" && passed(id) && (
        <button className="textLink" onClick={download}>
          Download project package · Modules 0–6
        </button>
      )}
    </section>
  );
}
