"use client";
import { Fragment, useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { passCount } from "@/lib/progress";
import { Meter } from "./Outline";
type Props<T extends Block["type"]> = {
  block: Extract<Block, { type: T }>;
  base: string;
};
const sections = new Map([
  [0, "Task and ownership"],
  [4, "How the work happens"],
  [9, "Effort and quality"],
  [14, "Constraints and evidence"],
]);
export function useEntry(code: string) {
  const { data, update } = useProgress();
  const get = (k: string) => data.entries?.[k] ?? "";
  function set(k: string, v: string) {
    update((r) => ({
      ...r,
      entries: { ...r.entries, [k]: v },
      passed: code.endsWith(":area")
        ? r.passed.filter((x) => x !== code.slice(0, -4) + "proposal")
        : r.passed,
    }));
  }
  function attempt(success: boolean) {
    update((r) => ({
      ...r,
      attempts: { ...r.attempts, [code]: (r.attempts[code] || 0) + 1 },
      passed:
        success && !r.passed.includes(code) ? [...r.passed, code] : r.passed,
    }));
  }
  return {
    get,
    set,
    attempt,
    passed: data.passed.includes(code),
    attempts: data.attempts[code] || 0,
  };
}
export function Choice({ block: b, base }: Props<"choice">) {
  const key = base + ":" + b.id;
  const { get, set } = useEntry(key);
  const choice = get(key);
  const custom = b.boundary && choice === b.options[6];
  return (
    <section id={"work-" + b.id} className="panel practice stack">
      <span className="label">Activity</span>
      <fieldset>
        <legend>{b.title}</legend>
        {b.options.map((x) => (
          <label key={x}>
            <input
              type="radio"
              name={key}
              checked={choice === x}
              onChange={() => set(key, x)}
            />
            {x}
          </label>
        ))}
      </fieldset>
      {choice && (
        <div role="status" className="notice">
          {!b.boundary && (
            <strong className="block">
              {
                [
                  "Business · Weekly operations report",
                  "Freelance · Enquiry summary",
                  "Simulation · Fictional task list",
                ][b.options.indexOf(choice)]
              }
            </strong>
          )}
          {b.message}
        </div>
      )}
      {custom && (
        <>
          <label className="customTask">
            Describe the task in general terms
            <textarea
              required
              maxLength={300}
              value={get(key + ":detail")}
              onChange={(e) => set(key + ":detail", e.target.value)}
            />
          </label>
          <h3>Safe project boundary checklist</h3>
          <ul className="list-disc pl-5">
            {b.boundary?.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
          <a className="textLink" href="/resources/boundary.pdf" download>
            Download checklist <Download size={18} />
          </a>
        </>
      )}
    </section>
  );
}
export function Series({ block: b, base }: Props<"series">) {
  const key = base + ":" + b.id;
  const { get, set, attempt, passed, attempts } = useEntry(key);
  const total = b.questions.length;
  const needed = passCount(total, b.passPercent);
  const answers = get(key)
    .split("")
    .slice(0, total)
    .map(Number)
    .filter((n, i) => Number.isInteger(n) && !!b.questions[i].answers[n]);
  const complete = answers.length === total;
  const [selected, select] = useState(-1);
  const [feedback, show] = useState(false);
  const index = Math.min(answers.length, total - 1);
  const q = b.questions[index];
  const score = answers.filter(
    (a, i) => b.questions[i]?.answers[a]?.correct,
  ).length;
  const gate = b.id === "gate";
  const correct = q.answers[selected]?.correct;
  function proceed() {
    if (complete) {
      set(key, "");
      select(-1);
      show(false);
      return;
    }
    if (!feedback) {
      show(true);
      return;
    }
    const next = [...answers, selected];
    if (next.length === total) attempt(score + Number(correct) >= needed);
    set(key, next.join(""));
    select(-1);
    show(false);
  }
  return (
    <section id={"work-" + b.id} className="panel stack practice series">
      <div className="row">
        <span className="label">
          {gate ? "Module assessment · Required" : "Scenario · Practice"}
        </span>
        {passed && <span className="muted">✓ Passed</span>}
      </div>
      <h2>{b.title}</h2>
      <p className="muted">
        {gate
          ? `Answer at least ${needed} of ${total} questions correctly to pass (${b.passPercent ?? 100}% minimum). Review each explanation before continuing. You can retry after reviewing the lessons.`
          : "Classify each proposal by the level of control it needs. Consider whether the task is appropriate at all."}
      </p>
      <Meter
        count={answers.length}
        total={total}
        label={gate ? "Questions answered" : "Projects classified"}
      />
      {complete ? (
        <div className="stack" role="status">
          <h3>
            {score} of {total} correct
          </h3>
          {gate && (
            <strong>
              {score >= needed ? "Passed" : "Try again"} ·{" "}
              {Number(((100 * score) / total).toFixed(1))}%
            </strong>
          )}
          {score !== total && (
            <p>Review the explanations below before trying again.</p>
          )}
          {b.questions.map((item, i) => (
            <details key={i}>
              <summary>
                {item.answers[answers[i]]?.correct ? "Correct" : "Review"} ·{" "}
                {item.prompt}
              </summary>
              <p>{item.answers.find((a) => a.correct)?.text}</p>
              <p>{item.answers[answers[i]].feedback}</p>
            </details>
          ))}
        </div>
      ) : (
        <fieldset key={index} disabled={feedback}>
          <legend aria-live="polite">
            {index + 1}. {q.prompt}
          </legend>
          {q.answers.map((a, i) => (
            <label key={i}>
              <input
                name={key}
                type="radio"
                checked={selected === i}
                onChange={() => select(i)}
              />
              {a.text}
            </label>
          ))}
        </fieldset>
      )}
      <div role="status">
        {feedback && (
          <div className={"notice " + (correct ? "" : "warn")}>
            <strong>{correct ? "Correct. " : "Review this choice. "}</strong>
            {q.answers[selected]?.feedback}
          </div>
        )}
      </div>
      <div className="row">
        <button
          className="btn small"
          disabled={!complete && selected < 0}
          onClick={proceed}
        >
          {complete
            ? "Try again"
            : feedback
              ? index === total - 1
                ? "See results"
                : gate
                  ? "Next question"
                  : "Next project"
              : gate
                ? "Check response"
                : "Check classification"}
        </button>
        {attempts > 0 && <span className="muted">Attempts · {attempts}</span>}
      </div>
    </section>
  );
}
const seed = [1, 3, 5, 16, 8, -1, -1];
const cardMap = [[0], [1, 2], [3], [4], [6, 8], [5], [7], [16], [], [18]];
const types = ["Synthetic", "Public", "Redacted", "Description only"];
export function Workbook({ block: b, base }: Props<"workbook">) {
  const { data, update } = useProgress();
  const prefix = base.slice(0, base.lastIndexOf(":")) + ":work:";
  const key = base + ":" + b.id;
  const get = (id: string) => data.entries?.[prefix + id] || "";
  const proposal = b.id === "proposal",
    card = b.id === "card";
  const area = base + ":area";
  const custom =
    proposal && data.entries?.[area] === "Another low-risk repetitive task";
  const [error, warn] = useState("");
  const passed = data.passed.includes(key);
  const names = b.fields.map((_, i) =>
    proposal ? "p" + i : card ? "c" + i : String(i),
  );
  function fallback(i: number) {
    if (!card)
      return proposal
        ? i === 0 && custom
          ? data.entries?.[area + ":detail"] || ""
          : ""
        : seed.includes(i)
          ? get("p" + seed.indexOf(i))
          : "";
    return i === 8
      ? get("p6")
      : cardMap[i]
          .map(
            (k) =>
              data.entries?.[prefix + String(k)] ??
              (seed.includes(k) ? get("p" + seed.indexOf(k)) : ""),
          )
          .filter(Boolean)
          .join(" · ");
  }
  const values = names.map(
    (name, i) => data.entries?.[prefix + name] ?? fallback(i),
  );
  const count = values.filter((x) => x.trim()).length;
  function change(name: string, v: string) {
    warn("");
    update((r) => ({
      ...r,
      entries: { ...r.entries, [prefix + name]: v },
      passed: r.passed.filter(
        (x) => x !== key && !(b.id === "baseline" && x === base + ":card"),
      ),
    }));
  }
  function save() {
    if (custom && !data.entries?.[area + ":detail"]?.trim()) {
      warn("Describe your chosen task in the project area activity above.");
      return;
    }
    if (count !== values.length) {
      warn("Complete all fields. Describe any unknowns in plain language.");
      return;
    }
    update((r) => ({
      ...r,
      entries: {
        ...r.entries,
        ...Object.fromEntries(
          names.flatMap((name, i) =>
            card && values[i] === fallback(i)
              ? []
              : [[prefix + name, values[i]]],
          ),
        ),
      },
      passed: r.passed.includes(key) ? r.passed : [...r.passed, key],
    }));
    warn("");
  }
  function download() {
    const body =
      b.title +
      "\n\n" +
      b.fields.map((x, i) => x + "\n" + values[i]).join("\n\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([body], { type: "text/plain;charset=utf-8" }),
    );
    a.download = b.id + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  return (
    <form
      className="panel stack workbook"
      autoComplete="off"
      id={"work-" + b.id}
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="row">
        <span className="label">
          {b.id === "baseline" ? "Lab" : "Project"} · Required
        </span>
        {passed && (
          <span className="flex gap-2 items-center">
            <CheckCircle2 size={18} />
            Confirmed
          </span>
        )}
      </div>
      <h2>{b.title}</h2>
      <p className="muted">{b.note.replaceAll("**", "")}</p>
      {card && (
        <p className="muted">
          Review the details drawn from your worksheet and proposal. Edit any
          field to customise this card.
        </p>
      )}
      <Meter label="Fields completed" count={count} total={values.length} />
      {b.fields.map((label, i) => {
        const options =
          proposal && i === 5
            ? [
                "Real process (description only)",
                "Simulated",
                "Public",
                "Synthetic",
                "Redacted",
              ]
            : !proposal && i === values.length - 1
              ? types
              : null;
        return (
          <Fragment key={i}>
            {b.id === "baseline" && sections.has(i) && (
              <h3 className="part">
                <span>
                  Part {Array.from(sections.keys()).indexOf(i) + 1} / 4
                </span>
                {sections.get(i)}
              </h3>
            )}
            <label>
              {i + 1}. {label}
              {options ? (
                <select
                  required
                  value={values[i]}
                  onChange={(e) => change(names[i], e.target.value)}
                >
                  <option value="">Choose one</option>
                  {options.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              ) : (
                <textarea
                  required
                  rows={2}
                  maxLength={2000}
                  value={values[i]}
                  onChange={(e) => change(names[i], e.target.value)}
                  placeholder={
                    label === "Estimated time per case"
                      ? "Label estimates and explain how you arrived at them."
                      : undefined
                  }
                />
              )}
            </label>
          </Fragment>
        );
      })}
      <div role="status" className="muted">
        {error ||
          (passed
            ? "Confirmed on this device. No work has been sent for grading."
            : "Drafts are stored only in this browser. Use general descriptions and export a copy for your records.")}
      </div>
      <div className="row">
        <button className="btn small" disabled={passed}>
          {passed ? "Confirmed" : "Confirm " + b.id}
        </button>
        <button type="button" className="textLink" onClick={download}>
          <Download size={18} />
          Export {b.id}
        </button>
      </div>
    </form>
  );
}
