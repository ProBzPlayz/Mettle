"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowDown, Download, Plus } from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { cyberData } from "@/lib/cyber";
import {
  assetFields,
  code,
  dependencies,
  editDependency,
  gaps,
  minimum,
  names,
  nodes,
  stages,
  type Register,
} from "@/lib/dependencies";
const layers = [
  [
    "Business service",
    "Deliver an approved client project",
    "Which outcome must still be possible during disruption?",
  ],
  [
    "People and roles",
    "Designer and contractor",
    "Who can approve delivery if the lead is away?",
  ],
  [
    "Accounts and devices",
    "Email, cloud accounts and studio laptops",
    "Is there a verified alternative access route?",
  ],
  [
    "Applications and data",
    "Design files and project messages",
    "Which copy is the approved version?",
  ],
  [
    "Suppliers and infrastructure",
    "Cloud storage and internet provider",
    "What happens if the provider is unavailable?",
  ],
  [
    "Safeguards and recovery",
    "MFA, permissions, version history, backup and recovery contact",
    "When did the studio last verify restoration?",
  ],
];
const sample = [
  "A-001",
  "Account or identity",
  "Project delivery mailbox",
  "Studio lead",
  "S-001 · Deliver client work",
  "Delivery messages",
  "Project team",
  "Mail provider",
  "Essential for approval",
  "MFA enabled",
  "Is recovery access current?",
  "15 March 2027",
];
export function DependencyVisual({
  block,
}: {
  block: Extract<Block, { type: "dependencyVisual" }>;
}) {
  const [selected, set] = useState(0),
    chain = block.layout === "layers";
  return (
    <figure className="panel stack analysisChart depVisual">
      <figcaption>
        <span className="label">Fictional design studio</span>
        <h3>{block.title}</h3>
      </figcaption>
      {chain ? (
        <>
          <div className="depFlow">
            {layers.map(([label, value], i) => (
              <div key={label}>
                {i > 0 && <ArrowDown size={18} aria-hidden="true" />}
                <button aria-pressed={selected === i} onClick={() => set(i)}>
                  <b>
                    0{i + 1} · {label}
                  </b>
                  <span>{value}</span>
                </button>
              </div>
            ))}
          </div>
          <div className="mapTile" aria-live="polite">
            <b>Check this dependency</b>
            <p>{layers[selected][2]}</p>
          </div>
        </>
      ) : (
        <>
          <div className="depGrid">
            {["Asset ID", ...assetFields].map((label, i) => (
              <div key={label}>
                <span>{label}</span>
                <b>{sample[i]}</b>
              </div>
            ))}
          </div>
          <p>
            Use an identifier and a description. Do not use a secret as an
            identifier.
          </p>
        </>
      )}
    </figure>
  );
}
const help = [
  "Start with delivery, communication or revenue, and support or recovery. Use a distinct name for each service.",
  "Use fictional or synthetic entries only. Cover all five categories and choose the main service each asset supports. Record unknowns explicitly.",
  "Choose a service and name each connected role or dependency. Describe how it relates to that service, then mark any concerns. The diagram updates as you work.",
  "Choose at least eight different items. Explain the impact and justify each label. Select the main property at risk.",
  "Update each baseline area. If none applies, explain why. Set a verifiable target for each priority. Owners, actions and dates come from lesson 1.4.",
];
const checks = [
  "I checked the three service types, their owners and recovery needs.",
  "I reviewed all five categories and used fictional or synthetic entries without secrets.",
  "I checked all nine connections for gaps and single points of dependency.",
  "I checked each rationale, owner, action and review date.",
  "I checked the evidence, dependencies and protection of the inventory. This private exercise contains no secrets or unauthorised data.",
];
export function DependencyLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "dependencyLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, ask] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = dependencies(data, c),
    prior = cyberData(data, c),
    idx = stages.indexOf(id);
  const parts = d.groups(id),
    get = (k: string) => d.get(id, k),
    change = (patch: Record<string, string>) =>
      update((r) => editDependency(r, c, id, patch));
  const register =
    id === "services" || id === "assets" || id === "priorities" ? id : null;
  const final = id === "targets",
    issue = d.issue(id);
  const done = (i: number) =>
    parts[i].items.every((x) => get(x.key).trim()) &&
    !(
      id === "trust" &&
      get(i + "-2") === "Flag for review" &&
      !d.flagged(i).length
    );
  const trust = (i: number, k: number) => d.get("trust", i + "-" + k);
  const target = (i: number, j: number) => d.get("priorities", i - 1 + "-" + j);
  const selectedService = Number(trust(0, 0).slice(2)) - 1;
  const fill: Record<string, string> = {};
  if (id === "trust" && selectedService >= 0) {
    fill["1-0"] = d.get("services", selectedService + "-10");
    fill["2-0"] = d.get("services", selectedService + "-2");
    fill["9-0"] = prior.get("contacts", "c1");
  }
  if (final)
    for (const [i, label] of [
      "Known",
      "Unknown",
      "Protected",
      "Unassigned",
      "Overdue",
    ].entries()) {
      fill["0-" + i] = Array.from({ length: 5 }, (_, j) =>
        prior.get("baseline", "state" + j) === label
          ? prior.get("baseline", "line" + j)
          : "",
      )
        .filter(Boolean)
        .join("\n");
    }
  const blanks = Object.fromEntries(
    Object.entries(fill)
      .filter(([k, v]) => v && !get(k).trim())
      .map(([k, v]) => [k, v.slice(0, 1200)]),
  );
  function download() {
    const copy = [
      "Mettle 03 · Private learning exercise",
      "Fictional or redacted information only",
      prior.notes("baseline"),
      ...stages.slice(0, idx + 1).flatMap((s, i) => [names[i], d.notes(s)]),
    ].join("\n\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([copy], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "mettle-private-" + id + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function adjust(reg: Register, delta: number) {
    change({ count: String(d.count(reg) + delta) });
  }
  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping analysisLab cyberLab depLab"
    >
      <span className="label">
        Required · {parts.filter((_, i) => done(i)).length} of {parts.length}{" "}
        sections filled
      </span>
      <h3>{title}</h3>
      <p>{help[idx]}</p>
      <p className="muted">
         Use safe labels only. Never enter
        credentials, recovery codes or private records.
      </p>
      <div className="mapTile stack">
        <Link
          className="textLink"
          href="/learn/cyber-safety/m0-4#work-baseline"
        >
          Your starting scenario · 0.4 →
        </Link>
        <b>{prior.get("baseline", "context0")}</b>
        {idx > 0 && (
          <Link
            className="textLink"
            href={"/learn/cyber-safety/m1-" + idx + "#work-" + stages[idx - 1]}
          >
            {names[idx - 1]} · 1.{idx} →
          </Link>
        )}
        <details>
          <summary>Review earlier work</summary>
          <div className="whitespace-pre-wrap">
            {[
              prior.notes("baseline"),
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

      {parts.map(({ title, items }, i) => {
        const ref = get(i + "-0"),
          assetIndex = Number(ref.slice(2)) - 1;
        const flag =
          id === "trust" && i > 0 && get(i + "-2") === "Flag for review";
        const label =
          id === "assets"
            ? get(i + "-1")
            : id === "priorities"
              ? d.describe(ref)
              : final
                ? ""
                : ref;
        return (
          <details className="depRow" key={i} open={i === 0 || undefined}>
            <summary>
              {title}
              {label && " · " + label.slice(0, 48)}
              {done(i) && " ✓"}
            </summary>
            {final && i > 0 && (
              <p className="mapTile">
                {target(i, 7)} · {target(i, 6)} · {target(i, 8)}
              </p>
            )}
            {id === "priorities" && ref && (
              <div className="mapTile stack">
                {ref.startsWith("A-") ? (
                  <>
                    <p>
                      Owner · {d.get("assets", assetIndex + "-2")}
                      <br />
                      Safeguard · {d.get("assets", assetIndex + "-8")}
                      <br />
                      Open question · {d.get("assets", assetIndex + "-9")}
                    </p>
                    <button
                      className="textLink"
                      onClick={() =>
                        change(
                          Object.fromEntries(
                            [
                              [3, 8],
                              [4, 9],
                              [6, 2],
                              [8, 10],
                            ]
                              .filter(([a]) => !get(i + "-" + a))
                              .map(([a, b]) => [
                                i + "-" + a,
                                d.get("assets", assetIndex + "-" + b),
                              ]),
                          ),
                        )
                      }
                    >
                      Use asset details in blank fields
                    </button>
                  </>
                ) : (
                  <p>
                    Owner · {d.get("services", assetIndex + "-10")}
                    <br />
                    Impact · {d.get("services", assetIndex + "-7")}
                  </p>
                )}
              </div>
            )}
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
                        <option key={x} value={x}>
                          {d.describe(x)}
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
                      value={get(k)}
                      rows={2}
                      maxLength={1200}
                      onChange={(e) => change({ [k]: e.target.value })}
                    />
                  )}
                </label>
              ))}
            </div>
            {flag && (
              <fieldset>
                <legend>Circle each concern</legend>
                {gaps.map((gap, j) => {
                  const k = i + "-flag" + j;
                  return (
                    <label className="mapVerify" key={gap}>
                      <input
                        type="checkbox"
                        checked={get(k) === "yes"}
                        onChange={(e) =>
                          change({ [k]: e.target.checked ? "yes" : "" })
                        }
                      />
                      {gap}
                    </label>
                  );
                })}
              </fieldset>
            )}
          </details>
        );
      })}
      {register && (
        <div className="flex flex-wrap gap-4">
          <button
            className="textLink"
            disabled={parts.length >= 100}
            onClick={() => adjust(register, 1)}
          >
            <Plus size={16} />
            Add{" "}
            {id === "assets"
              ? "asset"
              : id === "services"
                ? "service"
                : "priority"}
          </button>
          {parts.length > minimum[register] && (
            <button className="textLink" onClick={() => adjust(register, -1)}>
              Exclude last row · keep draft
            </button>
          )}
        </div>
      )}
      {id === "trust" && (
        <figure className="depMap">
          <figcaption>
            {d.describe(trust(0, 0)) || "Choose a service"}
          </figcaption>
          {nodes.map((node, i) => {
            const n = i + 1,
              flag = trust(n, 2) === "Flag for review";
            return (
              <div key={node} className={flag ? "flagged" : ""}>
                <span>{trust(n, 1) || "Relationship"}</span>
                <div>
                  <b>{node}</b>
                  <p>{trust(n, 0) || "—"}</p>
                  {flag && (
                    <strong>
                      Review · {d.flagged(n).join(", ") || "Choose concerns"}
                    </strong>
                  )}
                </div>
              </div>
            );
          })}
        </figure>
      )}
      {register && (
        <details>
          <summary>Preview {names[idx].toLowerCase()}</summary>
          <div
            className="decisionMatrix"
            tabIndex={0}
            role="region"
            aria-label={title}
          >
            <table style={{ minWidth: parts[0].items.length * 10 + "rem" }}>
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  {parts[0].items.map((x) => (
                    <th scope="col" key={x.key}>
                      {x.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parts.map((p) => (
                  <tr key={p.title}>
                    <th scope="row">{p.title}</th>
                    {p.items.map((x) => (
                      <td key={x.key}>{get(x.key) || "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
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
            : "Self-review only. Keep the inventory private."}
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
        <button
          className="textLink"
          disabled={!d.passed(id) || !!issue}
          onClick={download}
        >
          <Download size={16} />
          {final ? "Export private map" : "Export progress"}
        </button>
      </div>
    </section>
  );
}
