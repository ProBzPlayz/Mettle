"use client";
import { useState } from "react";
import Link from "next/link";
import { Download, CheckCircle2 } from "lucide-react";
import type { Block } from "@/lib/schema";
import {
  code,
  decisions,
  headers,
  projectData,
  revise,
  steps,
  stepIds,
  titles,
  taskFields,
  filterFields,
  prompts,
} from "@/lib/opportunity";
import { useProgress } from "./Progress";
import { DataTable } from "./OpportunityVisual";
import { Reasoning, ScreeningCases } from "./OpportunityPractice";
type Props = { block: Extract<Block, { type: "opportunity" }>; base: string };
const trim = (s: string) => !!s.trim();
const ratings = ["Strong", "Moderate", "Weak", "Unknown"];
const exposure = ["Low", "Moderate", "High", "Unknown"];
export function Opportunity({ block: b, base }: Props) {
  const { data, update } = useProgress();
  const [index, move] = useState(0);
  const [submitted, submit] = useState(false);
  const course = base.slice(0, base.lastIndexOf(":"));
  const id = b.id;
  const n = steps.findIndex((s) => s === id);
  const d = projectData(data, course);
  const { main, alt, get, old, name, task, options, pair } = d;
  const passed = data.passed.includes(base + ":" + b.id);
  const prior = Array.from({ length: Math.max(0, n) }, (_, j) => j).filter(
    (j) => !data.passed.includes(code(course, j)) && (j !== 3 || n === 5),
  );
  function patch(changes: Record<string, string>) {
    update((r) => revise(r, course, n, changes));
  }
  function write(k: string, v: string) {
    patch({ [k]: v });
  }
  function confirm() {
    update((r) => ({
      ...r,
      passed: [...new Set([...r.passed, base + ":" + id])],
    }));
  }
  function fields(labels: string[], prefix: string) {
    return labels.map((label, i) => input(label, prefix + i));
  }
  function input(label: string, k: string, choices?: string[]) {
    return (
      <label key={k}>
        {label}
        {choices ? (
          <select value={get(k)} onChange={(e) => write(k, e.target.value)}>
            <option value="">Choose one</option>
            {choices.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        ) : (
          <textarea
            rows={2}
            autoComplete="off"
            maxLength={1500}
            value={get(k)}
            onChange={(e) => write(k, e.target.value)}
          />
        )}
      </label>
    );
  }
  function fill(prefix: string, values: string[]) {
    patch(
      Object.fromEntries(
        values.flatMap((v, i) =>
          v && !get(prefix + i).trim() ? [[prefix + i, v]] : [],
        ),
      ),
    );
  }
  function tabs(labels: string[], complete: (j: number) => boolean) {
    return (
      <div className="opTabs">
        {labels.map((label, j) => (
          <button key={j} aria-pressed={index === j} onClick={() => move(j)}>
            {label}
            {complete(j) ? " ✓" : ""}
          </button>
        ))}
      </div>
    );
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([d.report], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "mettle-opportunity-decision.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  const observed = (j: number) =>
    b.fields.every((_, k) => trim(task(String(j), k)));
  const allObserved = options.every((_, j) => observed(j));
  const duplicate =
    new Set(options.map((x) => name(x).trim().toLowerCase())).size !==
    options.length;
  const screened = (j: number) => d.gates[j].every(trim);
  const rated = (j: number) => d.rating[j].every(trim);
  const prefix = main + ":d";
  const decisionConflict =
    d.choice === decisions[0] && (d.guard || d.rating[0][9] !== decisions[0]);
  const valid =
    id === "observations"
      ? allObserved &&
        !duplicate &&
        alt !== main &&
        (d.count === 1 || alt !== "manual")
      : id === "task"
        ? d.description.every(trim)
        : id === "filters"
          ? d.gates.every((_, i) => screened(i))
          : id === "ranking"
            ? d.rating.every((_, i) => rated(i)) && d.written.every(trim)
            : id === "record"
              ? !!d.choice &&
                trim(d.note) &&
                trim(d.evidence) &&
                !decisionConflict
              : false;
  const tab = String(index);
  const at = d.ids[index] || main;
  const active = d.ids.indexOf(at);
  const gate = main + ":f" + index;
  const filterDone = d.gates.filter((_, j) => screened(j)).length;
  return (
    <section id={"work-" + id} className="panel workbook stack opportunity">
      <div className="row">
        <span className="label">
          {id === "cases"
            ? "Simulation · Practice"
            : id === "judgement"
              ? "Practice · Required"
              : "Project · Required"}
        </span>
        {passed && (
          <span className="muted flex items-center gap-1">
            <CheckCircle2 size={17} />
            Complete
          </span>
        )}
      </div>
      <h2>{id === "record" ? "Opportunity decision record" : b.title}</h2>
      {prior.length > 0 && id !== "judgement" && (
        <div className="notice">
          Before confirming, finish{" "}
          {prior.map((j) => (
            <Link
              key={j}
              className="underline"
              href={
                "/learn/" +
                course.split(":")[0] +
                "/" +
                stepIds[j] +
                "#work-" +
                steps[j]
              }
            >
              {titles[j]}{" "}
            </Link>
          ))}
        </div>
      )}
      {id === "cases" && <ScreeningCases fields={b.fields} base={base} />}
      {id === "judgement" && (
        <Reasoning
          fields={b.fields}
          get={get}
          write={write}
          confirm={confirm}
          passed={passed}
        />
      )}
      {id === "observations" && (
        <>
          <p>
            Record up to five repeated tasks. Use role names and general
            descriptions only. Choose a primary task and a comparison after
            recording them.
          </p>
          {tabs(
            options.map((_, j) => "Task " + (j + 1)),
            observed,
          )}
          {index === 0 && d.starting[0] && (
            <>
              <div className="notice">
                <strong>{d.starting[0]}</strong>
                <p>Module 1 decision · {d.prev[9] || "Undecided"}</p>
              </div>
              <button
                className="textLink"
                onClick={() =>
                  fill("obs0-", [
                    d.starting[0],
                    d.starting[2],
                    d.starting[5],
                    d.starting[6],
                    old("12"),
                    d.starting[7],
                    d.starting[8],
                  ])
                }
              >
                Fill empty fields from my project
              </button>
            </>
          )}
          {fields(b.fields, "obs" + tab + "-")}
          <div className="row">
            {d.count < 5 && (
              <button
                className="textLink"
                onClick={() => {
                  write("count", String(d.count + 1));
                  move(d.count);
                  submit(false);
                }}
              >
                + Add task
              </button>
            )}
            {index === d.count - 1 && index > 0 && (
              <button
                className="textLink"
                onClick={() => {
                  patch({
                    count: tab,
                    main: main === tab ? "0" : main,
                    alt: "manual",
                  });
                  move(0);
                  submit(false);
                }}
              >
                Set last task aside
              </button>
            )}
          </div>
          {duplicate && <p role="alert">Give each task a distinct name.</p>}
          <button
            className="btn small"
            disabled={!allObserved || duplicate || passed}
            onClick={() => submit(true)}
          >
            Review candidates
          </button>
          {(submitted || passed || get("main")) && allObserved && (
            <>
              <label>
                Primary opportunity
                <select
                  value={main}
                  onChange={(e) =>
                    patch({ main: e.target.value, alt: "manual" })
                  }
                >
                  {options.map((k) => (
                    <option key={k} value={k}>
                      {name(k)}
                    </option>
                  ))}
                </select>
              </label>
              {d.count === 1 ? (
                <p className="notice">
                  Compare this task with keeping the current process manual.
                </p>
              ) : (
                <label>
                  Second opportunity
                  <select
                    value={alt}
                    onChange={(e) => write("alt", e.target.value)}
                  >
                    <option value="manual">Select a second task</option>
                    {options
                      .filter((k) => k !== main)
                      .map((k) => (
                        <option key={k} value={k}>
                          {name(k)}
                        </option>
                      ))}
                  </select>
                </label>
              )}
            </>
          )}
        </>
      )}
      {id === "task" && (
        <>
          <p className="notice">Primary opportunity · {name(main)}</p>
          <button
            className="textLink"
            onClick={() =>
              fill(prefix, [
                name(main),
                main === "0" ? old("2") : "",
                main === "0" ? d.starting[3] : "",
                "",
                task(main, 1),
                task(main, 2),
                main === "0" ? old("6") : "",
                task(main, 3),
                main === "0" ? old("8") : "",
                "",
                "",
                task(main, 6),
                main === "0" ? d.prev[4] : "",
                main === "0" ? d.prev[5] : "",
                main === "0" ? old("14") : "",
                "",
                main === "0" ? d.prev[2] : "",
              ])
            }
          >
            Fill empty fields from earlier work
          </button>
          {fields(b.fields, prefix)}
          <p className="muted">{b.note}</p>
        </>
      )}
      {id === "filters" && (
        <>
          <strong>
            {d.description[0] || name(main)} · {filterDone} of 5 reviewed
          </strong>
          {tabs(b.fields, screened)}
          <h3>
            {index + 1}. {b.fields[index]}
          </h3>
          {input("Evidence or explanation", gate + "e")}
          {input("Confidence", gate + "c", [
            "Clear",
            "Partly clear",
            "Unknown",
          ])}
          {get(gate + "c") === "Unknown" && (
            <p role="status" className="notice warn">
              {b.note}
            </p>
          )}
          {input("Action", gate + "a", ["Continue", "Redesign", "Stop"])}
          {get(gate + "a") === "Stop" && (
            <p className="notice warn">
              Stop implementation. You can still document the other filters.
            </p>
          )}
          {index < 4 && (
            <button
              className="textLink"
              disabled={!screened(index)}
              onClick={() => move(index + 1)}
            >
              Next filter →
            </button>
          )}
        </>
      )}
      {id === "ranking" && (
        <>
          <p>
            Compare each option with keeping the current process manual. Use
            unknown wherever evidence is missing.
          </p>
          {tabs(d.ids.map(name), rated)}
          <h3>{name(at)}</h3>
          <div className="ratingGrid">
            {headers
              .slice(1, 8)
              .map((h, j) =>
                input(
                  h,
                  d.rankKey(at, j),
                  [4, 6].includes(j) ? exposure : ratings,
                ),
              )}
          </div>
          {input(headers[8], d.rankKey(at, 7))}
          {input(headers[9], d.rankKey(at, 8), decisions)}
          {active < d.ids.length - 1 && (
            <button
              className="textLink"
              disabled={!rated(active)}
              onClick={() => move(active + 1)}
            >
              Next option →
            </button>
          )}
          <DataTable
            title="Your comparison"
            columns={headers}
            rows={d.rating}
          />
          <h3>Explain your choice</h3>
          {fields(b.fields, pair + "why")}
        </>
      )}
      {id === "record" && (
        <>
          <p>
            Review the evidence from your earlier lessons. Your export includes
            the starting card and control note.
          </p>
          <details>
            <summary>
              Task description · {d.description[0] || name(main)}
            </summary>
            {taskFields.map((f, i) => (
              <p key={f}>
                <strong>{f}</strong> · {d.description[i] || "Unknown"}
              </p>
            ))}
          </details>
          <DataTable
            title="Filter evidence"
            columns={["Filter", "Evidence", "Confidence", "Action"]}
            rows={d.gates}
          />
          <DataTable title="Comparison" columns={headers} rows={d.rating} />
          <details>
            <summary>Written comparison</summary>
            {prompts.map((p, i) => (
              <p key={p}>
                <strong>{p}</strong> · {d.written[i]}
              </p>
            ))}
          </details>
          {input(
            "Reasons to redesign, postpone or reject, or why none apply",
            pair + "reason",
          )}
          {input("Preliminary decision", pair + "decision", decisions)}
          {decisionConflict && (
            <p role="alert" className="notice warn">
              Resolve the unknown or blocked filters and confirm a matching
              primary decision before continuing to mapping. You can still
              choose redesign, manual work or rejection.
            </p>
          )}
          {input(
            "Evidence still needed before implementation",
            pair + "evidence",
          )}
          <p className="notice">{b.note}</p>
          <button className="textLink" disabled={!passed} onClick={download}>
            <Download size={18} />
            Export project record
          </button>
        </>
      )}
      {n >= 0 &&
        id !== "judgement" &&
        (id !== "observations" || submitted || passed || !!get("main")) && (
          <div className="stack">
            <button
              className="btn small"
              disabled={passed || !valid || !!prior.length}
              onClick={confirm}
            >
              {passed ? "Confirmed" : "Confirm " + titles[n].toLowerCase()}
            </button>
            <p role="status" className="muted">
              {passed
                ? "Confirmed on this device."
                : !valid
                  ? "Complete each field and review all options before confirming."
                  : "Saved locally when browser storage is available."}
            </p>
          </div>
        )}
    </section>
  );
}
