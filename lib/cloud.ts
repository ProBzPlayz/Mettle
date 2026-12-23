import {reopenIncident} from "./incident";
import type { RecordState } from "./progress";
export const stages = [
  "boundary",
  "settings",
  "suppliers",
  "remote",
  "continuity",
] as const;
export type Stage = (typeof stages)[number];
export const names = [
  "Responsibility boundary",
  "Cloud settings",
  "Supplier and contractor review",
  "Remote work and AI tools",
  "Service failure and exit",
];
export const services = [
  "Email service",
  "Cloud storage",
  "Website host",
  "Payment service",
];
export const duties = [
  "User accounts and MFA",
  "Data-sharing settings",
  "Underlying facilities",
  "Backups and restoration",
  "Incident contact",
  "Device and browser security",
  "Data deletion at exit",
];
export const owners = [
  "Provider",
  "Organisation",
  "Shared or contract-dependent",
  "Unknown · review needed",
];
const settings = [
  "Service",
  "Business purpose",
  "Primary owner",
  "Backup owner",
  "Administrators",
  "MFA status",
  "Sharing defaults",
  "External access",
  "Connected applications",
  "Activity or audit information",
  "Backup or export",
  "Recovery route",
  "Billing or renewal owner",
  "Provider support route",
  "Open setting or question",
  "Next review date",
];
const supplier = [
  "Supplier and service",
  "Business service supported",
  "Information handled",
  "Accounts or systems accessed",
  "Access owner",
  "Incident contact",
  "Alternative contact route",
  "Backup or export",
  "Recovery or outage expectations",
  "Subcontractor or integration dependency",
  "Termination or data-return process",
  "Current evidence",
  "Open question",
  "Review trigger",
];
const remote = [
  "Tool or dependency",
  "Business purpose",
  "Owner",
  "Accounts and permissions",
  "Devices involved",
  "Data entering it",
  "Supplier or provider",
  "Approved use",
  "Retention or history setting",
  "Human review",
  "Revocation method",
  "Outage workaround",
  "Open risk",
  "Next action",
  "Review date",
];
const failure = [
  "Service or supplier",
  "Essential business service affected",
  "What fails if unavailable",
  "Primary support route",
  "Alternative support route",
  "Internal owner",
  "Safe workaround",
  "Data or records needed",
  "Export or recovery method",
  "Customer or supplier communication",
  "Return-to-normal decision",
  "Review trigger",
];
export const code = (c: string, id: Stage) =>
  c + ":m6-" + (stages.indexOf(id) + 1) + ":" + id;
export function reopenCloud(r: RecordState, c: string, id: Stage = "boundary") {
  const entries = { ...r.entries },
    keys = stages.slice(stages.indexOf(id)).map((x) => code(c, x));
  for (const k of keys) entries[k + ":review"] = "";
  return reopenIncident({ ...r, entries, passed: r.passed.filter((x) => !keys.includes(x)) },c);
}
export function editCloud(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const next = reopenCloud(r, c, id);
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
    start = 0,
    options: Record<number, string[]> = {},
  ) {
    return {
      title,
      items: labels.map((label, j) => ({
        label,
        key: i + "-" + (j + start),
        options: options[j + start],
        date: j + start === date,
      })),
    };
  }
  switch (id) {
    case "boundary":
      return services.map((s, i) =>
        row(
          s,
          i,
          duties.flatMap((x) => [
            x,
            "Assumption, provider reference or question to verify",
          ]),
          -1,
          0,
          Object.fromEntries(duties.map((_, j) => [2 * j, owners])),
        ),
      );
    case "settings":
      return [
        row("Service and administration", 0, settings.slice(0, 6), -1, 0, {
          5: [
            "Verified",
            "Partially verified",
            "Unknown",
            "Needs action",
            "Not available",
          ],
        }),
        row("Sharing, activity and recovery", 0, settings.slice(6, 12), -1, 6),
        row(
          "Support and renewal",
          0,
          [...settings.slice(12), "Evidence or verification still needed"],
          15,
          12,
        ),
      ];
    case "suppliers":
      return [
        ...[0, 1].map((i) => row("Supplier " + (i + 1), i, supplier)),
        row(
          "Contractor access plan",
          2,
          [
            "Named role and current business need",
            "Permitted systems, data and access level",
            "Approver and access owner",
            "Review or end date",
            "Transfer, offboarding and authorised exceptions",
            "Evidence of removal or next check",
          ],
          3,
        ),
      ];
    case "remote":
      return ["Remote-work dependency", "AI or connected tool"].map((s, i) =>
        row(s, i, remote, 14),
      );
    case "continuity":
      return [
        ...[0, 1, 2].map((i) =>
          row(
            "Failure card " + (i + 1),
            i,
            [
              ...failure,
              "Exit, data return and closure checks",
              "Evidence or tabletop finding",
              "Next review date",
            ],
            14,
          ),
        ),
        row(
          "Transition and review",
          3,
          [
            "Export format and authorised requester",
            "Transfer of ownership and revocation of integrations",
            "How to confirm closure and any required deletion",
            "Continuity during migration",
            "Open gaps, dependencies and next action",
            "Action owner",
            "Review date",
          ],
          6,
        ),
      ];
  }
}
export function cloudData(r: RecordState, c: string) {
  const get = (id: Stage, k: string) =>
    r.entries?.[code(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(code(c, id));
  function issue(id: Stage) {
    if (!r.passed.includes(c + ":m5-6:dataflow"))
      return "Confirm the data flow and privacy plan in 5.6.";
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
        (id === "suppliers" && i < 2 && value(i + "-5") === value(i + "-6")) ||
        (id === "continuity" && i < 3 && value(i + "-3") === value(i + "-4"))
      )
        return (
          g.title +
          " · Give an alternative contact route that works if the primary route fails."
        );
    }
    if (id === "suppliers" && value("0-0") === value("1-0"))
      return "Review two distinct suppliers.";
    if (
      id === "continuity" &&
      new Set([0, 1, 2].map((i) => value(i + "-0"))).size < 3
    )
      return "Choose three distinct services or suppliers.";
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
      "Mettle 03 · Private cloud and supplier review",
      "Fictional planning exercise · Self-review",
      ...stages.flatMap((s, i) => [names[i], notes(s)]),
    ].join("\n\n");
  return { get, passed, issue, section, notes, plan };
}
