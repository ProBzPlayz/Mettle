import { reopenDevices } from "./devices";
import type { RecordState } from "./progress";
export const stages = [
  "ranking",
  "practice",
  "mfa",
  "matrix",
  "recovery",
  "access",
] as const;
export type Stage = (typeof stages)[number];
export const names = [
  "Account priorities",
  "Password practice",
  "MFA plan",
  "Access matrix",
  "Recovery and offboarding",
  "Account-protection plan",
];
export const examples = [
  "A. A public social-media account used for occasional announcements.",
  "B. The primary work email account that receives password-reset messages for other services.",
  "C. A read-only archive account containing old public marketing drafts.",
  "D. A domain and website administrator account.",
  "E. A payment-service account that can change payout instructions.",
];
export const roles = [
  "Operations owner",
  "Project lead",
  "Contractor",
  "External IT support",
];
export const systems = [
  "Email",
  "Project folder",
  "Finance service",
  "Website admin",
  "Backup records",
];
const password = [
  "Primary email",
  "Cloud storage",
  "Website admin",
  "Payment service",
];
export const accounts = [
  "Primary email",
  "Domain admin",
  "Payment service",
  "Cloud storage",
  "Social or public channel",
];
const yes = ["Yes", "No", "Unknown"],
  verified = ["Verified", "Not verified", "Unknown"],
  review = ["Verified", "Unknown", "Needs action", "Not applicable"];
const permissions = ["None", "Read", "Edit", "Admin", "Time-limited"];
export const checklist = [
  "Identify all accounts, groups, folders, devices, and integrations",
  "Transfer ownership of necessary files and services",
  "Disable or remove access at the appropriate time",
  "Recover organisation-owned equipment",
  "Revoke sessions, tokens, and application connections where appropriate",
  "Update recovery contacts and administrator roles",
  "Review shared accounts and secrets through an approved process",
  "Record completion and unresolved exceptions",
];
export const code = (c: string, id: Stage) =>
  c + ":m2-" + (stages.indexOf(id) + 1) + ":" + id;
export function reopenIdentity(
  r: RecordState,
  c: string,
  id: Stage = "ranking",
) {
  const entries = { ...r.entries },
    keys = stages.slice(stages.indexOf(id)).map((x) => code(c, x));
  for (const k of keys) entries[k + ":review"] = "";
  return reopenDevices(
    { ...r, entries, passed: r.passed.filter((x) => !keys.includes(x)) },
    c,
  );
}
export function editIdentity(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const next = reopenIdentity(r, c, id);
  for (const [k, v] of Object.entries(patch))
    next.entries[code(c, id) + ":" + k] = v;
  return next;
}
type Field = { key: string; label: string; options?: string[]; date?: boolean };
type Group = { title: string; items: Field[] };
export function identity(r: RecordState, c: string) {
  const get = (id: Stage, k: string) =>
    r.entries?.[code(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(code(c, id));
  const count = Math.min(
    100,
    Math.max(3, parseInt(get("recovery", "count")) || 3),
  );
  const order = examples
    .map((_, i) => i)
    .sort(
      (a, b) =>
        Number(get("ranking", a + "-rank") || a + 1) -
        Number(get("ranking", b + "-rank") || b + 1),
    );
  function groups(id: Stage): Group[] {
    function row(
      title: string,
      i: number,
      labels: string[],
      options: Record<number, string[]> = {},
      date = -1,
    ): Group {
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
      case "ranking":
        return order.map((n, i) =>
          row(i + 1 + " · " + examples[n], n, ["Reason for this position"]),
        );
      case "practice":
        return [
          ...password.map((title, i) => {
            const g = row(
              title,
              i,
              [
                "Owner role",
                "Unique credential planned?",
                "Password manager planned?",
                "MFA planned?",
                "Recovery owner",
                "Review status",
              ],
              { 1: yes, 2: yes, 3: yes, 5: verified },
            );
            if (
              [1, 2, 3].some((j) =>
                ["No", "Unknown"].includes(get(id, i + "-" + j)),
              )
            )
              g.items.push({
                key: i + "-reason",
                label: "Exception or unknown and follow-up",
              });
            return g;
          }),
          row("Practice note", 4, [
            "How will the team manage unique credentials and protect the manager and its recovery?",
          ]),
        ];
      case "mfa":
        return accounts.map((title, i) =>
          row(
            title,
            i,
            [
              "Why it matters",
              "MFA available?",
              "Preferred method or alternative",
              "Recovery owner",
              "Backup route category",
              "Verification status",
            ],
            { 1: yes, 5: verified },
          ),
        );
      case "matrix":
        return roles.map((title, i) => {
          const g = row(
            title,
            i,
            [...systems, "Approval owner", "Review trigger"],
            Object.fromEntries(systems.map((_, j) => [j, permissions])),
          );
          systems.forEach((x, j) => {
            const v = get(id, i + "-" + j);
            if (v && v !== "None")
              g.items.push({
                key: i + "-why" + j,
                label:
                  x +
                  " · Why is " +
                  v.toLowerCase() +
                  " access needed?" +
                  (v === "Time-limited" ? " Include scope and expiry." : ""),
              });
          });
          return g;
        });
      case "recovery":
        return [
          ...Array.from({ length: count }, (_, i) =>
            row(
              "AC-" + String(i + 1).padStart(3, "0"),
              i,
              [
                "Fictional account label",
                "Primary owner role",
                "Backup owner role",
                "Recovery method category",
                "Recovery status",
                "Trusted devices or sessions reviewed",
                "Provider support route category",
                "Fallback if the owner is unavailable",
                "Change requiring independent verification",
                "Review date",
              ],
              { 4: ["Verified", "Unknown", "Needs change"], 5: verified },
              9,
            ),
          ),
          row(
            "Account changes and offboarding",
            100,
            [
              "Who verifies sensitive changes and through which independent route?",
              ...checklist,
            ],
            Object.fromEntries(
              checklist.map((_, j) => [
                j + 1,
                ["In plan", "Needs action", "Not applicable"],
              ]),
            ),
          ),
        ];
      case "access":
        return [
          ...Array.from({ length: count }, (_, i) => {
            const g = row(
              "AC-" +
                String(i + 1).padStart(3, "0") +
                " · " +
                get("recovery", i + "-0"),
              i,
              [
                "Purpose",
                "Owner",
                "Admin?",
                "Unique credential planned?",
                "MFA status",
                "Recovery status",
                "Access review",
                "Offboarding trigger",
                "Next action",
                "Dependency or approval",
                "Evidence reference",
                "Review date",
              ],
              { 2: yes, 3: yes, 4: review, 5: review, 6: review },
              11,
            );
            if (
              [4, 5, 6].some(
                (j) => get(id, i + "-" + j) === "Not applicable",
              ) ||
              get(id, i + "-3") === "No"
            )
              g.items.push({
                key: i + "-exception",
                label: "Exception, impact and compensating safeguard",
              });
            return g;
          }),
          row("Open items", 100, [
            "Provider limitations, unresolved questions and follow-up, or none",
          ]),
        ];
    }
  }
  function issue(id: Stage) {
    if (!r.passed.includes(c + ":m1-5:targets"))
      return "Confirm your Module 1 improvement targets first.";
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
      id === "recovery" &&
      new Set(
        Array.from({ length: count }, (_, i) =>
          get(id, i + "-0")
            .trim()
            .toLowerCase(),
        ),
      ).size < count
    )
      return "Give each account a distinct fictional label.";
    return get(id, "review") === "yes"
      ? ""
      : "Review the work and tick the confirmation.";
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
  return { get, passed, count, groups, order, issue, notes };
}
