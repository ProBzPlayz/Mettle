"use client";
import { useState } from "react";
import {
  PencilLine,
  RefreshCw,
  ScanText,
  Tags,
  ListCollapse,
  Columns2,
  ArrowDown,
  TriangleAlert,
  OctagonX,
  Check,
  Download,
  FileText,
} from "lucide-react";
import type { Block } from "@/lib/schema";
import { useEntry } from "./Workshop";
import { useProgress } from "./Progress";
import { Meter } from "./Outline";
type Props<K extends Block["type"]> = {
  block: Extract<Block, { type: K }>;
  base: string;
};
const icons = [PencilLine, RefreshCw, ScanText, Tags, ListCollapse, Columns2];
export function Atlas({ block: b }: Pick<Props<"atlas">, "block">) {
  const [selected, set] = useState(0);
  return (
    <figure className={"plate atlas " + b.layout}>
      <figcaption>{b.title}</figcaption>
      {b.layout === "failures" ? (
        <>
          <div className="riskMap">
            <div className="hub">
              <TriangleAlert size={24} />
              AI output
            </div>
            {b.rows.map((r, i) => (
              <button
                key={r.label}
                aria-pressed={selected === i}
                onClick={() => set(i)}
              >
                {r.label}
              </button>
            ))}
          </div>
          <p className="riskInfo" aria-live="polite">
            <strong>{b.rows[selected].label}</strong> · {b.rows[selected].text}
          </p>
        </>
      ) : (
        <ol>
          {b.rows.map((row, i) => {
            const Icon = icons[i % icons.length];
            return (
              <li key={row.label}>
                {b.layout === "patterns" ? (
                  <Icon size={25} />
                ) : (
                  <b>{String(i + 1).padStart(2, "0")}</b>
                )}
                <div>
                  <strong>{row.label}</strong>
                  <p>{row.text}</p>
                  {b.layout === "levels" && i === 3 && (
                    <span className="stop">
                      <OctagonX size={16} />
                      Not a default course target
                    </span>
                  )}
                </div>
                {b.layout === "anatomy" && i < b.rows.length - 1 && (
                  <ArrowDown size={17} />
                )}
              </li>
            );
          })}
        </ol>
      )}
      <p className="atlasNote">
        {b.layout === "failures" && <TriangleAlert size={18} />}
        {b.note}
      </p>
    </figure>
  );
}
export function Sorting({ block: b, base }: Props<"sorting">) {
  const key = base + ":" + b.id;
  const { get, set, attempt, attempts } = useEntry(key);
  const [checked, show] = useState(false);
  const choices = b.cards.map((_, i) => get(key + ":" + i));
  const score = b.cards.filter((c, i) =>
    c.accepted.includes(parseInt(choices[i])),
  ).length;
  const complete = choices.every((v) => v !== "");
  return (
    <section id={"work-" + b.id} className="panel stack sorting">
      <span className="label">Practice · {b.cards.length} cards</span>
      <h2>{b.title}</h2>
      <p>{b.note}</p>
      <Meter
        label="Assigned"
        total={choices.length}
        count={choices.filter(Boolean).length}
      />
      <div className="sortCards">
        {b.cards.map((c, i) => {
          const ok = c.accepted.includes(parseInt(choices[i]));
          return (
            <div className="sortRow" key={i}>
              <label>
                <span>
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  {c.label}
                </span>
                <select
                  value={choices[i]}
                  onChange={(e) => {
                    set(key + ":" + i, e.target.value);
                    show(false);
                  }}
                >
                  <option value="">Choose a match</option>
                  {b.options.map((o, j) => (
                    <option key={o} value={j}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
              {checked && (
                <p className={"notice " + (ok ? "" : "warn")}>
                  <strong>{ok ? "Good match. " : "Reconsider. "}</strong>
                  {c.feedback}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div role="status">
        {checked
          ? score +
            " of " +
            choices.length +
            " matched. Review the feedback on each card."
          : !complete
            ? "Assign every card to check your choices."
            : ""}
      </div>
      <div className="row">
        <button
          className="btn small"
          disabled={!complete || checked}
          onClick={() => {
            attempt(score === choices.length);
            show(true);
          }}
        >
          Check matches
        </button>
        <button
          className="textLink"
          onClick={() => {
            choices.forEach((_, i) => set(key + ":" + i, ""));
            show(false);
          }}
        >
          Reset cards
        </button>
      </div>
      {attempts > 0 && <span className="muted">Attempts · {attempts}</span>}
    </section>
  );
}
export function Screen({ block: b, base }: Props<"screen">) {
  const key = base + ":" + b.id;
  const { get, set } = useEntry(key);
  const path = get(key).match(/^y*n?/)?.[0] ?? "";
  const stop = path.indexOf("n");
  return (
    <section className="plate stack pathfinder" id={"work-" + b.id}>
      <span className="label">Decision flowchart</span>
      <h2>{b.title}</h2>
      <p>
        Follow the questions in order. Choose a different answer to explore
        another path.
      </p>
      <ol>
        {b.steps.map((step, i) => {
          const active = i <= path.length && (stop < 0 || i <= stop);
          return (
            <li key={i} className={active ? "active" : ""}>
              <fieldset disabled={!active}>
                <legend>
                  {i + 1}. {step.label}
                </legend>
                <div className="flex gap-2">
                  {["Yes", "No or unclear"].map((answer, j) => {
                    const v = j ? "n" : "y";
                    return (
                      <button
                        key={v}
                        aria-pressed={path[i] === v}
                        onClick={() => {
                          if (path[i] !== v) set(key, path.slice(0, i) + v);
                        }}
                      >
                        {answer}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <p className={path[i] === "n" ? "stop" : ""}>
                {path[i] === "y" ? step.yes : step.no}
              </p>
            </li>
          );
        })}
      </ol>
      <div role="status">
        {stop >= 0 ? (
          <p className="notice warn">
            Pause at step {stop + 1}. {b.steps[stop].no.split("→ ")[1]}
          </p>
        ) : path.length === b.steps.length ? (
          <p className="notice">
            Ready for opportunity screening. Before you build, evaluate risk and
            value in Module 2.
          </p>
        ) : null}
      </div>
      <p>{b.note}</p>
      {path && (
        <button className="textLink" onClick={() => set(key, "")}>
          Start again
        </button>
      )}
    </section>
  );
}
const decisions = [
  "Continue to screening",
  "Redesign",
  "Keep manual for now",
  "Reject",
];
const labels = [
  "Project name",
  "Task and purpose",
  "Owner",
  "Trigger",
  "Input and output",
  "Frequency",
  "Steps",
  "Reason to examine",
  "Possible risk",
  "Practice material",
];
const map = [1, 1, 7, 2, 4, 5, 6, 8, -1];
export function Journal({ block: b, base }: Props<"journal">) {
  const { data, update } = useProgress();
  const prefix = base.slice(0, base.lastIndexOf(":")) + ":work:";
  const get = (id: string) => data.entries?.[prefix + id] ?? "";
  const card = [[0], [1, 2], [3], [4], [6, 8], [5], [7], [16], [], [18]].map(
    (ids, i) =>
      get("c" + i) ||
      (i === 8
        ? get("p6")
        : ids
            .map((k) => get(String(k)))
            .filter(Boolean)
            .join(" · ")),
  );
  const final = b.id === "control-note",
    key = base + ":" + b.id;
  const passed = data.passed.includes(key);
  const review = Array.from({ length: 9 }, (_, i) => get("review" + i));
  const values = b.fields.map((_, i) => get(b.id + i));
  const count = values.filter((v) => v.trim()).length;
  const [error, warn] = useState("");
  function write(i: number, v: string) {
    warn("");
    update((r) => ({
      ...r,
      entries: { ...r.entries, [prefix + b.id + i]: v },
      passed: r.passed.filter((x) => x !== key),
      done: final ? r.done.filter((x) => x !== base) : r.done,
    }));
  }
  function confirm() {
    if (count !== values.length) {
      warn("Complete each entry. Mark unresolved details as unknown.");
      return;
    }
    update((r) => ({ ...r, passed: [...new Set([...r.passed, key])] }));
  }
  function download() {
    const rows = (titles: string[], vals: string[]) =>
      titles.map((t, i) => t + "\n" + (vals[i] || "Unknown")).join("\n\n");
    const body = [
      "Mettle · Project starting card",
      rows(labels, card),
      b.title,
      rows(b.fields, values),
    ].join("\n\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([body], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "project-" + b.id + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  return (
    <section className="panel stack workbook journal" id={"work-" + b.id}>
      <span className="label">
        {final ? "Project update · Required" : "Project reflection"}
      </span>
      <h2>{b.title}</h2>
      {!final && (
        <details className="cardReview" open={!!card[0]}>
          <summary>
            <FileText size={18} />
            Module 0 · {card[0] || "Project starting card"}
          </summary>
          {card.some(Boolean) ? (
            <dl>
              {labels.slice(1).map((t, i) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{card[i + 1] || "Unknown"}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p>
              Confirm your starting card in Lesson 0.4 to bring its details
              here.
            </p>
          )}
        </details>
      )}
      <p className="muted">{b.note}</p>
      {final && review.some(Boolean) && (
        <button
          className="textLink"
          onClick={() => {
            map.forEach((k, i) => {
              if (!values[i] && review[k]) write(i, review[k]);
            });
          }}
        >
          Fill empty fields from my answers
        </button>
      )}
      <Meter label="Fields completed" count={count} total={values.length} />
      {b.fields.map((f, i) => (
        <div key={f}>
          <label>
            {i + 1}. {f}
            {final && i === values.length - 1 ? (
              <select
                value={values[i]}
                onChange={(e) => write(i, e.target.value)}
              >
                <option value="">Choose a decision</option>
                {decisions.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            ) : (
              <textarea
                rows={2}
                maxLength={2000}
                autoComplete="off"
                value={values[i]}
                onChange={(e) => write(i, e.target.value)}
              />
            )}
          </label>
          {!final && (
            <button
              className="textLink"
              disabled={!!values[i].trim()}
              onClick={() => write(i, "Unknown")}
            >
              Mark unknown
            </button>
          )}
        </div>
      ))}
      <div role="status" className="muted">
        {error ||
          (passed
            ? "Confirmed in this browser."
            : "Draft saved locally when browser storage is available. Use fictional or redacted information.")}
      </div>
      <div className="row">
        {final && (
          <button className="btn small" onClick={confirm} disabled={passed}>
            {passed ? (
              <>
                <Check size={16} />
                Confirmed
              </>
            ) : (
              "Confirm control note"
            )}
          </button>
        )}
        <button className="textLink" onClick={download}>
          <Download size={17} />
          Export {final ? "project" : "reflection"}
        </button>
      </div>
    </section>
  );
}
