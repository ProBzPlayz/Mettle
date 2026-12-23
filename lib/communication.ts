import { reopenPrivacy } from "./privacy";
import type { RecordState } from "./progress";
export const stages = [
  "pressure",
  "messages",
  "verification",
  "reporting",
  "culture",
] as const;
export type Stage = (typeof stages)[number];
export const names = [
  "Pressure patterns",
  "Static message reviews",
  "Verification rules",
  "One-page reporting card",
  "Safe communication culture",
];
export const requests = [
  "“Your storage account will be deleted in 30 minutes. Sign in here.”",
  "“I am travelling and cannot answer calls. Buy the vouchers now.”",
  "“Please send the complete staff list to this new address.”",
  "“Install this support application so I can fix your invoice issue.”",
  "“We usually pay to this account, but today use this different one.”",
];
export const sequence = [
  "Pause the payment.",
  "Use a known supplier contact route from existing records.",
  "Confirm the change with an authorised supplier contact.",
  "Use the organisation’s approval process.",
  "Record the verification and any unresolved concern.",
];
export const channels = [
  "M-01 · Email",
  "M-02 · Team chat",
  "M-03 · Phone transcript",
];
export const samples = [0, 1, 3];
export const actions = [
  "Payment-detail change",
  "Administrator access",
  "Sensitive data transfer",
  "Account recovery",
  "Remote-support request",
];
const culture = [
  "Our trusted reporting route is",
  "Our backup reporting route is",
  "A person may pause a high-risk request when",
  "The independent verification method is",
  "A person who made a mistake should first",
  "The response owner is",
  "Near misses are reviewed by",
  "The review asks",
  "The next culture improvement is",
  "Review date",
];
export const cardFields = [
  "Trusted reporting route",
  "Credentials entered or MFA approved",
  "Money or sensitive information sent",
  "Device or file affected",
  "Backup route if the main system is unavailable",
  "Last reviewed",
  "Owner",
];
export const stop =
  "Pause the request. Stop interacting and report immediately, even if you have already acted.";
export const record =
  "Record what happened, when and what you did. Preserve relevant details and follow authorised guidance.";
export const avoid =
  "Do not reply to the suspicious source, investigate beyond your authority or publicly accuse anyone.";
export const code = (c: string, id: Stage) =>
  c + ":m4-" + (stages.indexOf(id) + 1) + ":" + id;
export function reopenCommunication(
  r: RecordState,
  c: string,
  id: Stage = "pressure",
) {
  const entries = { ...r.entries },
    keys = stages.slice(stages.indexOf(id)).map((x) => code(c, x));
  for (const k of keys) entries[k + ":review"] = "";
  return reopenPrivacy(
    { ...r, entries, passed: r.passed.filter((x) => !keys.includes(x)) },
    c,
  );
}
export function editCommunication(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const next = reopenCommunication(r, c, id);
  for (const [k, v] of Object.entries(patch))
    next.entries[code(c, id) + ":" + k] = v;
  return next;
}
export function groups(id: Stage) {
  function row(
    title: string,
    i: number,
    labels: string[],
    date = -1,
    options: Record<number, string[]> = {},
  ) {
    return {
      title,
      items: labels.map((label, j) => ({
        label,
        key: i + "-" + j,
        options: options[j],
        date: j === date,
      })),
    };
  }
  switch (id) {
    case "pressure":
      return requests.map((s, i) =>
        row(s, i, [
          "Pressure pattern",
          "Risky action",
          "Safe verification step",
        ]),
      );
    case "messages":
      return channels.map((s, i) =>
        row(
          s + " · " + requests[samples[i]],
          i,
          [
            "Requested action",
            "Potential consequence",
            "Pressure pattern",
            "Expected or unexpected?",
            "High-risk elements",
            "Independent verification route",
            "Safe immediate action",
            "Reporting route",
          ],
          -1,
          { 3: ["Expected", "Unexpected", "Unclear"] },
        ),
      );
    case "verification":
      return actions.map((s, i) =>
        row(s, i, [
          "Independent route",
          "Second approver or justified alternative",
          "Evidence of verification",
          "Stop condition",
        ]),
      );
    case "reporting":
      return [row("Where to report", 0, cardFields, 5)];
    case "culture":
      return [
        row("Reporting and verification", 0, culture.slice(0, 6)),
        row(
          "Near misses and improvement",
          1,
          [
            ...culture.slice(6),
            "How will you record what prevented harm and what remains confusing?",
            "Evidence of improvement",
            "Dependencies or support needed",
            "Awareness expectations for staff, contractors and collaborators",
          ],
          3,
        ),
        row("After a mistake", 2, [
          "Link clicked or file opened",
          "Credentials entered",
          "MFA prompt approved",
          "Information disclosed",
          "Payment sent",
        ]),
      ];
  }
}
export function communication(r: RecordState, c: string) {
  const get = (id: Stage, k: string) =>
    r.entries?.[code(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(code(c, id));
  function issue(id: Stage) {
    if (!r.passed.includes(c + ":m3-6:controls"))
      return "Confirm the device-control register in 3.6.";
    const earlier = stages.slice(0, stages.indexOf(id)).find((s) => !passed(s));
    if (earlier) return "Confirm " + names[stages.indexOf(earlier)] + " first.";
    if (stages.indexOf(id) >= 2 && !r.passed.includes(c + ":m4-3:supplier"))
      return "Complete the supplier payment sequence in 4.3.";
    for (const g of groups(id))
      for (const f of g.items) {
        const v = get(id, f.key);
        if (
          !v.trim() ||
          (f.options && !f.options.includes(v)) ||
          (f.date && !/^\d{4}-\d\d-\d\d$/.test(v))
        )
          return g.title + " · Complete “" + f.label + "”.";
      }
    if (
      (id === "reporting" || id === "culture") &&
      get(id, "0-0").trim().toLowerCase() ===
        get(id, id === "reporting" ? "0-4" : "0-1")
          .trim()
          .toLowerCase()
    )
      return "Choose a backup route independent of the main one.";
    return get(id, "review") === "yes"
      ? ""
      : "Review your work and tick the confirmation.";
  }
  const card = cardFields.map((label, i) => [
    label,
    get("reporting", "0-" + i),
  ]);
  const notes = (id: Stage) =>
    id === "reporting"
      ? [stop, ...card.map((x) => x.join(" · ")), record, avoid].join("\n")
      : groups(id)
          .map((g) =>
            [
              g.title,
              ...g.items.map((f) => f.label + " · " + (get(id, f.key) || "—")),
            ].join("\n"),
          )
          .join("\n\n");
  return { get, passed, issue, notes, card };
}
export function cardHtml(card: string[][]) {
  const escape = (value: string) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  return [
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;"><title>Mettle · Reporting card</title><style>@page{margin:15mm}body{max-width:680px;margin:auto;padding:12px;font:11pt/1.35 system-ui;color:#153830;overflow-wrap:anywhere}h1{font-size:21pt}dt{font-weight:700;border-top:1px solid #9cb9ae;padding-top:6px}dd{margin:2px 0 8px}aside{border:2px solid #9f332d;padding:10px} @media print{body{font-size:10pt;padding:0}}</style><body><b>METTLE 03 · FICTIONAL TRAINING CARD</b><h1>Pause and report</h1><p>',
    stop,
    "</p><dl>",
    ...card.map(
      ([label, value]) =>
        "<dt>" + escape(label) + "</dt><dd>" + escape(value) + "</dd>",
    ),
    "</dl><p>",
    record,
    "</p><aside>",
    avoid,
    "</aside></body></html>",
  ].join("");
}
