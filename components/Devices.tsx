"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  UserRound,
  Laptop,
  Settings,
  Globe as BrowserIcon,
  Wifi,
  Cloud,
  Database,
  House,
  Download,
} from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { dependencies, categories, ref } from "@/lib/dependencies";
import { identity } from "@/lib/identity";
import { cyberData } from "@/lib/cyber";
import {
  deviceData,
  editDevice,
  stages,
  names,
  code,
  devices,
} from "@/lib/devices";

const layers = [
  [
    "User",
    "Verify and report through trusted routes.",
    "Who should receive a suspicious support request?",
  ],
  [
    "Device",
    "Screen lock, encryption, standard use and physical custody.",
    "What happens if the laptop is left on a train?",
  ],
  [
    "Operating system",
    "Updates and a supported version.",
    "Where can the owner confirm the support period?",
  ],
  [
    "Browser or application",
    "Updates, approved extensions and trusted installation.",
    "Does the extension need access to every website?",
  ],
  [
    "Network",
    "Secure router, protected wireless and appropriate separation.",
    "Can visitors reach work equipment?",
  ],
  [
    "Cloud service",
    "MFA, permissions, recovery and activity review.",
    "Who checks for unexpected access?",
  ],
  [
    "Data",
    "Minimum necessary access, backups, encryption and safe disposal.",
    "When was recovery last checked?",
  ],
];
const icons = [UserRound, Laptop, Settings, BrowserIcon, Wifi, Cloud, Database];
const zones = [
  [
    "Personal or household",
    "Personal devices, visitors, smart devices and private accounts.",
  ],
  [
    "Work-managed",
    "Managed device, work account, approved applications and protected files.",
  ],
  [
    "External services",
    "Internet provider, cloud tools, suppliers and customer systems.",
  ],
];
const routes = [
  [
    "Access",
    "Can household devices reach work systems? Verify the guest separation rule.",
  ],
  [
    "Data flow",
    "Which files may leave the managed device? Check approved destinations and permissions.",
  ],
  [
    "Support dependency",
    "Who provides help when connectivity fails? Confirm the trusted contact and fallback route.",
  ],
];
export function DeviceVisual({
  block,
}: {
  block: Extract<Block, { type: "deviceVisual" }>;
}) {
  const [selected, pick] = useState(0),
    path = block.layout === "path";
  return (
    <figure className="panel stack analysisChart deviceFigure">
      <figcaption>
        <span className="label">
          {path
            ? "Follow one file from sign-in to storage"
            : "Check each crossing"}
        </span>
        <h3>{block.title}</h3>
      </figcaption>
      {path ? (
        <div className="devicePath">
          {layers.map(([label, control], i) => {
            const Icon = icons[i];
            return (
              <button
                key={label}
                aria-pressed={selected === i}
                onClick={() => pick(i)}
              >
                <Icon aria-hidden="true" size={22} />
                <span>
                  <b>
                    {i + 1} · {label}
                  </b>
                  {control}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="zoneMap">
          {zones.map(([label, detail], i) => {
            const Icon = [House, Laptop, Cloud][i];
            return (
              <div key={label}>
                <section>
                  <Icon aria-hidden="true" />
                  <div>
                    <h4>{label}</h4>
                    {detail}
                  </div>
                </section>
                <div className="zoneRoutes">
                  {(i === 0 ? [0] : i === 1 ? [1, 2] : []).map((n) => (
                    <button
                      key={n}
                      aria-pressed={selected === n}
                      onClick={() => pick(n)}
                    >
                      <ArrowDown size={18} aria-hidden="true" />
                      {routes[n][0]}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div className="mapTile" aria-live="polite">
        <b>{path ? layers[selected][0] : routes[selected][0]} · Verify</b>
        <p>{path ? layers[selected][2] : routes[selected][1]}</p>
      </div>
    </figure>
  );
}
const help = [
  "Start with a device and an application. Check support and update routes on paper. Record exceptions or state that none are known.",
  "Compare a laptop, phone and removable drive. Record unknowns and explain where a safeguard does not apply.",
  "Describe the fictional workspace, who manages the router and how work can continue if connectivity fails.",
  "Check the purpose, source and permissions of each tool. Choose a decision and document how the team handles warnings.",
  "Walk through a fictional workspace. Consider visitors, paper, loan equipment, travel and disposal. Use descriptions only.",
  "Review the three example devices. Give each gap an owner, evidence or a planned check, and a review date. Explain exclusions. If no exception applies, say so.",
];
const reviews = [
  "I checked official routes, support status and the plan for delayed updates.",
  "I distinguished verified settings from assumptions for each device.",
  "I reviewed boundaries, fallback connectivity and trusted support.",
  "I checked necessity, permissions, approval and the response to unexpected warnings.",
  "I reviewed custody, travel, disposal and follow-up ownership.",
  "I checked each status against evidence and recorded exceptions and safe reporting routes.",
];
export function DeviceLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "deviceLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, ask] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = deviceData(data, c),
    prior = dependencies(data, c),
    accounts = identity(data, c),
    contacts = cyberData(data, c);
  const idx = stages.indexOf(id),
    final = id === "controls",
    parts = d.groups(id),
    issue = d.issue(id);
  const get = (k: string) => d.get(id, k),
    change = (patch: Record<string, string>) =>
      update((r) => editDevice(r, c, id, patch));
  const assets = Array.from(
    { length: prior.count("assets") },
    (_, i) => i,
  ).filter((i) =>
    [categories[1], categories[2]].includes(prior.get("assets", i + "-0")),
  );
  const fill: Record<string, string> = {};
  if (id === "maintenance")
    assets.slice(0, d.count(id)).forEach((n, i) => {
      fill[i + "-0"] = ref("assets", n);
      fill[i + "-1"] = prior.get("assets", n + "-1");
      fill[i + "-2"] = prior.get("assets", n + "-2");
    });
  if (id === "wireless") fill["1-3"] = contacts.get("contacts", "c3");
  if (id === "physical") fill["0-0"] = d.get("wireless", "0-0");
  if (final)
    devices.forEach((_, i) => {
      for (const [a, b] of [
        [3, 1],
        [4, 2],
        [5, 3],
        [7, 4],
        [10, 7],
      ])
        fill[i + "-" + a] = d.get("devices", i + "-" + b);
    });
  const blanks = Object.fromEntries(
    Object.entries(fill).filter(([k, v]) => v && !get(k).trim()),
  );
  function download() {
    const copy = [
      "Mettle 03 · Private device-protection plan",
      "Educational self-review · Fictional or authorised information",
      ...stages.map((s, i) => names[i] + "\n\n" + d.notes(s)),
    ].join("\n\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([copy], { type: "text/plain;charset=utf-8" }),
    );
    link.download = "mettle-private-device-plan.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  const table = id === "devices" || id === "extensions" || final;
  const rows = id === "extensions" || final ? parts.slice(0, -1) : parts;
  return (
    <section
      className="panel stack workbook mapping analysisLab cyberLab depLab deviceLab"
      id={"work-" + id}
    >
      <span className="label">
        Required ·{" "}
        {parts.filter((g) => g.items.every((f) => get(f.key).trim())).length} of{" "}
        {parts.length} sections filled
      </span>
      <h3>{title}</h3>
      <p>{help[idx]}</p>
      <div className="mapTile stack">
        <b>Planning exercise</b>
        <p>
          Use fictional or authorised information. Leave out passwords, recovery
          keys, network keys and private data. No live changes or testing are
          required.
        </p>
        <Link className="textLink" href="/learn/cyber-safety/m2-6#work-access">
          Review account plan · 2.6 →
        </Link>
        <details>
          <summary>Devices, account owners and earlier answers</summary>
          <div className="whitespace-pre-wrap">
            {[
              ...assets.map(
                (n) =>
                  prior.describe(ref("assets", n)) +
                  " · " +
                  prior.get("assets", n + "-2"),
              ),
              ...Array.from(
                { length: accounts.count },
                (_, i) =>
                  accounts.get("recovery", i + "-0") +
                  " · " +
                  accounts.get("access", i + "-1"),
              ),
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
          key={items[0].key}
          className="depRow"
          open={i === 0 || undefined}
        >
          <summary>
            {title}
            {id === "maintenance" && get(i + "-0") && i < rows.length - 1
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
                    rows={2}
                    autoComplete="off"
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
      {(id === "maintenance" || id === "controls") && (
        <div className="flex flex-wrap gap-4">
          <button
            className="textLink"
            disabled={d.count(id) >= 100}
            onClick={() => change({ count: String(d.count(id) + 1) })}
          >
            Add {final ? "device" : "item"}
          </button>
          {d.count(id) > (final ? 3 : 2) && (
            <button
              className="textLink"
              onClick={() => change({ count: String(d.count(id) - 1) })}
            >
              Exclude last entry · keep draft
            </button>
          )}
        </div>
      )}
      {table && (
        <details>
          <summary>Compare entries</summary>
          <div
            className="decisionMatrix"
            tabIndex={0}
            role="region"
            aria-label={title}
          >
            <table
              style={{ minWidth: (rows[0].items.length + 1) * 10 + "rem" }}
            >
              <caption>{names[idx]}</caption>
              <thead>
                <tr>
                  <th scope="col">
                    {id === "extensions" ? "Application" : "Device"}
                  </th>
                  {rows[0].items.map((f) => (
                    <th key={f.key} scope="col">
                      {f.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((g) => (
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
        <details>
          <summary>Preview private plan</summary>
          <div className="whitespace-pre-wrap">
            {stages.map((s, i) => names[i] + "\n" + d.notes(s)).join("\n\n")}
          </div>
        </details>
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
            : "Self-review only. The worksheet does not inspect your devices."}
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
            Export private device plan
          </button>
        )}
      </div>
    </section>
  );
}
