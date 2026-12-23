"use client";
import { useState } from "react";
import Link from "next/link";
import { Cloud, Building2, Download, Unplug } from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { dependencies, categories, ref } from "@/lib/dependencies";
import { privacy } from "@/lib/privacy";
import { deviceData } from "@/lib/devices";
import {
  cloudData,
  editCloud,
  stages,
  groups,
  services,
  duties,
  code,
  names,
  owners,
} from "@/lib/cloud";
const rows = [
  [
    "Data-centre facilities and some underlying infrastructure",
    "Accounts, passwords, MFA, roles, and recovery",
  ],
  [
    "Parts of platform availability",
    "Data classification, sharing, retention, and backups",
  ],
  [
    "Some physical and technical controls",
    "Devices, browsers, network access, and user behaviour",
  ],
  [
    "Service operations within the contract",
    "Configuration, integrations, suppliers, and incident contacts",
  ],
];
const questions = [
  "Who reviews administrator access and backup ownership?",
  "Does the service agreement cover restoration of a deleted customer file?",
  "Who verifies that a contractor’s laptop is approved for work?",
  "Who can reach support if the usual administrator is unavailable?",
];
export function CloudVisual({ title }: { title: string }) {
  const [active, pick] = useState(0);
  return (
    <figure className="panel stack cloudFigure">
      <figcaption>
        <span className="label">Compare both sides of each handoff</span>
        <h3>{title}</h3>
      </figcaption>
      <div className="cloudSplit">
        <div className="cloudHead">
          <b>
            <Cloud aria-hidden="true" />
            Provider may manage
          </b>
          <b>
            <Building2 aria-hidden="true" />
            Customer usually manages
          </b>
        </div>
        {rows.map(([provider, customer], i) => (
          <button
            key={provider}
            aria-pressed={i === active}
            onClick={() => pick(i)}
          >
            <span>{provider}</span>
            <span>{customer}</span>
          </button>
        ))}
      </div>
      <div className="mapTile" aria-live="polite">
        <b>What to verify</b>
        <p>{questions[active]}</p>
      </div>
      <p>
        The boundary varies by service model and contract. Check the provider’s
        current documentation.
      </p>
    </figure>
  );
}
const help = [
  "Assign all seven duties for each fictional service. Give the assumption or provider reference behind every choice. For unknowns, record what needs checking.",
  "Review one fictional service. Distinguish verified settings from assumptions and document what remains open.",
  "Review two different suppliers and a contractor. Give each supplier an independent fallback contact. Use role names and placeholders only.",
  "Review a remote-work dependency and an AI or connected tool separately. Include permissions, retention, human oversight and how to revoke access.",
  "Create three cards for distinct critical services or suppliers. Rehearse the response on paper and record the exit arrangements. Keep live services running.",
];
const checks = [
  "I recorded the basis for each assignment and identified unresolved responsibilities.",
  "I checked administration, external access, integrations, recovery and renewal ownership.",
  "I checked supplier contacts, access scope, end dates and offboarding.",
  "I checked approved uses, limits, review and disconnection for both tools.",
  "I reviewed all three cards for independent support routes, workarounds, communication and exit.",
];
function download(text: string, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  a.download = "mettle-private-" + name + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function CloudLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "cloudLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, ask] = useState(false),
    [card, choose] = useState(0);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = cloudData(data, c),
    prior = dependencies(data, c),
    info = privacy(data, c),
    devices = deviceData(data, c);
  const idx = stages.indexOf(id),
    parts = groups(id),
    issue = d.issue(id),
    final = id === "continuity";
  const get = (k: string) => d.get(id, k),
    change = (patch: Record<string, string>) =>
      update((r) => editCloud(r, c, id, patch));
  const flow = (key: string) => info.get("dataflow", key);
  const assets = Array.from(
    { length: prior.count("assets") },
    (_, i) => i,
  ).filter((i) =>
    [categories[2], categories[4]].includes(prior.get("assets", i + "-0")),
  );
  const fill: Record<string, string> = {};
  if (id === "settings") {
    fill["0-0"] = flow("0-5");
    fill["0-1"] = flow("0-1");
    fill["0-2"] = flow("2-4");
    fill["0-14"] = flow("2-2");
  }
  if (id === "suppliers") {
    const listed = assets.filter(
      (i) => prior.get("assets", i + "-0") === categories[4],
    );
    listed.slice(0, 2).forEach((n, i) => {
      for (const [dest, src] of [
        [0, 1],
        [1, 3],
        [2, 4],
        [4, 2],
        [12, 9],
      ])
        fill[i + "-" + dest] = prior.get("assets", n + "-" + src);
    });
  }
  if (id === "remote") {
    fill["0-4"] = devices.get("wireless", "0-1");
    fill["0-11"] = devices.get("wireless", "1-2");
    fill["0-12"] = devices.get("wireless", "1-4");
    fill["1-7"] = flow("3-4");
  }
  if (final) {
    for (const i of [0, 1])
      for (const [dest, src] of [
        [0, 0],
        [1, 1],
        [3, 5],
        [4, 6],
        [5, 4],
        [7, 2],
        [8, 7],
        [11, 13],
        [12, 10],
      ])
        fill[i + "-" + dest] = d.get("suppliers", i + "-" + src);
    for (const [dest, src] of [
      [0, 0],
      [1, 1],
      [3, 13],
      [5, 2],
      [8, 10],
    ])
      fill["2-" + dest] = d.get("settings", "0-" + src);
  }
  const blanks = Object.fromEntries(
    Object.entries(fill).filter(
      ([k, v]) => v && !get(k).trim() && v.length <= 1200,
    ),
  );
  const boundary = id === "boundary";
  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping analysisLab cyberLab depLab cloudLab"
    >
      <span className="label">
        Required ·{" "}
        {parts.filter((g) => g.items.every((f) => get(f.key).trim())).length} of{" "}
        {parts.length} sections filled
      </span>
      <h3>{title}</h3>
      <p>{help[idx]}</p>
      <p className="muted">
         Leave out tenant IDs, credentials, keys,
        personal contacts and private records.
      </p>
      <div className="mapTile stack">
        <Link
          className="textLink"
          href="/learn/cyber-safety/m5-6#work-dataflow"
        >
          Review data flow and privacy · 5.6 →
        </Link>
        <details>
          <summary>Cloud assets, suppliers and earlier answers</summary>
          <div className="whitespace-pre-wrap">
            {[
              ...assets.map((n) => prior.describe(ref("assets", n))),
              info.notes("dataflow"),
              ...stages.slice(0, idx).map(d.notes),
            ].join("\n\n")}
          </div>
        </details>
        {Object.keys(blanks).length > 0 && (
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
            {title}
            {((final && i < 3) || (id === "suppliers" && i < 2)) &&
            get(i + "-0")
              ? " · " + get(i + "-0")
              : ""}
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
                    aria-label={
                      boundary ? items[j - 1].label + " · " + label : undefined
                    }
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
        </details>
      ))}
      {boundary && (
        <>
          <div
            className="decisionMatrix"
            tabIndex={0}
            role="region"
            aria-label="Shared responsibility across services"
          >
            <table>
              <caption>Responsibility by service</caption>
              <thead>
                <tr>
                  <th scope="col">Duty</th>
                  {services.map((s) => (
                    <th key={s} scope="col">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {duties.map((x, i) => (
                  <tr key={x}>
                    <th scope="row">{x}</th>
                    {services.map((s, j) => (
                      <td key={s}>{get(j + "-" + 2 * i) || "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            {
              parts
                .flatMap((g) => g.items)
                .filter((f) => get(f.key) === owners[3]).length
            }{" "}
            assignments marked for review
          </p>
        </>
      )}
      {final && (
        <>
          <div className="outagePanel stack">
            <span className="label">
              Tabletop exercise · Service unavailable
            </span>
            <div className="flex flex-wrap gap-2">
              {[0, 1, 2].map((n) => (
                <button
                  className="textLink"
                  key={n}
                  aria-pressed={card === n}
                  onClick={() => choose(n)}
                >
                  Card {n + 1}
                </button>
              ))}
            </div>
            <h4>
              <Unplug size={19} aria-hidden="true" />{" "}
              {get(card + "-0") || "Service " + (card + 1)}
            </h4>
            <dl>
              {parts[card].items.slice(1).map((f) => (
                <div key={f.key}>
                  <dt>{f.label}</dt>
                  <dd>{get(f.key) || "Not recorded"}</dd>
                </div>
              ))}
            </dl>
            <button
              className="textLink"
              disabled={!d.passed(id) || !!issue}
              onClick={() =>
                download(d.section(id)[card], "failure-card-" + (card + 1))
              }
            >
              <Download size={16} />
              Download card {card + 1}
            </button>
          </div>
          <details>
            <summary>Preview private cloud review</summary>
            <div className="whitespace-pre-wrap">{d.plan()}</div>
          </details>
        </>
      )}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {checks[idx]}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : show
            ? issue || "Ready to confirm."
            : "Self-review only. No live services are accessed."}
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
            onClick={() => download(d.plan(), "cloud-review")}
          >
            <Download size={16} />
            Export private cloud review
          </button>
        )}
      </div>
    </section>
  );
}
