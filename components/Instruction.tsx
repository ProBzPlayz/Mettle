"use client";
import { useState } from "react";
import Link from "next/link";
import type { Block } from "@/lib/schema";
import { projectData } from "@/lib/opportunity";
import {
  format,
  rules,
  cases,
  questions,
  scenario,
  stages,
  code,
  editInstruction,
  instructionData,
} from "@/lib/instructions";
import { useProgress } from "./Progress";
const names = {
  context: "context",
  format: "output format",
  examples: "example set",
  rules: "instruction",
  package: "instruction package",
};
export function Instruction({
  block,
  base,
}: {
  block: Extract<Block, { type: "instruction" }>;
  base: string;
}) {
  const { data, update } = useProgress();
  const course = base.slice(0, base.lastIndexOf(":")),
    id = block.id;
  const { m, get, passed, fields, linked, matches, checks, ready, report } =
    instructionData(data, course);
  const [attempt, show] = useState(false);
  const set = (values: Record<string, string>) => {
    show(false);
    update((r) => editInstruction(r, course, id, values));
  };
  function field(key: string, label: string, options?: string[], hint = "") {
    const props = {
      value: get(key),
      onChange: (
        e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>,
      ) => set({ [key]: e.target.value }),
    };
    return (
      <label key={key}>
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
            rows={key === "r3" ? 4 : 2}
            maxLength={key === "f1" ? 500 : 2000}
            placeholder={hint}
          />
        )}
      </label>
    );
  }
  const old = (k: string) => data.entries?.[course + ":mapping:" + k] || "";
  function fill() {
    const values: Record<string, string> = {};
    const seed = (k: string, v: string) => {
      if (!get(k).trim() && v) values[k] = v;
    };
    if (id === "format") {
      [
        "out0",
        "out2",
        "out3",
        "out5",
        "out4",
        "out6",
        "",
        "out8",
        "out9",
        "r9",
      ].forEach((k, i) => seed("f" + i, old(k)));
      for (const [name, rule, basis] of m.sheet.links) {
        seed("rule:" + name, rule);
        seed("basis:" + name, basis);
      }
    } else {
      [
        old("c5"),
        old("c0"),
        old("in1"),
        old("final2"),
        old("out7"),
        get("f1"),
        get("f2"),
        old("in9"),
        old("e1-1"),
        "",
        old("e3-1"),
        old("final5"),
        old("r4"),
        old("out9"),
        get("f9"),
      ].forEach((v, i) => seed("r" + i, v));
    }
    set(values);
  }
  function confirm() {
    show(true);
    if (!ready[id] || passed(id)) return;
    update((r) => ({ ...r, passed: [...r.passed, code(course, id)] }));
  }
  function download() {
    const content = [projectData(data, course).report, m.report, report].join(
      "\n\n",
    );
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "mettle-instruction-package.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return (
    <section
      className="panel stack workbook mapping instructions"
      id={"work-" + id}
    >
      <span className="label">
        {id === "package"
          ? "Project"
          : id === "format" || id === "rules"
            ? "Lab"
            : "Activity"}{" "}
        · Required
      </span>
      <h3>{block.title}</h3>
      {id === "context" ? (
        <>
          <p>
            Prepare a fictional enquiry for internal routing. Keep the request,
            preferred date and question. Use a case placeholder to link the
            result. Explain each removal.
          </p>
          {scenario.map(([label, value, , why], i) => (
            <div key={label} className="stack">
              <div className="mapPair">
                <div>
                  <strong>{label}</strong>
                  <p>{value}</p>
                </div>
                {field("pick" + i, "Treatment for " + label.toLowerCase(), [
                  "Keep",
                  "Replace",
                  "Remove",
                ])}
              </div>
              {get("pick" + i) === "Remove" &&
                field(
                  "reason" + i,
                  "Why remove this " + label.toLowerCase() + "?",
                )}
              {(attempt || passed(id)) && !matches[i] && (
                <p className="notice warn">{why}</p>
              )}
            </div>
          ))}
          <div className="mapNote">
            <strong>Practice input preview</strong>
            {scenario.map(
              ([name, value], i) =>
                ["Keep", "Replace"].includes(get("pick" + i)) && (
                  <p key={name}>
                    {name} ·{" "}
                    {get("pick" + i) === "Keep"
                      ? value
                      : i === 1
                        ? "CASE-014"
                        : "[" + name.toUpperCase().replaceAll(" ", "_") + "]"}
                  </p>
                ),
            )}
          </div>
        </>
      ) : (
        <p className="muted">
          Use synthetic or public information only. Do not create examples from
          real private records. Drafts stay in this browser.
        </p>
      )}
      {(id === "format" || id === "rules") &&
        (m.passed("map") ? (
          <>
            <div className="mapNote">
              <strong>From your workflow map</strong>
              <p>
                {old("subject")} · {old("c5") || old("status5")}
              </p>
              <p>Output · {old("out0")}</p>
            </div>
            <button className="textLink" onClick={fill}>
              Fill empty fields from my{" "}
              {id === "format" ? "workflow map" : "earlier work"}
            </button>
            <p className="muted">
              Review each suggestion and adapt it to this task.
            </p>
          </>
        ) : (
          <Link className="textLink" href="/learn/ai-workflows/m3-5#work-map">
            Confirm your Module 3 workflow map →
          </Link>
        ))}
      {id === "format" && (
        <>
          <div className="mapGrid">
            {format.map((label, i) =>
              field(
                "f" + i,
                label,
                undefined,
                i === 1 ? "One field per line or separated by commas" : "",
              ),
            )}
          </div>
          <h4 className="part">Field validation</h4>
          <p>
            If an output field has no source, transformation rule, or
            uncertainty rule, revise the contract before continuing.
          </p>
          {fields.map((name) => (
            <div className="mapPair" key={name}>
              {field("rule:" + name, name, [
                "Source",
                "Calculation or transformation",
                "Unknown rule",
                "Uncertainty rule",
              ])}
              {field("basis:" + name, "Source or rule for " + name)}
            </div>
          ))}
          <p role="status">
            {linked
              ? "Every field has a documented rule."
              : "Add required fields and document each one."}
          </p>
        </>
      )}
      {id === "examples" &&
        cases.map((name, i) => (
          <div className="stack" key={name}>
            <h4 className="part">
              <span>0{i + 1}</span>
              {name}
            </h4>
            <div className="mapGrid">
              {field("input" + i, "Input")}
              {field(
                "result" + i,
                i === 4
                  ? "Unacceptable output and expected correction"
                  : "Expected output or response",
              )}
              {field(
                "why" + i,
                i === 4 ? "Why is the output unacceptable?" : "Reason",
              )}
              {field("state" + i, "Workflow state", [
                "Normal",
                "Human review",
                "Stop",
              ])}
            </div>
          </div>
        ))}

      {id === "rules" && (
        <>
          {!passed("format") && (
            <Link
              className="textLink"
              href="/learn/ai-workflows/m4-3#work-format"
            >
              Confirm the output format →
            </Link>
          )}
          {[
            [0, 5, "Task and source"],
            [5, 7, "Output contract"],
            [7, 12, "Uncertainty and refusal"],
            [12, 15, "Review and authority"],
          ].map(([a, b, title]) => (
            <div className="stack" key={title}>
              <h4 className="part">{title}</h4>
              <div className="mapGrid">
                {rules
                  .slice(+a, +b)
                  .map((label, i) =>
                    field(
                      "r" + (+a + i),
                      label === "Constraints"
                        ? "Constraints and prohibited inferences"
                        : label,
                      undefined,
                      label === "Steps" ? "List each step in order" : "",
                    ),
                  )}
              </div>
            </div>
          ))}
          <h4 className="part">
            Completeness · {checks.filter(Boolean).length} of 7
          </h4>
          <p>
            These checks detect filled fields. Review the meaning of each
            response yourself.
          </p>
          <div className="mapNote">
            {questions.map((q, i) => (
              <p key={q}>
                {checks[i] ? "✓" : "○"} {q}
              </p>
            ))}
          </div>
        </>
      )}
      {id === "package" && (
        <>
          {(["format", "examples", "rules"] as const).map((k) => (
            <Link
              className="textLink"
              key={k}
              href={"/learn/ai-workflows/" + stages[k] + "#work-" + k}
            >
              {passed(k) ? "✓ Review" : "Confirm"} {names[k]} →
            </Link>
          ))}
          {field(
            "connection",
            "How does the instruction connect to your workflow map and output contract?",
          )}
          <details>
            <summary>Preview structured instruction package</summary>
            <div className="muted">{report}</div>
          </details>
          <label className="mapVerify">
            <input
              type="checkbox"
              checked={get("verified") === "yes"}
              onChange={(e) => set({ verified: e.target.checked ? "yes" : "" })}
            />
            Another person can identify what this instruction allows and
            prohibits, what it produces and when to stop or involve a person.
          </label>
        </>
      )}
      <div className="row">
        <button
          className="btn small"
          disabled={passed(id) || (!ready[id] && id !== "context")}
          onClick={confirm}
        >
          {id === "context" ? "Check context" : "Confirm " + names[id]}
        </button>
        <span role="status" className="muted">
          {passed(id)
            ? "Confirmed"
            : id === "context" && attempt
              ? matches.filter(Boolean).length +
                " of 7 correct. Review the choices and explain every removal."
              : ready[id]
                ? "Ready to confirm"
                : "Complete all fields and requirements."}
        </span>
      </div>
      {id === "package" && passed(id) && (
        <button className="textLink" onClick={download}>
          Download project package · Modules 0–4
        </button>
      )}
    </section>
  );
}
