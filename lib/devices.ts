import { reopenCommunication } from "./communication";
import type { RecordState } from "./progress";
export const stages = [
  "maintenance",
  "devices",
  "wireless",
  "extensions",
  "physical",
  "controls",
] as const;
export type Stage = (typeof stages)[number];
export const names = [
  "Maintenance inventory",
  "Device protection",
  "Home-working review",
  "Application review",
  "Physical protection",
  "Device-control register",
];
export const devices = ["Main laptop", "Work phone", "Removable drive"];
const maintenance = [
    "Device or software",
    "Purpose",
    "Owner",
    "Version or type",
    "Supported status",
    "Update method",
    "Automatic updates enabled",
    "Last review",
    "Known exception",
    "Risk-reducing measure",
    "Next action",
  ],
  home = [
    "Work location",
    "Work-managed devices",
    "Personal devices involved",
    "Router owner",
    "Router admin credentials reviewed",
    "Wireless security status",
    "Guest separation",
    "Remote administration",
    "Sensitive information handled",
    "Private workspace available",
    "Alternative connection",
    "Support route",
    "Open risk",
    "Next action",
  ],
  physical = [
    "Workspace type",
    "Devices visible to visitors",
    "Screen-lock practice",
    "Sensitive paper storage",
    "Printer or scanner handling",
    "Router or network-equipment access",
    "Removable-media storage",
    "Loan-device process",
    "Travel process",
    "Device-disposal process",
    "Open physical risk",
    "Owner and next action",
  ];
const yes = ["Yes", "No", "Unknown"],
  safe = ["Verified", "Unknown", "Not applicable"];
export const statuses = [
  "Verified",
  "Partially verified",
  "Unknown",
  "Not available",
  "Exception",
  "Needs action",
];
const controls = [...statuses, "Not applicable"];
export const code = (c: string, id: Stage) =>
  c + ":m3-" + (stages.indexOf(id) + 1) + ":" + id;
export function reopenDevices(
  r: RecordState,
  c: string,
  id: Stage = "maintenance",
) {
  const entries = { ...r.entries },
    keys = stages.slice(stages.indexOf(id)).map((x) => code(c, x));
  for (const k of keys) entries[k + ":review"] = "";
  return reopenCommunication(
    { ...r, entries, passed: r.passed.filter((x) => !keys.includes(x)) },
    c,
  );
}
export function editDevice(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const next = reopenDevices(r, c, id);
  for (const [k, v] of Object.entries(patch))
    next.entries[code(c, id) + ":" + k] = v;
  return next;
}
export function deviceData(r: RecordState, c: string) {
  const get = (id: Stage, k: string) =>
    r.entries?.[code(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(code(c, id));
  const count = (id: "maintenance" | "controls") =>
    Math.min(
      100,
      Math.max(id === "maintenance" ? 2 : 3, parseInt(get(id, "count")) || 0),
    );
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
      case "maintenance":
        return [
          ...Array.from({ length: count(id) }, (_, i) =>
            row(
              "Item " + (i + 1),
              i,
              maintenance,
              {
                4: ["Supported", "Unsupported", "Unknown"],
                6: ["Verified", "Unknown", "Not available"],
              },
              7,
            ),
          ),
          row("Supported versions and updates", 100, [
            "Official source for support dates and updates",
            "Approval, backup and verification process",
            "How will delayed updates and unsupported versions be handled?",
          ]),
        ];
      case "devices":
        return devices.map((title, i) =>
          row(
            title,
            i,
            [
              "Data or access",
              "Screen lock",
              "Encryption",
              "Standard user",
              "Backup",
              "Remote-lock option",
              "Physical risk",
              "Next action",
              "Open questions or reasons for exclusions",
            ],
            { 1: safe, 2: safe, 3: safe, 4: safe, 5: safe },
          ),
        );
      case "wireless":
        return [
          row("Devices and wireless access", 0, home.slice(0, 8), {
            4: yes,
            5: ["Verified", "Unknown"],
          }),
          row("Privacy and continuity", 1, home.slice(8), { 1: yes }),
        ];
      case "extensions":
        return [
          ...["Extension A", "Application B", "Remote tool C"].map((x, i) =>
            row(
              x,
              i,
              [
                "Purpose",
                "Publisher or source",
                "Permissions",
                "Needed?",
                "Approved?",
                "Update status",
                "Decision",
              ],
              {
                3: yes,
                4: yes,
                5: statuses,
                6: [
                  "Retain and review",
                  "Remove through authorised process",
                  "Replace",
                  "Escalate for technical review",
                ],
              },
            ),
          ),
          row("Endpoint safeguards", 3, [
            "Security protection and warning route",
            "Browser owner and review schedule",
            "Trusted installation and download process",
          ]),
        ];
      case "physical":
        return [
          row("Workspace and equipment", 0, physical.slice(0, 6)),
          row("Custody, travel and disposal", 1, physical.slice(6)),
        ];
      case "controls":
        return [
          ...Array.from({ length: count(id) }, (_, i) =>
            row(
              "DV-" +
                String(i + 1).padStart(3, "0") +
                (devices[i] ? " · " + devices[i] : ""),
              i,
              [
                "Owner",
                "OS support",
                "Updates",
                "Screen lock",
                "Encryption",
                "Standard user",
                "Security protection",
                "Backup",
                "Physical custody",
                "Overall status",
                "Next action",
                "Evidence or check still required",
                "Review date",
                "Gap or exception, reason and compensating measure",
                "Escalation trigger",
                "Device label and business purpose",
              ],
              {
                1: controls,
                2: controls,
                3: controls,
                4: controls,
                5: controls,
                6: controls,
                7: controls,
                8: controls,
                9: statuses,
              },
              12,
            ),
          ),
          row("Incident routes", 100, [
            "Lost or stolen device · reporting and recovery route",
            "Suspicious support message · trusted verification route",
          ]),
        ];
    }
  }
  function issue(id: Stage) {
    if (!r.passed.includes(c + ":m2-6:access"))
      return "Confirm your account-protection plan in 2.6.";
    const earlier = stages.slice(0, stages.indexOf(id)).find((s) => !passed(s));
    if (earlier) return "Confirm " + names[stages.indexOf(earlier)] + " first.";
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
      if (id === "controls" && get(id, i + "-9") === "Verified") {
        const checks = g.items.slice(1, 9).map((x) => get(id, x.key));
        if (
          !checks.includes("Verified") ||
          checks.some((x) => x !== "Verified" && x !== "Not applicable")
        )
          return (
            g.title +
            " · Use a qualified status until all applicable controls are verified."
          );
      }
      if (
        id === "extensions" &&
        get(id, i + "-6") === "Retain and review" &&
        [3, 4].some((j) => get(id, i + "-" + j) !== "Yes")
      )
        return (
          g.title +
          " · Confirm the need and approval before retaining this item, or choose another decision."
        );
    }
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
  return { get, passed, count, groups, issue, notes };
}
