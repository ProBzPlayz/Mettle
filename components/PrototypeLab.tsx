"use client";
import Link from "next/link";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { instructionData } from "@/lib/instructions";
import { projectData } from "@/lib/opportunity";
import {
  path,
  paths,
  labels,
  safe,
  edge,
  caseFields,
  ids,
  setup,
  result,
  outcomes,
  links,
  handoff,
  log,
  privacy,
  checks,
  decision,
  statuses,
  findings,
  titles,
  steps,
  lesson,
  code,
  prototypeData,
  editPrototype,
} from "@/lib/prototype";
import { DataTable } from "./OpportunityVisual";
function save(name: string, content: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function PrototypeLab({
  block,
  base,
}: {
  block: Extract<Block, { type: "prototypeLab" }>;
  base: string;
}) {
  const { data, update } = useProgress();
  const course = base.slice(0, base.lastIndexOf(":")),
    id = block.id;
  const d = prototypeData(data, course),
    { get, passed, selected, pending } = d;
  const prior = instructionData(data, course);
  const set = (changes: Record<string, string>) =>
    update((r) => editPrototype(r, course, id, changes));
  const captured = get("captured") === "yes";
  const yesNo = ["Yes", "No"];
  function field(
    k: string,
    label: string,
    options?: string[],
    hint = "",
    locked = false,
  ) {
    const props = {
      value: get(k),
      disabled: locked,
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
            rows={k === "s5" ? 6 : 2}
            maxLength={k === "s5" ? 12000 : 2000}
            placeholder={hint}
          />
        )}
      </label>
    );
  }
  function tick(k: string, label: string, locked = false) {
    return (
      <label key={k} className="mapVerify">
        <input
          type="checkbox"
          disabled={locked}
          checked={get(k) === "yes"}
          onChange={(e) => set({ [k]: e.target.checked ? "yes" : "" })}
        />
        {label}
      </label>
    );
  }
  function grid(
    names: string[],
    prefix: string,
    opts: Record<number, string[]> = {},
  ) {
    return (
      <div className="mapGrid">
        {names.map((label, i) => field(prefix + i, label, opts[i]))}
      </div>
    );
  }
  function preview(title: string, content: string) {
    return (
      <details>
        <summary>{title}</summary>
        <div className="muted">{content}</div>
      </details>
    );
  }
  function prefill() {
    const changes: Record<string, string> = {};
    const seed = (k: string, v: string) => {
      if (!get(k).trim() && v) changes[k] = v;
    };
    if (id === "path") {
      seed("p5", prior.get("r12"));
      seed("p8", data.entries?.[course + ":mapping:final5"] || "");
    }
    if (id === "dataset")
      edge.forEach((_, i) => {
        seed("case" + i + "-1", prior.get("r1"));
        if (i < 4) {
          seed("case" + i + "-0", prior.get("input" + i));
          seed("case" + i + "-2", prior.get("result" + i));
        }
      });
    if (id === "review") seed("d4", get("p8"));
    set(changes);
  }
  function repeat(
    key: string,
    name: string,
    rows: string[][],
    columns: string[],
    opts: Record<number, string[]> = {},
  ) {
    return (
      <>
        {rows.map((_, i) =>
          key === "log" && !i ? null : (
            <div className="stack" key={i}>
              <h4 className="part">
                {name} {i + 1}
              </h4>
              {grid(columns, key + i + "-", opts)}
            </div>
          ),
        )}
        <div className="row">
          {rows.length < 30 && (
            <button
              className="textLink"
              onClick={() => set({ [key + "extra"]: String(rows.length) })}
            >
              Add {name.toLowerCase()}
            </button>
          )}
          {rows.length > 1 && (
            <button
              className="textLink"
              onClick={() => set({ [key + "extra"]: String(rows.length - 2) })}
            >
              Exclude last row
            </button>
          )}
        </div>
        <DataTable title={name + " table"} columns={columns} rows={rows} />
      </>
    );
  }
  const version = (key: string) =>
    get(key)
      .replace(/[^a-z0-9_-]/gi, "-")
      .slice(0, 40);
  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping prototypeLab"
    >
      <span className="label">
        {id === "project"
          ? "Project"
          : ["dataset", "run", "log"].includes(id)
            ? "Lab"
            : "Activity"}{" "}
        · Required
      </span>
      <h3>{block.title}</h3>
      <p className="muted">
        Use synthetic, public or properly redacted practice data only. Drafts
        stay in this browser. Enter “None” where a field has no applicable
        value.
      </p>
      {!prior.passed("package") ? (
        <Link href="/learn/ai-workflows/m4-5#work-package" className="textLink">
          Confirm your Module 4 instruction package →
        </Link>
      ) : (
        pending &&
        steps.indexOf(pending) < steps.indexOf(id) && (
          <Link
            href={"/learn/ai-workflows/" + lesson(pending) + "#work-" + pending}
            className="textLink"
          >
            First confirm {titles[pending]} →
          </Link>
        )
      )}
      {id === "path" && (
        <>
          <div className="mapNote">
            <strong>AI-assisted step</strong>
            {prior.get("r0") || "Define this step in Module 4."}
            <p>{prior.get("r1")}</p>
          </div>
          <button className="textLink" onClick={prefill}>
            Reuse reviewer and fallback
          </button>
          {grid(path, "p", { 1: paths })}
        </>
      )}
      {id === "dataset" && (
        <>
          <h4 className="part">Dataset label</h4>
          {grid(labels, "label", {
            3: [
              "Synthetic",
              "Public",
              "Properly redacted",
              "Mixed safe examples",
            ],
          })}
          <button className="textLink" onClick={prefill}>
            Reuse empty fields from Module 4 examples
          </button>
          <p>
            Verify each example, remove identifying details and write the
            expected results before the run. Create a separate case with an
            irrelevant detail.
          </p>
          {edge.map((name, i) => (
            <div className="stack" key={name}>
              <h4 className="part">
                <span>{ids[i]}</span>
                {name}
              </h4>
              {grid(caseFields, "case" + i + "-")}
            </div>
          ))}
          <DataTable
            title="Practice dataset"
            columns={["Case ID", "Edge case", ...caseFields]}
            rows={d.cases}
          />
          <h4 className="part">Confirm before use</h4>
          {safe.map((label, i) => tick("safe" + i, label))}
        </>
      )}
      {id === "run" && (
        <>
          <p>
            Use your chosen practice environment. This lab records the run and
            never calls an AI service or performs an external action.
          </p>
          {field("s0", setup[0], ids, "", captured)}
          {selected && (
            <div className="mapNote">
              <strong>
                {selected[0]} · {selected[1]}
              </strong>
              {selected[2]}
              <p>Task · {selected[3]}</p>
            </div>
          )}
          {!captured && selected && (
            <button
              className="textLink"
              onClick={() => set({ s4: selected[2] })}
            >
              Load case input for trimming
            </button>
          )}
          {field(
            "s4",
            setup[4],
            undefined,
            "Remove anything the task does not need.",
            captured,
          )}
          <div className="mapGrid">
            {[1, 2, 3].map((i) =>
              field(
                "s" + i,
                setup[i],
                undefined,
                ["", "workflow-v1", "instruction-v1", "YYYY-MM-DD"][i],
                captured,
              ),
            )}
          </div>
          {preview(
            "Open Module 4 instruction and output contract",
            prior.report,
          )}
          {tick(
            "applied",
            "I applied this instruction to the required practice input only.",
            captured,
          )}
          {field(
            "s5",
            setup[5],
            undefined,
            "Paste the original output before making corrections.",
            captured,
          )}
          {!captured ? (
            <button
              className="btn small"
              disabled={!passed("dataset") || !d.capture}
              onClick={() => set({ captured: "yes" })}
            >
              Capture original output
            </button>
          ) : (
            <>
              <p className="notice">
                Original output captured. Record corrections below.
              </p>
              <button
                className="textLink"
                onClick={() => set({ captured: "", applied: "", stopped: "" })}
              >
                Reopen run for revision
              </button>
              <div className="mapNote">
                <strong>Compare with the expected result</strong>
                {selected?.[4]}
                <p>Required fields · {prior.get("f1")}</p>
                <p>
                  Review criteria · {data.entries?.[course + ":mapping:r3"]}
                </p>
              </div>
              {grid(result, "r", { 1: outcomes })}
              <h4 className="part">Stop before action</h4>
              {tick(
                "stopped",
                "The prototype did not send, publish, update, approve, pay or contact anyone.",
              )}
            </>
          )}
        </>
      )}
      {id === "links" && (
        <>
          {preview("Review workflow map", prior.m.report)}
          {repeat("link", "Connection", d.connections, links)}
          {handoff.map((label, i) => field("h" + i, label))}
        </>
      )}
      {id === "log" && (
        <>
          <p>
            The first row uses your captured run. Add storage and retention
            details here. Edit the original run in lesson 5.3 if its evidence
            changes.
          </p>
          <div className="mapNote">
            {d.logs[0].slice(0, 9).map((v, i) => (
              <p key={i}>
                <strong>{log[i]}</strong>
                {v || "—"}
              </p>
            ))}
          </div>
          {field("location", "Raw output location")}
          {field("retention", "Retention period and removal plan")}
          {repeat("log", "Log entry", d.logs, log, {
            0: ids,
            3: yesNo,
            5: outcomes,
          })}
          <h4 className="part">Privacy check</h4>
          {privacy.map((q, i) => field("privacy" + i, q, yesNo))}
          {!d.privateOK && (
            <p className="notice">
              Remove unnecessary details, use case IDs where possible, verify
              approved storage and define retention before confirming.
            </p>
          )}
        </>
      )}
      {id === "review" && (
        <>
          {checks.map((q, i) => (
            <div className="stack" key={q}>
              {field("rating" + i, i + 1 + ". " + q, [
                "Pass",
                "Needs revision",
                "Not applicable",
              ])}
              {get("rating" + i) === "Not applicable" &&
                field(
                  "why" + i,
                  "Explain why item " + (i + 1) + " does not apply",
                )}
            </div>
          ))}
          <h4 className="part">Testing decision</h4>
          <button className="textLink" onClick={prefill}>
            Reuse my manual fallback
          </button>
          {grid(decision, "d", { 0: statuses, 6: yesNo })}
          {d.revision && (
            <p className="notice">
              Resolve outstanding revisions or choose redesign or stop.
            </p>
          )}
          {get("d0") && get("d6") && !d.consistent && (
            <p role="alert">
              Only a ready prototype with no outstanding revisions can enter
              testing. For redesign or stop, select No.
            </p>
          )}
        </>
      )}
      {id === "project" && (
        <>
          {steps.slice(0, -1).map((k) => (
            <Link
              key={k}
              className="textLink"
              href={"/learn/ai-workflows/" + lesson(k) + "#work-" + k}
            >
              {passed(k) ? "✓ Review" : "Confirm"} {titles[k]} →
            </Link>
          ))}
          {grid(findings, "f")}
          {preview("Preview Module 5 evidence", d.report)}
          {tick(
            "verified",
            "I have documented the prototype’s limits, review, trace and stop controls. No consequential live actions are connected. Any unresolved issue blocks testing.",
          )}
        </>
      )}
      <div className="row">
        <button
          className="btn small"
          disabled={!d.ready(id) || passed(id)}
          onClick={() =>
            update((r) => ({ ...r, passed: [...r.passed, code(course, id)] }))
          }
        >
          Confirm {titles[id]}
        </button>
        <span className="muted" role="status">
          {passed(id)
            ? "Confirmed"
            : d.ready(id)
              ? "Ready to confirm"
              : "Complete all fields and checks."}
        </span>
      </div>
      {id === "project" && passed(id) && (
        <>
          <p className="notice">
            {get("d0")} · This decision does not authorise live deployment.
          </p>
          <button
            className="btn small"
            onClick={() =>
              save(
                "mettle-safe-prototype",
                [
                  projectData(data, course).report,
                  prior.m.report,
                  prior.report,
                  d.report,
                ].join("\n\n"),
              )
            }
          >
            Download project package · Modules 0–5
          </button>
          <button
            className="textLink"
            onClick={() =>
              save(
                "workflow-" + version("s1"),
                get("s1") + "\n" + prior.m.report,
              )
            }
          >
            Download versioned workflow
          </button>
          <button
            className="textLink"
            onClick={() =>
              save(
                "instruction-" + version("s2"),
                get("s2") + "\n" + prior.report,
              )
            }
          >
            Download versioned instruction
          </button>
        </>
      )}
    </section>
  );
}
