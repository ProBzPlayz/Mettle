"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Download,
  Inbox,
  Users,
  Database,
  Send,
  Cloud,
  Calendar,
  Archive,
  RefreshCw,
  ArrowDown,
} from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { communication } from "@/lib/communication";
import { dependencies, categories, ref } from "@/lib/dependencies";
import {
  privacy,
  editPrivacy,
  stages,
  names,
  fields,
  code,
} from "@/lib/privacy";
const lifecycle = [
  [
    "Collect",
    "Why is this data needed?",
    "A fictional studio collects a project brief so a designer can prepare a quote. Leave unrelated personal details out.",
  ],
  [
    "Use",
    "Who can access it?",
    "The estimator receives a summary of the requirements. The finance team only needs billing details after acceptance.",
  ],
  [
    "Store",
    "Where is it stored?",
    "The project owner saves the brief in an approved folder with named access.",
  ],
  [
    "Share",
    "How is it transmitted?",
    "The owner verifies the contractor and shares only the project extract through an approved channel.",
  ],
  [
    "Back up",
    "How is it recovered?",
    "The recovery owner checks coverage and records an authorised restore test with a synthetic copy.",
  ],
  [
    "Retain",
    "When is it no longer needed?",
    "Project closure triggers a check of purpose, contracts and applicable retention requirements.",
  ],
  [
    "Archive or delete",
    "What evidence must be preserved?",
    "The owner checks for holds before disposal and limits access to any required archive.",
  ],
  [
    "Review",
    "What changed since collection?",
    "The team checks contractors, links and remaining copies, then removes an unnecessary field from the next brief.",
  ],
];
const icons = [
  Inbox,
  Users,
  Database,
  Send,
  Cloud,
  Calendar,
  Archive,
  RefreshCw,
];
export function LifecycleVisual({ title }: { title: string }) {
  const [active, pick] = useState(0);
  return (
    <figure className="panel stack analysisChart lifeFigure">
      <figcaption>
        <span className="label">Follow a fictional project brief</span>
        <h3>{title}</h3>
      </figcaption>
      <div className="lifeSteps">
        {lifecycle.map(([label, q], i) => {
          const Icon = icons[i];
          return (
            <button
              key={label}
              aria-pressed={active === i}
              onClick={() => pick(i)}
            >
              <Icon size={20} aria-hidden="true" />
              <span>
                <b>
                  {i + 1} · {label}
                </b>
                {q}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mapTile" aria-live="polite">
        <b>{lifecycle[active][0]}</b>
        <p>{lifecycle[active][2]}</p>
      </div>
      <button className="textLink" onClick={() => pick((active + 1) % 8)}>
        {active === 7
          ? "Return to collection"
          : "Next · " + lifecycle[active + 1][0]}{" "}
        →
      </button>
    </figure>
  );
}
const help = [
  "Describe eight distinct fictional or synthetic information sets. Use all categories that apply, such as internal, personal, confidential or financial. Record unknowns openly.",
  "A service team needs a basic summary of response themes. Decide what to do with each proposed field, then describe a safer file. Names can also appear inside free text.",
  "Correct each fictional situation. Include recipient checks, the minimum access needed and how to report any disclosure that has already happened.",
  "Set a review trigger and explain how to handle copies and evidence holds for each information set. Use the requirements of your fictional scenario.",
  "Record verified evidence separately from assumptions. If you cannot confirm a safeguard, mark it unknown and assign a next action.",
  "Choose an inventory reference, then trace one service. Check every handoff, including copies, supplier access and recovery. Complete the protection plan below.",
];
const reviews = [
  "I checked purpose, sensitivity, ownership and possible harm to people.",
  "I checked the remaining fields and free text for unnecessary identifying details.",
  "I checked authorisation, destination, channel and permissions.",
  "I considered archive access, backups, holds and disposal authority.",
  "I distinguished scheduled copies from verified recovery and checked access separation.",
  "I checked the flow, responsibilities and evidence. My plan includes only fictional or safely redacted descriptions.",
];
function Flow({ get }: { get: (k: string) => string }) {
  return (
    <figure className="privacyFlow">
      <figcaption>
        <b>
          {get("0-1") || "Service"} ·{" "}
          {get("0-0") || "Select an information set"}
        </b>
      </figcaption>
      {[
        ["Collection", "0-2", "0-3", "0-4"],
        ["Application and storage", "0-5", "1-0"],
        ["People and suppliers", "1-1", "1-2"],
        ["Copies and recovery", "1-3", "1-4"],
        ["Archive and disposal", "2-0", "2-1"],
        ["Concern and safeguard", "2-2", "2-3"],
      ].map(([label, ...keys]) => (
        <div key={label}>
          <ArrowDown size={17} aria-hidden="true" />
          <div>
            <b>{label}</b>
            <p>{keys.map((k) => get(k) || "—").join(" · ")}</p>
          </div>
        </div>
      ))}
    </figure>
  );
}
export function PrivacyLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "privacyLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, ask] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = privacy(data, c),
    prior = dependencies(data, c),
    contacts = communication(data, c);
  const idx = stages.indexOf(id),
    parts = d.groups(id),
    issue = d.issue(id),
    final = id === "dataflow";
  const get = (k: string) => d.get(id, k),
    change = (patch: Record<string, string>) =>
      update((r) => editPrivacy(r, c, id, patch));
  const assets = Array.from(
    { length: prior.count("assets") },
    (_, i) => i,
  ).filter((i) => prior.get("assets", i + "-0") === categories[3]);
  const fill: Record<string, string> = {};
  if (id === "information")
    assets.slice(0, d.count).forEach((n, i) => {
      fill[i + "-0"] = ref("assets", n) + " · " + prior.get("assets", n + "-1");
      for (const [a, b] of [
        [5, 2],
        [6, 5],
        [8, 3],
        [12, 9],
      ])
        fill[i + "-" + a] = prior.get("assets", n + "-" + b);
    });
  if (id === "retention")
    d.sets.forEach((_, i) => {
      for (const [a, b] of [
        [0, 1],
        [2, 6],
        [6, 11],
      ])
        fill[i + "-" + a] = d.get("information", i + "-" + b);
    });
  const selected = d.sets.indexOf(get("0-0"));
  if (final && selected >= 0) {
    const info = (n: number) => d.get("information", selected + "-" + n);
    fill["0-1"] = prior.describe(info(8));
    fill["0-2"] = info(0);
    fill["0-4"] = info(2);
    fill["1-0"] = info(7);
    fill["1-1"] = info(6);
    fill["2-0"] = [1, 3]
      .map((n) => d.get("retention", selected + "-" + n))
      .filter(Boolean)
      .join(" · ");
    fill["2-1"] = d.get("retention", selected + "-4");
    fill["2-2"] = info(12);
    fill["2-4"] = info(5);
  }
  const blanks = Object.fromEntries(
    Object.entries(fill).filter(
      ([k, v]) => v && !get(k).trim() && v.length <= 1200,
    ),
  );
  const plan = () =>
    [
      "Mettle 03 · Private data-protection plan",
      "Fictional learning exercise · Self-review",
      ...stages.flatMap((s, i) => [names[i], d.notes(s)]),
    ].join("\n\n");
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([plan()], { type: "text/plain;charset=utf-8" }),
    );
    link.download = "mettle-private-data-plan.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping analysisLab cyberLab depLab privacyLab"
    >
      <span className="label">
        Required ·{" "}
        {parts.filter((g) => g.items.every((f) => get(f.key).trim())).length} of{" "}
        {parts.length} sections filled
      </span>
      <h3>{title}</h3>
      <p>{help[idx]}</p>
      <p className="muted">
         Never enter real records, identifiers,
        passwords, keys or private incident details.
      </p>

      <div className="mapTile stack">
        <Link
          className="textLink"
          href={
            idx
              ? "/learn/cyber-safety/m5-1#work-information"
              : "/learn/cyber-safety/m1-2#work-assets"
          }
        >
          {idx ? "Information inventory · 5.1" : "Asset register · 1.2"} →
        </Link>
        <details>
          <summary>Review earlier work and reporting routes</summary>
          <div className="whitespace-pre-wrap">
            {[
              ...assets.map((n) => prior.describe(ref("assets", n))),
              contacts.notes("reporting"),
              ...stages.slice(0, idx).map(d.notes),
            ].join("\n\n")}
          </div>
        </details>
        {!final && Object.keys(blanks).length > 0 && (
          <button className="textLink" onClick={() => change(blanks)}>
            Use earlier answers in blank fields
          </button>
        )}
      </div>
      {parts.map(({ title, items }, i) => (
        <details
          className="depRow"
          key={items[0].key}
          open={i === 0 || undefined}
        >
          <summary>
            {id === "information" ? d.describe(i) : title}
            {items.every((f) => get(f.key).trim()) ? " ✓" : ""}
          </summary>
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
                    {options.map((x, n) => (
                      <option value={x} key={x}>
                        {final ? d.describe(n) : x}
                      </option>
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
          {final && i === 0 && selected >= 0 && (
            <div className="mapTile stack">
              <b>{d.describe(selected)}</b>
              <p>
                Recovery owner · {d.get("backups", selected + "-4")} ·{" "}
                {d.get("backups", selected + "-6")}
              </p>
              {Object.keys(blanks).length > 0 && (
                <button className="textLink" onClick={() => change(blanks)}>
                  Use this set in blank fields
                </button>
              )}
              <p>
                Changing the reference keeps your draft. Check that every answer
                still matches the selected set.
              </p>
            </div>
          )}
        </details>
      ))}
      {id === "information" && (
        <div className="flex flex-wrap gap-4">
          <button
            className="textLink"
            disabled={d.count >= 100}
            onClick={() => change({ count: String(d.count + 1) })}
          >
            Add information set
          </button>
          {d.count > 8 && (
            <button
              className="textLink"
              onClick={() => change({ count: String(d.count - 1) })}
            >
              Exclude last set · keep draft
            </button>
          )}
        </div>
      )}
      {id === "minimise" && (
        <div className="mapTile stack">
          <b>
            Proposed summary ·{" "}
            {
              fields.filter(
                (_, i) => get("0-" + i) && get("0-" + i) !== "Remove",
              ).length
            }{" "}
            of 9 fields carried forward
          </b>
          {fields.map((x, i) =>
            get("0-" + i) && get("0-" + i) !== "Remove" ? (
              <p key={x}>
                {x} · {get("0-" + i)}
              </p>
            ) : null,
          )}
          <p>
            Check message text and rare combinations for identifying details
            before sharing.
          </p>
        </div>
      )}
      {!final && id !== "minimise" && (
        <details>
          <summary>Compare entries</summary>
          <div
            className="decisionMatrix"
            role="region"
            tabIndex={0}
            aria-label={title}
          >
            <table
              style={{ minWidth: (parts[0].items.length + 1) * 10 + "rem" }}
            >
              <caption>{names[idx]}</caption>
              <thead>
                <tr>
                  <th scope="col">
                    {id === "sharing" ? "Scenario" : "Information set"}
                  </th>
                  {parts[0].items.map((f) => (
                    <th key={f.key} scope="col">
                      {f.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parts.map((g) => (
                  <tr key={g.title}>
                    <th scope="row">{g.title}</th>
                    {g.items.map((f) => (
                      <td key={f.key}>{get(f.key) || "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
      {final && (
        <>
          <Flow get={get} />
          <details>
            <summary>Preview private plan</summary>
            <div className="whitespace-pre-wrap">{plan()}</div>
          </details>
        </>
      )}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {reviews[idx]}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : show
            ? issue || "Ready to confirm."
            : "Self-review only. This exercise does not establish legal compliance."}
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
          Confirm {names[idx].toLowerCase()}
        </button>
        {final && (
          <button
            className="textLink"
            disabled={!d.passed(id) || !!issue}
            onClick={download}
          >
            <Download size={16} />
            Export private data plan
          </button>
        )}
      </div>
    </section>
  );
}
