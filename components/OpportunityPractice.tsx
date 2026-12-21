import { useState } from "react";
import { useEntry } from "./Workshop";
import { Meter } from "./Outline";
const actions = ["Continue", "Redesign", "Stop"];
export function ScreeningCases({
  fields,
  base,
}: {
  fields: string[];
  base: string;
}) {
  const [i, move] = useState(0);
  const key = base + ":cases";
  const { get, set } = useEntry(key);
  const [task, ...details] = fields[i].trim().split("\n\n- ");
  const result = details.pop()?.replace("Preliminary result: ", "");
  const choice = get(key + i);
  const answer = actions[[0, 0, 2, 1][i]];
  return (
    <>
      <div className="opTabs">
        {fields.map((_, j) => (
          <button key={j} aria-pressed={i === j} onClick={() => move(j)}>
            Task {j + 1}
            {get(key + j) && " ✓"}
          </button>
        ))}
      </div>
      <h3>{task}</h3>
      <dl className="caseFacts">
        {details.map((x) => {
          const [label, note] = x.split(": ");
          return (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{note}</dd>
            </div>
          );
        })}
      </dl>
      <p>Which action fits the evidence?</p>
      <div className="opTabs">
        {actions.map((x) => (
          <button
            key={x}
            aria-pressed={x === choice}
            onClick={() => set(key + i, x)}
          >
            {x}
          </button>
        ))}
      </div>
      {choice && (
        <div
          className={"notice " + (choice === answer ? "" : "warn")}
          role="status"
        >
          <strong>
            {choice === answer ? "Good match. " : "Consider “" + answer + "”. "}
          </strong>
          {result}
        </div>
      )}
    </>
  );
}
const rubric = [
  [
    "Source integrity",
    "Explain why a person must compare the summary with the source and check reuse rights.",
  ],
  [
    "Truthfulness",
    "Explain why a fabricated review would mislead a buyer who expects first-hand experience.",
  ],
  [
    "Data control",
    "Explain how synthetic inputs and review before use contain extraction errors.",
  ],
  [
    "Employment consequences",
    "Connect the risk to someone’s livelihood and explain why dismissal cannot be delegated.",
  ],
  [
    "Approval",
    "Explain how approved facts and individual review prevent an unsupported response.",
  ],
  [
    "Permission",
    "Explain why possession of private contacts does not authorise advertising to them.",
  ],
];
export function Reasoning({
  fields,
  get,
  write,
  confirm,
  passed,
}: {
  fields: string[];
  get: (k: string) => string;
  write: (k: string, v: string) => void;
  confirm: () => void;
  passed: boolean;
}) {
  const [i, move] = useState(0);
  const key = "reason" + i;
  const kinds = ["Keep", "Redesign", "Reject"];
  const expected = (j: number) => (j % 2 ? "Reject" : "Keep");
  const level = (j: number) => Number(get("reason" + j + "level"));
  const answered = (j: number) =>
    !!get("reason" + j + "decision") &&
    !!get("reason" + j + "text").trim() &&
    !!get("reason" + j + "level");
  const rows = fields.slice(0, 6);
  const complete = rows.filter((_, j) => answered(j)).length;
  const score = rows.reduce(
    (sum, _, j) =>
      sum +
      (answered(j)
        ? Number(get("reason" + j + "decision") === expected(j)) + level(j) - 1
        : 0),
    0,
  );
  const current = get(key + "decision");
  const [open, show] = useState(false);
  function change(j: number) {
    move(j);
    show(false);
  }
  return (
    <>
      <p>
        Make a decision and explain it in your own words. Each proposal earns
        one point for the choice and up to two for your reasoning, which you
        assess against the example.
      </p>
      <Meter count={complete} total={6} label="Proposals reviewed" />
      <div className="opTabs">
        {rows.map((_, j) => (
          <button
            key={j}
            aria-label={"Proposal " + (j + 1)}
            aria-pressed={i === j}
            onClick={() => change(j)}
          >
            {j + 1}
            {answered(j) && " ✓"}
          </button>
        ))}
      </div>
      <h3>
        {i + 1}. {fields[i]}
      </h3>
      <div className="opTabs">
        {kinds.map((x) => (
          <button
            key={x}
            aria-pressed={x === current}
            onClick={() => {
              write(key + "decision", x);
              write(key + "level", "");
              show(false);
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <label>
        Your reason
        <textarea
          value={get(key + "text")}
          rows={3}
          maxLength={1200}
          onChange={(e) => {
            write(key + "text", e.target.value);
            write(key + "level", "");
            show(false);
          }}
          placeholder="Which fact matters, and what could happen because of it?"
        />
      </label>
      {!open && !level(i) ? (
        <button
          className="btn small"
          disabled={!get(key + "text").trim() || !current}
          onClick={() => show(true)}
        >
          Review my reason
        </button>
      ) : (
        <>
          <div className="notice" role="status">
            <strong>
              {current === expected(i)
                ? "Decision matches"
                : "Review your decision"}{" "}
              · {rubric[i][0]}
            </strong>
            <p>{fields[i + 6]}</p>
            <p>{rubric[i][1]}</p>
          </div>
          <label>
            Assess your reasoning
            <select
              value={get(key + "level")}
              onChange={(e) => write(key + "level", e.target.value)}
            >
              <option value="">Choose the closest description</option>
              <option value="1">0 · I restated the decision</option>
              <option value="2">
                1 · I identified a relevant fact or risk
              </option>
              <option value="3">
                2 · I linked a fact to a consequence or control
              </option>
            </select>
          </label>
          {i < 5 && (
            <button
              className="textLink"
              disabled={!answered(i)}
              onClick={() => change(i + 1)}
            >
              Next proposal →
            </button>
          )}
        </>
      )}
      {complete === 6 && (
        <>
          <p role="status">
            Score including self-review · {score} / 18. Revisit any proposal to
            improve the explanation.
          </p>
          <button className="btn small" disabled={passed} onClick={confirm}>
            {passed ? "Review complete" : "Finish review"}
          </button>
        </>
      )}
    </>
  );
}
