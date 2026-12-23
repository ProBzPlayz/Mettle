"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Pause,
  Search,
  PhoneCall,
  ShieldCheck,
  Flag,
  BookOpen,
  Download,
  Mail,
  MessageCircle,
  Phone,
} from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { cyberData } from "@/lib/cyber";
import { deviceData } from "@/lib/devices";
import {
  communication,
  editCommunication,
  stages,
  names,
  code,
  groups,
  sequence,
  channels,
  samples,
  requests,
  stop,
  record,
  avoid,
  cardHtml,
} from "@/lib/communication";
const path = [
  [
    "Pause",
    "Put the request on hold. An urgent deadline does not remove the need for checks.",
  ],
  [
    "Inspect context",
    "What changed? Consider the action, source, destination and consequence together.",
  ],
  [
    "Verify independently",
    "Use an established contact from your records or an approved support route.",
  ],
  [
    "Act only if confirmed",
    "Follow the usual approval process. Leave an unresolved request on hold.",
  ],
  [
    "Report",
    "Raise concerns immediately through a trusted route, even if you already acted.",
  ],
  [
    "Learn",
    "Review what helped, what was confusing and who will improve the process.",
  ],
];
const icons = [Pause, Search, PhoneCall, ShieldCheck, Flag, BookOpen];
export function PauseVisual({ title }: { title: string }) {
  const [active, pick] = useState(0);
  return (
    <figure className="panel stack analysisChart pauseFigure">
      <figcaption>
        <span className="label">Choose a step</span>
        <h3>{title}</h3>
      </figcaption>
      <div className="pauseSteps">
        {path.map(([name], i) => {
          const Icon = icons[i];
          return (
            <button
              key={name}
              aria-pressed={i === active}
              onClick={() => pick(i)}
            >
              <Icon size={19} aria-hidden="true" />
              <b>
                {i + 1} · {name}
              </b>
            </button>
          );
        })}
      </div>
      <div className="mapTile" aria-live="polite">
        <b>{path[active][0]}</b>
        <p>{path[active][1]}</p>
      </div>
      <div className="pauseStop">
        <b>Report concerns at any step</b>
        <ul>
          {[
            "Do not click to test",
            "Do not reply to verify",
            "Do not call the message’s number",
            "Do not hide a mistake",
          ].map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
const feedback = [
  "First, prevent money from moving.",
  "Find a route that predates the email. Do not rely on a reply or a new phone number.",
  "Check the requested change with someone authorised to confirm it.",
  "Independent confirmation still requires internal approval.",
  "Keep a record of the checks and unresolved concerns.",
];
export function PaymentSequence({
  block,
  base,
}: {
  block: Extract<Block, { type: "paymentSequence" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [wrong, setWrong] = useState(false);
  const key = base + ":" + block.id,
    passed = data.passed.includes(key),
    n = passed
      ? 5
      : Math.min(4, Math.max(0, parseInt(data.entries?.[key] || "0") || 0));
  function choose(i: number) {
    setWrong(i !== n);
    if (i !== n) return;
    update((r) => ({
      ...r,
      entries: { ...r.entries, [key]: String(n + 1) },
      passed: n === 4 ? [...new Set([...r.passed, key])] : r.passed,
    }));
  }
  return (
    <section className="panel stack paymentLab" id="work-supplier">
      <span className="label">Fictional scenario · Required</span>
      <h3>{block.title}</h3>
      <p>{block.prompt}</p>
      {n > 0 && (
        <ol className="mapTile">
          {sequence.slice(0, n).map((x, i) => (
            <li key={x}>
              {i + 1}. {x}
            </li>
          ))}
        </ol>
      )}
      <p role="status">
        {passed
          ? "Sequence complete. Keep payment on hold if anything remains unresolved."
          : wrong
            ? feedback[n]
            : "Choose step " + (n + 1) + " of 5."}
      </p>
      {[3, 1, 4, 0, 2]
        .filter((i) => i >= n)
        .map((i) => (
          <button key={i} onClick={() => choose(i)}>
            {sequence[i]}
          </button>
        ))}
    </section>
  );
}
const help = [
  "Identify the pressure, requested action and one safe verification step for each request. These are clues. A single clue cannot establish intent.",
  "Review the three fictional examples without replying, opening files or visiting links. Consider what could happen if the request were followed.",
  "Set a verification rule for each action. Use an independent route, identify who can approve the change and state when to stop.",
  "Make a one-page card with short fictional contacts or approved placeholders. Include a separate route for outages. Keep entries under 91 characters.",
  "Plan how the team will handle near misses and mistakes. For each exposure, give the immediate action, reporting route and follow-up. Identify an owner, evidence and a review date.",
];
const reviews = [
  "I considered the requested action and consequence as well as the wording.",
  "I reviewed all three channels without using live suspicious content.",
  "I checked that verification is independent and approvals are appropriate.",
  "I reviewed the card and used safe contact placeholders only.",
  "I checked the routes against the reporting card and assigned follow-up without blaming the reporter.",
];
function download(content: string, card: boolean) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], {
      type: card ? "text/html;charset=utf-8" : "text/plain;charset=utf-8",
    }),
  );
  a.download = card
    ? "mettle-reporting-card.html"
    : "mettle-private-communication-plan.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function CommunicationLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "communicationLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, ask] = useState(false);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = communication(data, c),
    contacts = cyberData(data, c),
    devices = deviceData(data, c);
  const idx = stages.indexOf(id),
    parts = groups(id),
    issue = d.issue(id),
    card = id === "reporting",
    final = id === "culture";
  const get = (k: string) => d.get(id, k),
    change = (patch: Record<string, string>) =>
      update((r) => editCommunication(r, c, id, patch));
  const fill: Record<string, string> = {};
  if (id === "messages")
    samples.forEach((n, i) => {
      fill[i + "-0"] = d.get("pressure", n + "-1");
      fill[i + "-2"] = d.get("pressure", n + "-0");
      fill[i + "-5"] = d.get("pressure", n + "-2");
    });
  if (card) {
    fill["0-1"] = contacts.get("contacts", "c3");
    fill["0-3"] = devices.get("controls", "100-1");
    fill["0-4"] = contacts.get("contacts", "support3");
    fill["0-6"] = contacts.get("contacts", "c1");
  }
  if (final) {
    fill["0-0"] = d.card[0][1];
    fill["0-1"] = d.card[4][1];
    fill["0-5"] = d.card[6][1];
  }
  const blanks = Object.fromEntries(
    Object.entries(fill).filter(
      ([k, v]) => v && !get(k).trim() && (!card || v.length <= 90),
    ),
  );
  const plan = () =>
    [
      "Mettle 03 · Private safe-communication plan",
      "Fictional training material",
      ...path.map((x) => x.join(" · ")),
      ...stages.flatMap((s, i) => [names[i], d.notes(s)]),
      "Supplier payment verification",
      ...sequence,
    ].join("\n\n");

  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping analysisLab cyberLab depLab communicationLab"
    >
      <span className="label">
        Required ·{" "}
        {parts.filter((g) => g.items.every((f) => get(f.key).trim())).length} of{" "}
        {parts.length} sections filled
      </span>
      <h3>{title}</h3>
      <p>{help[idx]}</p>
      <p className="muted">
         Use fictional examples only. Leave out real
        contact details, links, credentials and private incident information.
      </p>
      <div className="mapTile stack">
        <Link
          className="textLink"
          href="/learn/cyber-safety/m3-6#work-controls"
        >
          Review incident routes · 3.6 →
        </Link>
        <details>
          <summary>Earlier contacts and decisions</summary>
          <div className="whitespace-pre-wrap">
            {[
              contacts.notes("contacts"),
              devices.get("controls", "100-0"),
              devices.get("controls", "100-1"),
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
        const Icon = [Mail, MessageCircle, Phone][i];
        return (
          <details className="depRow" key={title} open={i === 0 || undefined}>
            <summary>
              {id === "messages" ? channels[i] : title}
              {items.every((f) => get(f.key).trim()) ? " ✓" : ""}
            </summary>
            {id === "messages" && (
              <div className="mockNote">
                <Icon size={20} aria-hidden="true" />
                <div>
                  <span className="label">Static training example</span>
                  <p>{requests[samples[i]]}</p>
                </div>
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
                      maxLength={card ? 90 : 1200}
                      value={get(k)}
                      onChange={(e) => change({ [k]: e.target.value })}
                    />
                  )}
                </label>
              ))}
            </div>
          </details>
        );
      })}
      {id === "verification" && (
        <details>
          <summary>Compare verification rules</summary>
          <div
            className="decisionMatrix"
            role="region"
            aria-label="Verification rules"
            tabIndex={0}
          >
            <table>
              <caption>High-risk actions</caption>
              <thead>
                <tr>
                  <th scope="col">Action</th>
                  {parts[0].items.map((f) => (
                    <th scope="col" key={f.key}>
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
      {card && (
        <div className="reportCard stack">
          <span className="label">Training card · Print preview</span>
          <h4>Pause and report</h4>
          <p>{stop}</p>
          <dl>
            {d.card.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value || "—"}</dd>
              </div>
            ))}
          </dl>
          <p>{record}</p>
          <div className="pauseStop">{avoid}</div>
        </div>
      )}
      {final && (
        <details>
          <summary>Preview communication plan</summary>
          <div className="whitespace-pre-wrap">{plan()}</div>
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
            : "Self-review only. Nothing is sent or reported from this exercise."}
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
        {(card || final) && (
          <button
            className="textLink"
            disabled={!d.passed(id) || !!issue}
            onClick={() => download(card ? cardHtml(d.card) : plan(), card)}
          >
            <Download size={16} />
            {card
              ? "Download printable card"
              : "Export private communication plan"}
          </button>
        )}
      </div>
    </section>
  );
}
