"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowDown,
  Download,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { dependencies, categories, ref } from "@/lib/dependencies";
import {
  identity,
  editIdentity,
  stages,
  names,
  code,
  roles,
  systems,
  examples,
} from "@/lib/identity";

const layers = [
  [
    "Unique password or passphrase",
    "Does this mailbox have its own credential?",
  ],
  ["Password manager", "Who protects access to the manager itself?"],
  [
    "Multifactor authentication",
    "Can the provider support a phishing-resistant method?",
  ],
  ["Limited permissions", "Does the mailbox need administrator rights?"],
  ["Secure recovery", "Who can restore access if the owner is away?"],
  [
    "Sign-in and change alerts",
    "Who receives alerts and knows how to report them?",
  ],
  ["Regular access review", "When was delegated access last checked?"],
  ["Safe offboarding", "Who removes access when someone leaves?"],
];
export function IdentityVisual({ title }: { title: string }) {
  const [active, pick] = useState(0);
  return (
    <figure className="panel stack analysisChart identityFig">
      <figcaption>
        <span className="label">Explore eight safeguards</span>
        <h3>{title}</h3>
      </figcaption>
      <div className="accessOrbit">
        <svg viewBox="0 0 320 320" aria-hidden="true">
          {layers.map((_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 45 + " 160 160)"}
              d="M 104 18 A 153 153 0 0 1 216 18 L 199 61 A 106 106 0 0 0 121 61 Z"
              fill={
                active === i
                  ? "var(--action)"
                  : ["#d6ebe2", "#dce8fa", "#faeaca", "#e9e3fa"][i % 4]
              }
            />
          ))}
        </svg>
        <div>
          <UserRound aria-hidden="true" />
          <b>Work email</b>
          <span>Fictional account</span>
        </div>
        {layers.map(([name], i) => (
          <button
            key={name}
            aria-label={i + 1 + " · " + name}
            aria-pressed={i === active}
            onClick={() => pick(i)}
            style={{
              left: 50 + 40 * Math.sin((i * Math.PI) / 4) + "%",
              top: 50 - 40 * Math.cos((i * Math.PI) / 4) + "%",
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="mapTile" aria-live="polite">
        <b>
          {active + 1} · {layers[active][0]}
        </b>
        <p>{layers[active][1]}</p>
      </div>
      <div className="accessLegend">
        {layers.map(([name], i) => (
          <button
            key={name}
            onClick={() => pick(i)}
            aria-pressed={i === active}
          >
            {i + 1} · {name}
          </button>
        ))}
      </div>
      <p>
        A strong sign-in is one layer. Account security also depends on what the
        account can access and how it can be recovered. Prefer
        phishing-resistant MFA where practical.
      </p>
    </figure>
  );
}
const help = [
  "Move accounts up or down, highest priority first. Explain each position using authority, data, financial impact, service dependencies or recovery influence. Several orders can be reasonable.",
  "Record decisions for the four examples. Explain exceptions and unknowns. Write a short team practice note.",
  "Plan methods for five fictional accounts. Distinguish preferred methods from settings that have actually been verified.",
  "Assign the minimum access needed for each role. Explain every grant. For temporary access, state the scope and expiry.",
  "Review at least three high-priority accounts. Use role labels and method categories only. Complete the offboarding checklist below.",
  "Review each account and assign the next action. Record evidence by safe reference only. Explain exceptions and any provider limitations.",
];
const checks = [
  "I reviewed the order and explained my assumptions.",
  "I recorded practices and exceptions without entering credentials.",
  "I distinguished planned methods from verified settings.",
  "I checked each grant, approval owner and review trigger.",
  "I checked backup ownership, independent verification and offboarding without recording private contact details.",
  "I checked the actions, evidence and exceptions. The plan contains no real credentials or sensitive details.",
];
export function IdentityLab({
  block: { title, id },
  base,
}: {
  block: Extract<Block, { type: "identityLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, ask] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = identity(data, c),
    index = stages.indexOf(id),
    parts = d.groups(id),
    prior = dependencies(data, c);
  const get = (k: string) => d.get(id, k),
    change = (patch: Record<string, string>) =>
      update((r) => editIdentity(r, c, id, patch));
  const final = id === "access",
    issue = d.issue(id);
  const assets = Array.from(
    { length: prior.count("assets") },
    (_, i) => i,
  ).filter((i) => prior.get("assets", i + "-0") === categories[0]);
  const fill: Record<string, string> = {};
  if (id === "mfa")
    for (const [i, n] of [
      [0, 0],
      [2, 3],
      [3, 1],
    ])
      fill[i + "-3"] = d.get("practice", n + "-4");
  if (id === "recovery")
    assets.slice(0, d.count).forEach((n, i) => {
      fill[i + "-0"] = ref("assets", n) + " · " + prior.get("assets", n + "-1");
      fill[i + "-1"] = prior.get("assets", n + "-2");
    });
  if (final)
    for (let i = 0; i < d.count; i++) {
      const from = (n: number) => d.get("recovery", i + "-" + n);
      fill[i + "-1"] = from(1);
      fill[i + "-5"] = from(4) === "Needs change" ? "Needs action" : from(4);
      fill[i + "-11"] = from(9);
    }
  const blanks = Object.fromEntries(
    Object.entries(fill).filter(([k, v]) => v && !get(k).trim()),
  );
  function move(i: number, delta: number) {
    const order = [...d.order];
    order.splice(i + delta, 0, order.splice(i, 1)[0]);
    change(
      Object.fromEntries(order.map((n, j) => [n + "-rank", String(j + 1)])),
    );
  }
  function download() {
    const copy = [
      "Mettle 03 · Private account-protection plan",
      "Fictional learning exercise · Self-review only",
      ...stages.map((s, i) => names[i] + "\n\n" + d.notes(s)),
    ].join("\n\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([copy], { type: "text/plain;charset=utf-8" }),
    );
    link.download = "mettle-private-account-plan.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  return (
    <section
      className="panel stack workbook mapping analysisLab cyberLab depLab identityLab"
      id={"work-" + id}
    >
      <span className="label">
        Required ·{" "}
        {parts.filter((g) => g.items.every((f) => get(f.key).trim())).length} of{" "}
        {parts.length} sections filled
      </span>
      <h3>{title}</h3>
      <p>{help[index]}</p>
      <div className="mapTile stack">
        <b>
          <ShieldCheck size={18} aria-hidden="true" /> Fictional labels only
        </b>
        <p>
           Never enter a password, token, security
          answer, personal address, phone number, device identifier or code.
        </p>
        <Link className="textLink" href="/learn/cyber-safety/m1-2#work-assets">
          Review your asset register · 1.2 →
        </Link>
        <details>
          <summary>Account entries and earlier answers</summary>
          <div className="whitespace-pre-wrap">
            {[
              ...assets.map(
                (n) =>
                  prior.describe(ref("assets", n)) +
                  " · " +
                  prior.get("assets", n + "-2"),
              ),
              ...stages.slice(0, index).map(d.notes),
            ].join("\n\n")}
          </div>
        </details>
        {Object.keys(blanks).length > 0 && (
          <button className="textLink" onClick={() => change(blanks)}>
            Use earlier answers in blank fields
          </button>
        )}
      </div>

      {parts.map(({ title, items }, i) => {
        const n = d.order[i];
        const body = (
          <div className="mapGrid">
            {items.map(({ label, key: k, options, date }, j) => (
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
                    autoComplete="off"
                    rows={2}
                    maxLength={1200}
                    value={get(k)}
                    onChange={(e) => change({ [k]: e.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
        );
        return id === "ranking" ? (
          <div className="depRow stack" key={n}>
            <div className="flex flex-wrap gap-2">
              <button
                className="textLink"
                aria-label={"Move " + examples[n][0] + " up"}
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                <ArrowUp size={18} />
                Up
              </button>
              <button
                className="textLink"
                aria-label={"Move " + examples[n][0] + " down"}
                disabled={i === parts.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown size={18} />
                Down
              </button>
            </div>
            <b aria-live="polite">{title}</b>
            {body}
          </div>
        ) : (
          <details
            key={items[0].key}
            className="depRow"
            open={i === 0 || undefined}
          >
            <summary>
              {title}
              {id === "recovery" && i < d.count && get(i + "-0")
                ? " · " + get(i + "-0")
                : ""}
              {items.every((f) => get(f.key).trim()) ? " ✓" : ""}
            </summary>
            {body}
          </details>
        );
      })}
      {(id === "practice" || id === "mfa" || final) && (
        <details>
          <summary>Compare accounts</summary>
          <div
            className="decisionMatrix"
            tabIndex={0}
            role="region"
            aria-label="Account comparison"
          >
            <table style={{ minWidth: final ? "108rem" : "64rem" }}>
              <caption>{names[index]}</caption>
              <thead>
                <tr>
                  <th scope="col">Account</th>
                  {parts[0].items.slice(0, final ? 12 : 6).map((f) => (
                    <th key={f.key} scope="col">
                      {f.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parts.slice(0, id === "mfa" ? parts.length : -1).map((g) => (
                  <tr key={g.title}>
                    <th scope="row">{g.title}</th>
                    {g.items.slice(0, final ? 12 : 6).map((f) => (
                      <td key={f.key}>{get(f.key) || "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
      {id === "matrix" && (
        <div
          className="decisionMatrix"
          tabIndex={0}
          role="region"
          aria-label="Permission overview"
        >
          <table>
            <caption>Access by role</caption>
            <thead>
              <tr>
                <th scope="col">Role</th>
                {systems.map((x) => (
                  <th key={x} scope="col">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roles.map((x, i) => (
                <tr key={x}>
                  <th scope="row">{x}</th>
                  {systems.map((s, j) => (
                    <td key={s}>{get(i + "-" + j) || "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {id === "recovery" && (
        <div className="flex flex-wrap gap-4">
          <button
            className="textLink"
            disabled={d.count >= 100}
            onClick={() => change({ count: String(d.count + 1) })}
          >
            Add account
          </button>
          {d.count > 3 && (
            <button
              className="textLink"
              onClick={() => change({ count: String(d.count - 1) })}
            >
              Exclude last account · keep draft
            </button>
          )}
        </div>
      )}
      {final && (
        <>
          <Link
            className="textLink"
            href="/learn/cyber-safety/m2-5#work-recovery"
          >
            Change accounts in lesson 2.5 →
          </Link>
          <details>
            <summary>Preview account-protection plan</summary>
            <div className="whitespace-pre-wrap">
              {stages.map((s, i) => names[i] + "\n" + d.notes(s)).join("\n\n")}
            </div>
          </details>
        </>
      )}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {checks[index]}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : show
            ? issue || "Ready to confirm."
            : "Self-review only. No live accounts are accessed."}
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
                passed: [...new Set([...r.passed, code(c, id)])],
              }));
          }}
        >
          Confirm {names[index].toLowerCase()}
        </button>
        {final && (
          <button
            className="textLink"
            disabled={!d.passed(id) || !!issue}
            onClick={download}
          >
            <Download size={16} />
            Export private account plan
          </button>
        )}
      </div>
    </section>
  );
}
