import { reopenCloud } from "./cloud";
import type { RecordState } from "./progress";
export const stages = [
  "information",
  "minimise",
  "sharing",
  "retention",
  "backups",
  "dataflow",
] as const;
export type Stage = (typeof stages)[number];
export const names = [
  "Information inventory",
  "Data minimisation",
  "Safe sharing",
  "Retention and disposal",
  "Backup and encryption",
  "Data flow and privacy plan",
];
const inventory = [
  "Information set",
  "Purpose",
  "Source or creator",
  "Category",
  "People affected",
  "Owner role",
  "Access group",
  "Storage location",
  "Services receiving it",
  "Backup status",
  "Retention question",
  "Disposal or review owner",
  "Open concern",
];
const flow = [
  "Service",
  "Information created or collected",
  "Entry point",
  "People or systems entering it",
  "Primary application",
  "Storage location",
  "Users and administrators",
  "External suppliers",
  "Exports or copies",
  "Backup location",
  "Retention and archive",
  "Disposal process",
  "Main privacy or security concern",
  "Safeguard",
];
export const fields = [
  "Name",
  "Email",
  "Phone",
  "Address",
  "Case ID",
  "Message text",
  "Assigned staff member",
  "Payment status",
  "Resolution category",
];
export const decisions = [
  "Remove",
  "Aggregate",
  "Redact",
  "Retain with restricted access",
];
const scenarios = [
  "A folder containing contracts is set to “anyone with the link can edit.”",
  "A customer list is attached to an email addressed to a similar-looking contact.",
  "A contractor asks for the whole archive but needs only one project folder.",
  "A staff member copies a private record into a free online summariser.",
  "An invoice is sent to a new bank-detail address without independent verification.",
];
const status = ["Verified", "Unknown", "Needs action"];
export const code = (c: string, id: Stage) =>
  c + ":m5-" + (stages.indexOf(id) + 1) + ":" + id;
export function reopenPrivacy(
  r: RecordState,
  c: string,
  id: Stage = "information",
) {
  const entries = { ...r.entries },
    keys = stages.slice(stages.indexOf(id)).map((x) => code(c, x));
  for (const k of keys) entries[k + ":review"] = "";
  return reopenCloud(
    { ...r, entries, passed: r.passed.filter((x) => !keys.includes(x)) },
    c,
  );
}
export function editPrivacy(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const next = reopenPrivacy(r, c, id);
  for (const [k, v] of Object.entries(patch))
    next.entries[code(c, id) + ":" + k] = v;
  return next;
}
export const setId = (i: number) => "D-" + String(i + 1).padStart(3, "0");
export function privacy(r: RecordState, c: string) {
  const get = (id: Stage, k: string) =>
    r.entries?.[code(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(code(c, id));
  const count = Math.min(
    100,
    Math.max(8, parseInt(get("information", "count")) || 8),
  );
  const sets = Array.from({ length: count }, (_, i) => setId(i));
  const describe = (i: number) =>
    [setId(i), get("information", i + "-0")].filter(Boolean).join(" · ");
  function groups(id: Stage) {
    function row(
      title: string,
      i: number,
      labels: string[],
      options: Record<number, string[]> = {},
      date = -1,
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
      case "information":
        return sets.map((x, i) => row(x, i, inventory));
      case "minimise":
        return [
          row(
            "Proposed file",
            0,
            fields,
            Object.fromEntries(fields.map((_, i) => [i, decisions])),
          ),
          row("Safer theme summary", 1, [
            "Why are some fields unnecessary?",
            "What needs aggregation or redaction, including details inside message text?",
            "Purpose and access limits for any retained fields",
            "Synthetic or minimised version",
          ]),
        ];
      case "sharing":
        return scenarios.map((x, i) =>
          row(x, i, [
            "Risk",
            "Safer method and immediate action",
            "Owner role",
            "Evidence of completion",
          ]),
        );
      case "retention":
        return sets.map((_, i) =>
          row(
            describe(i),
            i,
            [
              "Purpose",
              "Active or archived",
              "Access",
              "Review trigger",
              "Disposal method",
              "Hold exception",
              "Owner",
            ],
            { 1: ["Active", "Archived", "Pending review"] },
          ),
        );
      case "backups":
        return sets.map((_, i) =>
          row(
            describe(i),
            i,
            [
              "Backup exists?",
              "Independent from main account?",
              "Encryption status",
              "Restore tested?",
              "Recovery owner",
              "Priority",
              "Next action",
            ],
            {
              0: status,
              1: status,
              2: status,
              3: status,
              5: ["Essential", "High", "Supporting", "Lower", "Needs review"],
            },
          ),
        );
      case "dataflow":
        return [
          row(
            "Service and collection",
            0,
            ["Inventory reference", ...flow.slice(0, 5)],
            { 0: sets },
          ),
          row("Storage, access and copies", 1, flow.slice(5, 10)),
          row(
            "Retention and safeguards",
            2,
            [...flow.slice(10), "Owner", "Review date"],
            {},
            5,
          ),
          row("Data-protection plan", 3, [
            "Role-based access and sharing rules",
            "Approved storage and transmission methods",
            "Encryption and key-management responsibilities · no keys",
            "Backup coverage and safe restoration test",
            "AI and online-tool handling rule",
            "Privacy, accuracy, fairness and effects on people",
            "Supplier and incident-response dependencies",
            "Evidence and follow-up actions",
          ]),
        ];
    }
  }
  function issue(id: Stage) {
    if (!r.passed.includes(c + ":m4-5:culture"))
      return "Confirm the communication plan in 4.5.";
    const earlier = stages.slice(0, stages.indexOf(id)).find((s) => !passed(s));
    if (earlier) return "Confirm " + names[stages.indexOf(earlier)] + " first.";
    for (const g of groups(id))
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
      id === "information" &&
      new Set(
        sets.map((_, i) =>
          get(id, i + "-0")
            .trim()
            .toLowerCase(),
        ),
      ).size !== count
    )
      return "Give each information set a distinct fictional label.";
    if (
      id === "minimise" &&
      fields.every((_, i) => get(id, "0-" + i) === decisions[3])
    )
      return "Reconsider the full file. Which details can you remove, redact or aggregate for a theme summary?";
    return get(id, "review") === "yes"
      ? ""
      : "Review your work and tick the confirmation.";
  }
  const notes = (id: Stage) =>
    groups(id)
      .map((g) =>
        [
          g.title,
          ...g.items.map((f) => f.label + " · " + (get(id, f.key) || "—")),
        ].join("\n"),
      )
      .join("\n\n");
  return { get, passed, issue, notes, groups, sets, count, describe };
}
