"use client";
import Link from "next/link";
import { useState } from "react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { projectData } from "@/lib/opportunity";
import { instructionData } from "@/lib/instructions";
import { prototypeData } from "@/lib/prototype";
import {
  classes,
  samples,
  accounts,
  access,
  sources,
  choices,
  guidance,
  roles,
  values,
  statuses,
  findings,
  operation,
  editOperation,
  names,
  stages,
  lesson,
  code,
} from "@/lib/operation";
import { DataTable } from "./OpportunityVisual";
const yesNo = ["Yes", "No"];
export function Operation({
  block,
  base,
}: {
  block: Extract<Block, { type: "operation" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [attempt, show] = useState(false);
  const course = base.slice(0, base.lastIndexOf(":")),
    id = block.id;
  const d = operation(data, course),
    { get, passed } = d;
  const set = (changes: Record<string, string>) => {
    show(false);
    update((r) => editOperation(r, course, id, changes));
  };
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
          <textarea {...props} rows={2} maxLength={1800} placeholder={hint} />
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
  function grid(headers: string[], key: string) {
    return (
      <div className="mapGrid">
        {headers.map((label, i) => field(key + i, label))}
      </div>
    );
  }
  function reuse() {
    const values = [
      data.entries?.[course + ":mapping:c2"],
      undefined,
      data.entries?.[course + ":mapping:r4"],
      data.entries?.[course + ":mapping:r8"],
    ];
    const changes: Record<string, string> = {};
    values.forEach((v, i) => {
      if (v && !get("role" + i)) changes["role" + i] = v;
    });
    set(changes);
  }
  function download() {
    const prior = instructionData(data, course);
    const content = [
      projectData(data, course).report,
      prior.m.report,
      prior.report,
      prototypeData(data, course).report,
      d.rel.report,
      d.report,
    ].join("\n\n");
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "mettle-operating-plan.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  const exercise = id === "minimise" || id === "rights";
  const showFeedback = attempt || passed(id);
  return (
    <section
      className="panel stack workbook mapping relLab opLab"
      id={"work-" + id}
    >
      <span className="label">
        {id === "plan"
          ? "Project"
          : id === "access" || id === "fairness"
            ? "Lab"
            : "Activity"}{" "}
        · Required
      </span>
      <h3>{block.title}</h3>
      <p className="muted">
        Use invented examples and role names only. Keep real records, personal
        details and credentials out of this browser workbook.
      </p>
      {id === "minimise" && (
        <>
          <p>
            Route a fictional request using the published service name and the
            approved practice ID. Classify the original values by their primary
            handling requirement. Decide whether each original value is needed
            and allowed in this prototype.
          </p>
          {samples.map(([label, value, why], i) => (
            <div className="stack" key={label}>
              <h4 className="part">
                <span>0{i + 1}</span>
                {label}
              </h4>
              <p>{value}</p>
              <div className="mapGrid">
                {field("m" + i + "-0", "Working classification", classes)}
                {field("m" + i + "-1", "Needed for routing?", yesNo)}
                {field("m" + i + "-2", "Original allowed in practice?", yesNo)}
                {field("m" + i + "-3", "Treatment", [
                  "Keep",
                  "Remove",
                  "Replace",
                ])}
              </div>
              {field("m" + i + "-4", "What could happen if this were exposed?")}
              {showFeedback && (
                <p className="notice">
                  {d.correct[i] ? "Correct. " : "Reconsider. "}
                  {why}
                </p>
              )}
            </div>
          ))}
          <div className="mapNote">
            <b>Practice input preview</b>
            {d.entries.map(
              ([label, value, , , , action]) =>
                action &&
                action !== "Remove" && (
                  <p key={label}>
                    {label} · {action === "Keep" ? value : "[REMOVED]"}
                  </p>
                ),
            )}
          </div>
        </>
      )}
      {id === "access" && (
        <>
          <p>
            Use a separate row for each account or connected service. Record
            permissions to remove and when the remaining access will be
            reviewed.
          </p>
          {d.services.map((_, i) => (
            <div key={i} className="stack">
              <h4 className="part">Account or service {i + 1}</h4>
              {grid(accounts, "account" + i + "-")}
            </div>
          ))}
          <div className="row">
            {d.services.length < 20 && (
              <button
                className="textLink"
                onClick={() => set({ extra: String(d.services.length) })}
              >
                Add service
              </button>
            )}
            {d.services.length > 1 && (
              <button
                className="textLink"
                onClick={() => set({ extra: String(d.services.length - 2) })}
              >
                Exclude last service
              </button>
            )}
          </div>
          <DataTable
            title="Access register"
            columns={accounts}
            rows={d.services}
          />
          <h4 className="part">Access lifecycle</h4>
          {access.map((label, i) => field("access" + i, "Document " + label))}
        </>
      )}
      {id === "rights" && (
        <>
          <p>
            Choose a cautious next step for each fictional source. Document your
            reasoning and the conditions or permission you would check. More
            than one response may fit.
          </p>
          {sources.map((s, i) => (
            <div className="stack" key={s}>
              <p className="mapNote">
                {i + 1}. {s}
              </p>
              {field("choice" + i, "Handling decision", choices)}
              {field("reason" + i, "Reason and conditions")}
              {showFeedback && (
                <p className="notice">
                  {i > 0 && get("choice" + i) === choices[0]
                    ? "Reconsider this use. "
                    : ""}
                  {guidance[i]}
                </p>
              )}
            </div>
          ))}
        </>
      )}
      {id === "fairness" && (
        <>
          <p>
            Identify at least one affected person or group, even if you consider
            the risk low. Verify each role against your current workflow.
          </p>
          <button className="textLink" onClick={reuse}>
            Reuse earlier roles in empty fields
          </button>
          {grid(roles, "role")}
          {field(
            "unequal",
            "Describe one potential unfair or unequal outcome and who could experience it.",
          )}
        </>
      )}

      {(id === "values" || id === "plan") && (
        <>
          <div className="mapNote">
            <strong>
              Module 6 · {d.approved ? d.rel.get("summary8") : "Report pending"}
            </strong>
            <p>{d.rel.get("summary7")}</p>
          </div>
          {!d.approved && (
            <Link
              className="textLink"
              href="/learn/ai-workflows/m6-6#work-report"
            >
              Confirm the reliability report →
            </Link>
          )}
          {stages.slice(0, id === "plan" ? 5 : 4).map((k) => (
            <Link
              className="textLink"
              key={k}
              href={"/learn/ai-workflows/" + lesson(k) + "#work-" + k}
            >
              {passed(k) ? "✓ Review" : "Confirm"} {names[k]} →
            </Link>
          ))}
        </>
      )}
      {id === "values" && (
        <>
          <p>
            Redesign, escalation and rejection are valid outcomes. Proceed only
            if the evidence supports measured operation.
          </p>
          {values.map((label, i) =>
            field(
              "v" + i,
              label,
              i < 4 ? [...yesNo, "Unclear"] : i === 6 ? statuses : undefined,
            ),
          )}
          {d.status === "Proceed" &&
            field(
              "controls",
              "Explain the controls, evidence and human approval supporting this decision.",
            )}
          {!!d.blocks.length && (
            <div role="status" className="notice warn">
              <b>Proceed is unavailable</b>
              {d.blocks.map((reason) => (
                <p key={reason}>{reason}</p>
              ))}
            </div>
          )}
        </>
      )}
      {id === "plan" && (
        <>
          <p>
            Apply the reviews to your own design. Record unanswered questions
            and name the role responsible for resolving them.
          </p>
          {grid(findings, "plan")}
          <details>
            <summary>Preview Module 7 operating plan</summary>
            <div className="muted">{d.report}</div>
          </details>
          {d.status === "Proceed" &&
            tick(
              "resolved",
              "All required approvals and specialist reviews have been completed. No unresolved issue blocks operation.",
            )}
          {tick(
            "verified",
            "I reviewed the information, permissions, affected people, fairness risks and stop authority. My decision reflects any outstanding issues.",
          )}
        </>
      )}
      <div className="row">
        <button
          className="btn small"
          disabled={passed(id) || (!exercise && !d.ready(id))}
          onClick={() => {
            show(true);
            if (d.ready(id) && !passed(id))
              update((r) => ({
                ...r,
                passed: [...r.passed, code(course, id)],
              }));
          }}
        >
          {id === "rights"
            ? "Check source decisions"
            : id === "minimise"
              ? "Check classifications"
              : "Confirm " + names[id]}
        </button>
        <span role="status" className="muted">
          {passed(id)
            ? "Confirmed"
            : d.ready(id)
              ? "Ready to confirm"
              : attempt
                ? "Review the feedback and complete each field."
                : "Complete all fields and checks."}
        </span>
      </div>
      {id === "plan" && passed(id) && (
        <>
          <p className="notice">
            {d.status} · This course decision does not authorise deployment.
          </p>
          <button className="textLink" onClick={download}>
            Download project package · Modules 0–7
          </button>
        </>
      )}
    </section>
  );
}
