import type { RecordState } from "./progress";
export const stages = [
  "signals",
  "reporting",
  "eventRecord",
  "triage",
  "nearMiss",
] as const;
export type Stage = (typeof stages)[number];
export const names = [
  "Warning signs",
  "Trusted reporting card",
  "Event record",
  "Triage matrix",
  "Near-miss review",
];
export const choices = [
  "Observation",
  "Interpretation",
  "Unsupported conclusion",
];
export const classifications = [0, 1, 2, 0, 1];
export const reasons = [
  "The alert describes what the account showed.",
  "Possible access is a hypothesis.",
  "The signal cannot establish which files were copied.",
  "The rule and time are observable.",
  "A recommendation interprets what the observation calls for.",
];
export const code = (c: string, id: Stage) =>
  c + ":m7-" + (stages.indexOf(id) + 1) + ":" + id;
export function reopenIncident(
  r: RecordState,
  c: string,
  id: Stage = "signals",
) {
  const entries = { ...r.entries },
    keys = stages.slice(stages.indexOf(id)).map((x) => code(c, x));
  for (const k of keys) entries[k + ":review"] = "";
  return { ...r, entries, passed: r.passed.filter((x) => !keys.includes(x)) };
}
export function editIncident(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const next = reopenIncident(r, c, id);
  for (const [k, v] of Object.entries(patch))
    next.entries[code(c, id) + ":" + k] = v;
  return next;
}
export function groups(id: Stage) {
  function row(
    title: string,
    i: number,
    labels: string[],
    date: number | number[] = -1,
    start = 0,
    options: Record<number, string[]> = {},
  ) {
    return {
      title,
      items: labels.map((label, j) => ({
        label,
        key: i + "-" + (j + start),
        options: options[j + start],
        date: Array.isArray(date) ? date.includes(j) : j === date,
      })),
    };
  }

  switch (id) {
    case "signals":
      return [
        row(
          "Classify the statements",
          0,
          [
            ...[
              "The account showed a login from an unfamiliar device.",
              "The account may have been accessed by someone else.",
              "The attacker copied every file.",
              "A new forwarding rule appeared at 09:20.",
              "The rule should be reviewed through the account-response process.",
            ],
            "Rewrite the unsupported claim as a question or observation",
          ],
          -1,
          0,
          Object.fromEntries(classifications.map((_, i) => [i, choices])),
        ),
        row("Warning signs in your scenario", 1, [
          "Accounts",
          "Devices",
          "Data",
          "Services",
          "Suppliers",
          "Processes",
        ]),
      ];
    case "reporting":
      return [
        row(
          "People and routes",
          0,
          [
            "Organisation or scenario",
            "Primary reporting route",
            "Backup reporting route",
            "Technical support",
            "Leadership owner",
            "Finance route",
            "Privacy or legal route",
            "Supplier or provider route",
            "Urgent event definition",
            "What to include",
            "What not to send through an untrusted channel",
            "Response-time expectation",
            "Escalation if no response",
            "Where the report is tracked",
            "Last review",
            "Next review",
          ].slice(0, 8),
        ),
        row(
          "Escalation and tracking",
          1,
          [
            "Organisation or scenario",
            "Primary reporting route",
            "Backup reporting route",
            "Technical support",
            "Leadership owner",
            "Finance route",
            "Privacy or legal route",
            "Supplier or provider route",
            "Urgent event definition",
            "What to include",
            "What not to send through an untrusted channel",
            "Response-time expectation",
            "Escalation if no response",
            "Where the report is tracked",
            "Last review",
            "Next review",
          ].slice(8, 14),
        ),
        row("Card review", 2, ["Last review", "Next review"], [0, 1]),
      ];
    case "eventRecord":
      return [
        row("Event log", 0, [
          "Event ID",
          "Date and time",
          "Reporter",
          "Affected account, device, or service",
          "Observed signal",
          "Action taken before report",
          "Information potentially involved",
          "Immediate business effect",
          "People notified",
          "Preservation action",
          "Known unknowns",
          "Next owner",
          "Next review time",
        ]),
        row("Preservation and authority", 1, [
          "What to preserve and how to keep originals intact",
          "Where to protect records and who may access them",
          "Where your authority ends and who takes over",
        ]),
      ];
    case "triage":
      return [
        "Unexpected MFA prompt",
        "Lost work phone",
        "Wrong recipient for confidential file",
        "Suspected ransomware",
        "Supplier outage",
      ].map((x, i) =>
        row(
          x,
          i,
          [
            "Possible impact",
            "Ongoing?",
            "Data or service affected",
            "Confidence",
            "Route",
            "Urgency",
            "Owner",
            "Next review time",
            "Why this route and urgency?",
          ],
          -1,
          0,
          {
            1: ["Unknown", "Yes", "No"],
            3: ["Unconfirmed", "Likely", "Confirmed observation"],
            5: [
              "Urgent incident",
              "Major disruption",
              "Prompt review",
              "Monitor or record",
            ],
          },
        ),
      );
    case "nearMiss":
      return [
        row(
          "Fictional near miss",
          0,
          [
            "Near-miss ID",
            "What happened",
            "What was observed",
            "What action was taken",
            "What prevented greater harm",
            "What remains unknown",
            "Which control worked",
            "Which process or control gap remains",
            "People or services affected",
            "Improvement action",
            "Owner",
            "Evidence of completion",
            "Review date",
          ],
          12,
        ),
        row("Follow-through", 1, [
          "Dependencies and open risks",
          "How to check the improvement worked",
          "When to repeat the review and who will lead it",
        ]),
      ];
  }
}
export function incidentData(r: RecordState, c: string) {
  const get = (id: Stage, k: string) =>
    r.entries?.[code(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(code(c, id));
  function issue(id: Stage) {
    if (!r.passed.includes(c + ":m6-5:continuity"))
      return "Confirm the continuity and exit plan in 6.5.";
    const earlier = stages.slice(0, stages.indexOf(id)).find((s) => !passed(s));
    if (earlier) return "Confirm " + names[stages.indexOf(earlier)] + " first.";
    const value = (k: string) => get(id, k).trim().toLowerCase();
    for (const [i, g] of groups(id).entries()) {
      for (const f of g.items) {
        const v = get(id, f.key);
        if (
          !v.trim() ||
          (f.options && !f.options.includes(v)) ||
          (f.date && !/^\d{4}-\d{2}-\d{2}$/.test(v))
        )
          return g.title + " · Complete “" + f.label + "”.";
      }

      if (
        id === "signals" &&
        i === 0 &&
        classifications.some((n, j) => get(id, "0-" + j) !== choices[n])
      )
        return "Revisit the highlighted statements before confirming.";
    }
    if (id === "reporting") {
      if (value("0-1") === value("0-2"))
        return "Give a distinct backup route that works without the primary channel.";
      if (value("2-1") <= value("2-0"))
        return "Set the next review after the last review.";
    }
    if (
      id === "triage" &&
      ["Prompt review", "Monitor or record"].includes(get(id, "3-5"))
    )
      return "Escalate suspected ransomware urgently. Revisit its urgency.";
    return get(id, "review") === "yes"
      ? ""
      : "Review your work and tick the confirmation.";
  }
  function section(id: Stage) {
    return groups(id).map((g) =>
      [
        g.title,
        ...g.items.map((f) => f.label + " · " + (get(id, f.key) || "—")),
      ].join("\n"),
    );
  }
  const notes = (id: Stage) => section(id).join("\n\n");
  const plan = () =>
    [
      "Mettle 03 · Private detection, reporting and escalation plan",
      "Fictional planning exercise · Self-review",
      ...stages.flatMap((s, i) => [names[i], notes(s)]),
    ].join("\n\n");
  return { get, passed, issue, section, notes, plan };
}
