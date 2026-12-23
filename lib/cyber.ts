import { reopenDependencies } from "./dependencies";
import type { RecordState } from "./progress";
export const confidence = [
  "I know which accounts are most important to my work.",
  "I know which devices and services hold important information.",
  "I know how to report a suspicious message or event.",
  "I know who would coordinate a response to an incident.",
  "I know whether important data can be restored from a tested backup.",
  "I know which suppliers or cloud services my work depends on.",
];
const cases = [
  "A new laptop needs secure setup before use.",
  "A payment-change request arrives from a supplier.",
  "A team member reports that they entered a password into a suspicious page.",
  "A cloud service is unavailable during an essential delivery.",
  "A possible personal-data exposure may require formal review.",
];
const roles = [
  "Owner or leadership",
  "Security coordinator",
  "IT or technical support",
  "Users and collaborators",
  "Service providers and suppliers",
  "Privacy, legal, insurer, or specialist advisers",
  "Communications lead or spokesperson",
  "Finance or payment approver",
  "Operations or service owner",
];
const contacts = [
  "Organisation or scenario",
  "Primary cyber-safety coordinator",
  "Backup coordinator",
  "Technical support",
  "Leadership owner",
  "Cloud or key-service support",
  "Privacy or legal review",
  "Insurance or incident-response support",
  "Alternative communication route",
  "Where the plan is stored",
  "Last review date",
  "Next review date",
];
export const stages = ["roles", "contacts", "baseline"] as const;
export type Stage = (typeof stages)[number];
export type Lab = Stage | "confidence";
export const key = (c: string, id: Lab) =>
  c + ":m0-" + (id === "confidence" ? 1 : id === "baseline" ? 4 : 3) + ":" + id;
export function editCyber(
  r: RecordState,
  c: string,
  id: Lab,
  patch: Record<string, string>,
) {
  const entries = { ...r.entries },
    keys =
      id === "confidence"
        ? []
        : stages.slice(stages.indexOf(id)).map((x) => key(c, x));
  for (const k of keys) entries[k + ":review"] = "";
  for (const [k, v] of Object.entries(patch)) entries[key(c, id) + ":" + k] = v;
  const next = {
    ...r,
    entries,
    passed: r.passed.filter((x) => !keys.includes(x)),
  };
  return id === "confidence" ? next : reopenDependencies(next, c);
}
type Field = { label: string; key: string; options?: string[]; date?: boolean };
type Group = { title: string; items: Field[] };
export function groups(id: Stage): Group[] {
  const group = (title: string, prefix: string, labels: string[]): Group => ({
    title,
    items: labels.map((label, i) => ({ label, key: prefix + i })),
  });
  if (id === "roles")
    return cases.map((title, i) => ({
      title,
      items: [
        { label: "Primary role", key: "p" + i, options: roles },
        { label: "Supporting role", key: "s" + i, options: roles },
        { label: "What assumption explains your choices?", key: "why" + i },
      ],
    }));
  if (id === "contacts")
    return [
      group("Coordination and ownership", "c", contacts.slice(0, 5)),
      group("Support and fallback routes", "support", contacts.slice(5, 10)),
      {
        title: "Review schedule",
        items: [
          { label: contacts[10], key: "last", date: true },
          { label: contacts[11], key: "next", date: true },
        ],
      },
    ];
  return [
    {
      title: "Scenario and scope",
      items: [
        {
          label: "Scenario type",
          key: "type",
          options: ["Fictional", "Synthetic", "Public", "Properly redacted"],
        },
        ...group("", "context", [
          "Organisation and service summary",
          "Intended audience",
          "Responsible owner",
          "Essential services and impact of interruption",
          "Scope and exclusions",
        ]).items,
      ],
    },
    group("What the work relies on", "inventory", [
      "Account types",
      "Devices",
      "Data categories",
      "Applications",
      "Suppliers",
    ]),
    group("Safety boundaries", "safe", [
      "How will you keep secrets and unauthorised information out?",
      "How will you keep the work defensive and avoid unauthorised testing?",
    ]),
    ...Array.from({ length: 5 }, (_, i) => ({
      title: "Baseline " + (i + 1),
      items: [
        {
          label: "Current status",
          key: "state" + i,
          options: ["Known", "Unknown", "Protected", "Unassigned", "Overdue"],
        },
        { label: "What is known or needs checking?", key: "line" + i },
      ],
    })),
    group("Assumptions", "assumption", [
      "Assumption 1",
      "Assumption 2",
      "Assumption 3",
    ]),
    group("Open questions", "question", [
      "Question 1",
      "Question 2",
      "Question 3",
    ]),
    {
      title: "Next review",
      items: [{ label: "Baseline review date", key: "date", date: true }],
    },
  ];
}
export function cyberData(r: RecordState, c: string) {
  const get = (id: Lab, k: string) => r.entries?.[key(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(key(c, id));
  function issue(id: Stage) {
    const earlier = stages.slice(0, stages.indexOf(id)).find((x) => !passed(x));
    if (earlier)
      return earlier === "roles"
        ? "Confirm your role choices first."
        : "Confirm the escalation card in lesson 0.3 first.";
    for (const [i, g] of groups(id).entries()) {
      for (const f of g.items) {
        const value = get(id, f.key);
        if (
          !value.trim() ||
          (f.options && !f.options.includes(value)) ||
          (f.date && !/^\d{4}-\d{2}-\d{2}$/.test(value))
        )
          return g.title + " · Complete “" + f.label + "”.";
      }
      if (id === "roles" && get(id, "p" + i) === get(id, "s" + i))
        return (
          "Choose distinct primary and supporting roles in situation " +
          (i + 1) +
          ". One person can hold both roles."
        );
    }
    if (id === "contacts" && get(id, "last") >= get(id, "next"))
      return "Schedule the next review after the last review.";
    if (id === "baseline")
      for (const [prefix, count, label] of [
        ["line", 5, "baseline statements"],
        ["assumption", 3, "assumptions"],
        ["question", 3, "questions"],
      ] as const) {
        if (
          new Set(
            Array.from({ length: count }, (_, i) =>
              get(id, prefix + i)
                .trim()
                .toLowerCase(),
            ),
          ).size < count
        )
          return "Write " + count + " distinct " + label + ".";
      }
    return get(id, "review") === "yes"
      ? ""
      : "Review your answers and tick the confirmation.";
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
  return { get, passed, issue, notes };
}
