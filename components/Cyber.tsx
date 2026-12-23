"use client";
import { useState } from "react";
import Link from "next/link";
import { Download, ShieldCheck } from "lucide-react";
import { useProgress } from "./Progress";
import type { Block } from "@/lib/schema";
import {
  confidence,
  cyberData,
  editCyber,
  groups,
  key,
  stages,
  type Lab,
} from "@/lib/cyber";

const cycle = [
  [
    "Govern",
    "Set responsibility and priorities.",
    "A studio owner names a coordinator and a backup for client delivery.",
  ],
  [
    "Identify",
    "Map what essential work depends on.",
    "The coordinator lists the shared mailbox, project files and delivery service.",
  ],
  [
    "Protect",
    "Choose safeguards for those dependencies.",
    "The team limits folder access and uses multifactor authentication.",
  ],
  [
    "Detect",
    "Notice a change that needs attention.",
    "A designer spots an unexpected sign-in notification.",
  ],
  [
    "Respond",
    "Report through a trusted route.",
    "The designer contacts the coordinator using the agreed channel. Authorised support investigates.",
  ],
  [
    "Recover",
    "Restore work and improve the plan.",
    "After clearance, the team verifies access, checks project files and updates the owner’s review plan.",
  ],
];
export function CyberCycle({ title }: { title: string }) {
  const [index, select] = useState(0);
  return (
    <figure className="panel stack cyberFigure">
      <figcaption>
        <span className="label">One studio · Six connected functions</span>
        <h3>{title}</h3>
      </figcaption>
      <div className="cyberWheel">
        <svg viewBox="0 0 360 360" aria-hidden="true">
          {cycle.map(([label], i) => (
            <path
              key={label}
              transform={"rotate(" + i * 60 + " 180 180)"}
              d="M 96 29 A 173 173 0 0 1 264 29 L 239 73 A 122 122 0 0 0 121 73 Z"
              fill={
                index === i
                  ? "var(--action)"
                  : ["#d7eae3", "#dfe9fc", "#f8e8c6"][i % 3]
              }
            />
          ))}
        </svg>
        {cycle.map(([label], i) => (
          <button
            key={label}
            aria-pressed={index === i}
            onClick={() => select(i)}
            style={{
              left: 50 + 40.7 * Math.sin((i * Math.PI) / 3) + "%",
              top: 50 - 40.7 * Math.cos((i * Math.PI) / 3) + "%",
            }}
          >
            {label}
          </button>
        ))}
        <div>
          <ShieldCheck aria-hidden="true" />
          <b>
            Reduce avoidable exposure.
            <br />
            Notice problems early.
            <br />
            Respond safely.
            <br />
            Recover deliberately.
          </b>
        </div>
      </div>
      <div className="mapTile stack" aria-live="polite">
        <b>
          {index + 1} / 6 · {cycle[index][0]}
        </b>
        <p>
          {cycle[index][1]} {cycle[index][2]}
        </p>
      </div>
      <button className="textLink" onClick={() => select((index + 1) % 6)}>
        Next · {cycle[(index + 1) % 6][0]} →
      </button>
    </figure>
  );
}
const help = {
  roles:
    "Choose two roles for each situation. Several assignments can work. Explain who has the authority and context to act, even if one person holds both roles.",
  contacts:
    "Use fictional role names and safe contact placeholders. Include an alternative route if the usual channel is unavailable.",
  baseline:
    "Use a bounded learning scenario. Record five distinct observations, three assumptions and three unanswered questions. Your confirmed escalation card is included automatically.",
};
const reviews = {
  roles: "I checked the authority and assumptions behind each assignment.",
  contacts:
    "I used fictional contacts and placeholders only, with no real secrets or recovery details.",
  baseline:
    "I confirm this is a defensive planning exercise without real secrets, unauthorised sensitive data or unauthorised testing.",
};
export function CyberLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "cyberLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, ask] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = cyberData(data, c);
  const get = (k: string) => d.get(id, k),
    change = (patch: Record<string, string>) =>
      update((r) => editCyber(r, c, id, patch));
  const panel = "panel stack workbook mapping analysisLab cyberLab";
  if (id === "confidence")
    return (
      <section className={panel} id="work-confidence">
        <span className="label">
          Optional · {confidence.filter((_, i) => get(String(i))).length} of 6
          rated
        </span>
        <h3>{title}</h3>
        <p>
          Choose 1 for low confidence and 5 for high confidence. Revisit these
          ratings at the end of the course. They describe your confidence only.
        </p>
        {confidence.map((x, i) => (
          <fieldset key={x}>
            <legend>{x}</legend>
            <div className="cyberRatings">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n}>
                  <input
                    type="radio"
                    name={"confidence" + i}
                    checked={get(String(i)) === String(n)}
                    onChange={() => change({ [i]: String(n) })}
                  />
                  {n}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </section>
    );
  const final = id === "baseline",
    parts = groups(id),
    fields = parts.flatMap((g) => g.items),
    issue = d.issue(id);
  function download(which: Lab) {
    const copy = [
      "Mettle 03 · Fictional escalation card · Educational use only",
      d.notes("contacts"),
      ...(which === "baseline"
        ? [
            "Responsibilities",
            d.notes("roles"),
            "Scenario and current practices",
            d.notes("baseline"),
            reviews.baseline,
          ]
        : []),
    ].join("\n\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([copy], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "mettle-cyber-" + which + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return (
    <section id={"work-" + id} className={panel}>
      <span className="label">
        Required · {fields.filter((f) => get(f.key).trim()).length} of{" "}
        {fields.length} fields
      </span>
      <h3>{title}</h3>
      <p>{help[id]}</p>
      <p className="muted">
         Never enter real credentials, private
        contacts or incident details.
      </p>
      {final && (
        <div className="mapTile stack">
          <Link
            className="textLink"
            href="/learn/cyber-safety/m0-3#work-contacts"
          >
            Review escalation card · 0.3 →
          </Link>
          <details>
            <summary>Included contacts and responsibilities</summary>
            <div className="whitespace-pre-wrap">
              {d.notes("contacts") + "\n\n" + d.notes("roles")}
            </div>
          </details>
          {d.get("contacts", "c0") && !get("context0") && (
            <button
              className="textLink"
              onClick={() => change({ context0: d.get("contacts", "c0") })}
            >
              Use scenario from card
            </button>
          )}
        </div>
      )}
      {parts.map(({ title, items }, i) => (
        <div key={title} className="stack">
          <h4>
            {id === "roles" ? i + 1 + " · " : ""}
            {title}
          </h4>
          <div className="mapGrid">
            {items.map(({ key: k, label, options, date }, j) => (
              <label
                key={k}
                className={
                  items.length % 2 && j === items.length - 1
                    ? "col-span-full"
                    : ""
                }
              >
                {label}
                {options ? (
                  <select
                    value={get(k)}
                    onChange={(e) => change({ [k]: e.target.value })}
                  >
                    <option value="">Choose…</option>
                    {options.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                ) : date ? (
                  <input
                    type="date"
                    value={get(k)}
                    onChange={(e) => change({ [k]: e.target.value })}
                  />
                ) : (
                  <textarea
                    rows={2}
                    maxLength={1200}
                    value={get(k)}
                    onChange={(e) => change({ [k]: e.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
        </div>
      ))}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {reviews[id]}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : show
            ? issue || "Ready to confirm."
            : "Self-review only. Check your work before confirming."}
      </p>
      <div className="flex flex-wrap gap-4">
        <button
          className="btn small"
          disabled={d.passed(id)}
          onClick={() => {
            ask(true);
            if (!issue)
              update((r) => ({
                ...r,
                passed: [...new Set([...r.passed, key(c, id)])],
              }));
          }}
        >
          Confirm {["roles", "card", "baseline"][stages.indexOf(id)]}
        </button>
        {id !== "roles" && (
          <button
            className="textLink"
            disabled={!d.passed(id) || !!issue}
            onClick={() => download(id)}
          >
            <Download size={16} />
            {final ? "Export baseline" : "Export card"}
          </button>
        )}
      </div>
    </section>
  );
}
