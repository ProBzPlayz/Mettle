"use client";
import { useState } from "react";
import {
  Download,
  Radio,
  FilePenLine,
  PhoneCall,
  ListChecks,
  ArrowUpRight,
  Archive,
  ShieldCheck,
} from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { communication } from "@/lib/communication";
import { cloudData } from "@/lib/cloud";
import { cyberData } from "@/lib/cyber";
import {
  names,
  stages,
  groups,
  editIncident,
  incidentData,
  choices,
  classifications,
  reasons,
  code,
} from "@/lib/incident";
const help = [
  "Classify each statement, rewrite the unsupported claim and list one warning sign per area.",
  "Choose independent routes for the same fictional organisation.",
  "Use the shared folder example above. Mark missing facts as unknown and propose a handover.",
  "Work through five fictional events. Explain each escalation decision and set a time to review it.",
  "Review one fictional near miss. The five cases in your matrix count towards your detection scenarios.",
];
const checks = [
  "I separated observed facts from assumptions.",
  "My backup works if the main mailbox is compromised.",
  "I protected the original information and identified when to stop.",
  "Each event has a route, owner, urgency and review time.",
  "I reviewed the combined plan and assigned follow-up actions.",
];
const steps = [
  "Signal",
  "Record",
  "Report",
  "Triage",
  "Escalate",
  "Preserve",
  "Respond",
];
const tips = [
  "Notice unusual activity without assuming a cause.",
  "Note the time, service and what you saw.",
  "Use a trusted route. Switch channels if it may be compromised.",
  "Consider possible harm and whether it is ongoing.",
  "Bring in the authorised owner promptly.",
  "Protect originals and restrict access throughout.",
  "Follow the approved plan with qualified support.",
];
const icons = [
  Radio,
  FilePenLine,
  PhoneCall,
  ListChecks,
  ArrowUpRight,
  Archive,
  ShieldCheck,
];
export function IncidentVisual({ title }: { title: string }) {
  const [step, set] = useState(0);
  return (
    <figure className="incidentFigure stack">
      <figcaption>{title}</figcaption>
      <div className="incidentSteps">
        {steps.map((x, i) => {
          const Icon = icons[i];
          return (
            <button key={x} aria-pressed={step === i} onClick={() => set(i)}>
              <Icon size={21} aria-hidden="true" />
              {x}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        <strong>
          {step + 1} / 7 · {steps[step]}
        </strong>
        <p>{tips[step]}</p>
      </div>
      <details>
        <summary>Ten signals to watch for</summary>
        <ul>
          {[
            "unexpected MFA prompt",
            "unfamiliar login alert",
            "changed account setting",
            "unusual payment request",
            "missing or altered files",
            "disabled protection",
            "suspicious message",
            "supplier warning",
            "service outage",
            "unexpected application or account",
          ].map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </details>
      <strong>Do not turn a suspicious event into an experiment.</strong>
    </figure>
  );
}
function download(text: string, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  a.download = "mettle-private-" + name + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function IncidentLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "incidentLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, ask] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = incidentData(data, c),
    prior = cyberData(data, c),
    card = communication(data, c).card,
    cloud = cloudData(data, c);
  const idx = stages.indexOf(id),
    parts = groups(id),
    issue = d.issue(id),
    final = id === "nearMiss";
  const get = (k: string) => d.get(id, k),
    change = (patch: Record<string, string>) =>
      update((r) => editIncident(r, c, id, patch));

  const fill: Record<string, string> =
    id === "reporting"
      ? {
          "0-1": card[0][1],
          "0-2": card[4][1],
          "0-0": prior.get("contacts", "c0"),
"0-3": prior.get("contacts","c3"),
          "0-4": prior.get("contacts","c4"),

          "0-6": prior.get("contacts","support1"),
          "0-7": cloud.get("suppliers", "0-5"),
        }
      : {};
  const blanks = Object.fromEntries(
    Object.entries(fill).filter(
      ([k, v]) => v && !get(k).trim() && v.length <= 1200,
    ),
  );

  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping analysisLab cyberLab depLab incidentLab"
    >
      <span className="label">
        Required ·{" "}
        {parts.filter((g) => g.items.every((f) => get(f.key).trim())).length} of{" "}
        {parts.length} sections filled
      </span>
      <h3>{title}</h3>
      <p>{help[idx]}</p>

      <p className="muted">
        Use fictional details only.  Never enter
        real incident records, links, credentials or personal details. This
        exercise sends no report.
      </p>
      <details>
        <summary>Earlier reporting routes and supplier notes</summary>
        <div className="whitespace-pre-wrap">
          {[
            ...card.map((x) => x.join(" · ")),
            cloud.notes("suppliers"),
            ...stages.slice(0, idx).map(d.notes),
          ].join("\n\n")}
        </div>
      </details>
      {Object.keys(blanks).length > 0 && (
        <button className="textLink" onClick={() => change(blanks)}>
          Use earlier answers in blank fields
        </button>
      )}

      {parts.map(({ title, items }, i) => (
        <details
          className="depRow"
          key={items[0].key}
          open={i === 0 || undefined}
        >
          <summary>
            {title}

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
                  <>
                    <select
                      value={get(k)}
                      onChange={(e) => change({ [k]: e.target.value })}
                    >
                      <option value="">Choose…</option>
                      {options.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                    {id === "signals" && get(k) && (
                      <small role="status">
                        {get(k) === choices[classifications[j]]
                          ? "Correct. "
                          : "Try again. "}
                        {reasons[j]}
                      </small>
                    )}
                  </>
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
        </details>
      ))}

      {id === "triage" && (
        <div
          className="decisionMatrix"
          tabIndex={0}
          role="region"
          aria-label="Triage decisions"
        >
          <table>
            <caption>Escalation matrix</caption>
            <thead>
              <tr>
                <th scope="col">Event</th>
                {[5, 4, 6, 7].map((n) => (
                  <th scope="col" key={n}>
                    {parts[0].items[n].label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {parts.map((g, i) => (
                <tr key={g.title}>
                  <th scope="row">{g.title}</th>
                  {[5, 4, 6, 7].map((n) => (
                    <td key={n}>{get(i + "-" + n) || "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {final && (
        <details>
          <summary>Preview private escalation plan</summary>
          <div className="whitespace-pre-wrap">{d.plan()}</div>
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
            onClick={() => download(d.plan(), "escalation-plan")}
          >
            <Download size={16} />
            Export private escalation plan
          </button>
        )}
      </div>
    </section>
  );
}
