"use client";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { type Activity, type Question } from "@/lib/schema";
import { correct } from "@/lib/progress";
import { useProgress } from "./Progress";
const labels = {
  check: "Knowledge check",
  quiz: "Quiz",
  scenario: "Scenario",
  simulation: "Simulation",
  classification: "Classification",
  decision: "Decision",
  reflection: "Reflection",
  exercise: "Practice task",
  assignment: "Assignment",
};
export function Practice({
  item,
  code,
}: {
  item: Exclude<
    Activity,
    {
      type:
        | "series"
        | "workbook"
        | "choice"
        | "journal"
        | "sorting"
        | "screen"
        | "opportunity"
        | "mapping"
        | "instruction"
        | "prototypeLab"
        | "reliability"
        | "operation"
        | "valueLab"
        | "capLab"
        | "decisionLab"
        | "limitsLab"
        | "chartLab"
        | "compareLab"
        | "findingsLab"
        | "prepLab"
        | "inspectionLab"
        | "frameLab"
        | "incidentLab" | "cloudLab"
        | "privacyLab"
        | "communicationLab"
        | "paymentSequence"
        | "deviceLab"
        | "identityLab"
        | "dependencyLab"
        | "cyberLab"
        | "analysisLab"
        | "portfolio";
    }
  >;
  code: string;
}) {
  const { data, update } = useProgress();
  const [choices, choose] = useState<number[][]>([]);
  const [result, show] = useState<"retry" | "passed" | "missing" | null>(null);
  const passed = data.passed.includes(code);
  const questions: Question[] =
    "questions" in item ? item.questions : "answers" in item ? [item] : [];
  const tasks = "criteria" in item ? item.criteria : [];
  const locked = result === "passed" || result === "retry";
  function select(i: number, j: number, multiple: boolean) {
    const prev = choices[i] || [];
    const next =
      multiple && prev.includes(j)
        ? prev.filter((x) => x !== j)
        : multiple
          ? [...prev, j]
          : [j];
    const list = choices.slice();
    list[i] = next;
    choose(list);
    show(null);
  }
  function evaluate() {
    if (
      questions.some((_, i) => !choices[i]?.length) ||
      (tasks.length && choices[0]?.length !== tasks.length)
    ) {
      show("missing");
      return;
    }
    const success = questions.every((q, i) => correct(q, choices[i]));
    update((r) => ({
      ...r,
      attempts: { ...r.attempts, [code]: (r.attempts[code] || 0) + 1 },
      passed:
        success && !r.passed.includes(code) ? [...r.passed, code] : r.passed,
    }));
    show(success ? "passed" : "retry");
  }
  return (
    <form
      id={"work-" + item.id}
      className="panel practice stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (locked) {
          choose([]);
          show(null);
        } else evaluate();
      }}
    >
      <div className="row">
        <span className="label">
          {labels[item.type]} · {item.required ? "Required" : "Optional"}
        </span>
        {passed && (
          <span className="flex items-center gap-1 text-sm">
            <CheckCircle2 size={17} />
            Complete
          </span>
        )}
      </div>
      {item.title && <h3>{item.title}</h3>}
      {"text" in item && (
        <>
          <p>{item.text}</p>
          <fieldset disabled={locked}>
            <legend>Check your work</legend>
            {tasks.map((x, j) => (
              <label key={j}>
                <input
                  type="checkbox"
                  checked={!!choices[0]?.includes(j)}
                  onChange={() => select(0, j, true)}
                />
                {x}
              </label>
            ))}
          </fieldset>
        </>
      )}
      {questions.map((q, i) => {
        const multi = q.answers.filter((a) => a.correct).length > 1;
        return (
          <fieldset disabled={locked} key={i}>
            <legend>{q.prompt}</legend>
            {multi && <p className="muted">Select all that apply.</p>}
            {q.answers.map((a, j) => (
              <label key={j}>
                <input
                  type={multi ? "checkbox" : "radio"}
                  name={"answer" + i}
                  checked={!!choices[i]?.includes(j)}
                  onChange={() => select(i, j, multi)}
                />
                {a.text}
              </label>
            ))}
          </fieldset>
        );
      })}
      <div role="status" aria-live="polite">
        {result === "missing" && (
          <p className="notice warn">
            {tasks.length
              ? "Check every criterion before finishing."
              : "Select an answer for each question."}
          </p>
        )}
        {locked &&
          questions.map((q, i) => (
            <div
              className={"notice " + (correct(q, choices[i]) ? "" : "warn")}
              key={i}
            >
              <strong>
                {correct(q, choices[i])
                  ? "That’s right."
                  : "Reconsider your choice."}
              </strong>{" "}
              {q.answers
                .filter(
                  (a, j) =>
                    choices[i].includes(j) ||
                    (q.answers.filter((a) => a.correct).length > 1 &&
                      a.correct),
                )
                .map((a) => a.feedback)
                .join(" ")}
            </div>
          ))}
        {locked && !!tasks.length && (
          <p className="notice">
            Self-check complete. Your work stays with you.
          </p>
        )}
      </div>
      <div className="row">
        <button className="btn small" type="submit">
          {locked
            ? "Try again"
            : tasks.length
              ? "Finish self-check"
              : "Check answer"}
        </button>
        {!!data.attempts[code] && (
          <span className="muted">Attempts · {data.attempts[code]}</span>
        )}
      </div>
    </form>
  );
}
