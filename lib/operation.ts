import type { RecordState } from "./progress";
import { reliability, decisions, actual } from "./reliability";
export const accounts = [
  "Account or service",
  "Owner",
  "Data it can read",
  "Actions it can take",
  "Why access is needed",
  "Unnecessary access to remove",
  "Review date",
  "Retention/deletion note",
];
export const access = [
  "whether MFA is enabled where available",
  "whether accounts are individual or shared",
  "who can grant or remove access",
  "what happens when the prototype is finished",
  "how practice data and outputs will be deleted or archived appropriately",
];
export const sources = [
  "A public-domain government dataset with a stated reuse notice.",
  "A commercial report behind a licence that prohibits redistribution.",
  "An internal client document marked confidential.",
  "A public webpage with no obvious licence information.",
  "A colleague’s unpublished design shared for a private review.",
];
export const choices = [
  "suitable with documented conditions",
  "use only after permission or licence review",
  "do not use for the prototype",
  "escalate to an authorised person",
];
export const roles = [
  "Workflow owner",
  "Operator",
  "Reviewer",
  "Escalation contact",
  "Maintainer",
  "Who may be affected",
  "What could go wrong for them",
  "Could error rates differ across groups or formats",
  "What evidence will be reviewed",
  "How can an affected person seek correction or escalation where appropriate",
  "Who can stop the workflow",
  "What change requires a new review",
];
export const values = [
  "Does the purpose involve deception, impersonation, spam, privacy abuse, unauthorised access, harmful content, gambling, intoxicants, sexual or exploitative content, or unlawful discrimination?",
  "Does the workflow affect rights, money, safety, health, employment, legal position, or access to an important service?",
  "Could the workflow pressure, manipulate, or mislead people?",
  "Are the examples lawful, respectful, family-safe, and aligned with Mettle’s ethical boundary?",
  "What action is prohibited even if the tool can technically perform it?",
  "What requires qualified or authorised review?",
  "Final Module 7 status",
];
export const classes = [
  "Public",
  "Internal",
  "Confidential",
  "Personal",
  "Sensitive or restricted",
];
export const samples = [
  [
    "Published service",
    "Remote consultation",
    "Preserve the public service name for routing.",
  ],
  [
    "Internal case ID",
    "PRACTICE-014",
    "Use the approved invented ID to link the review.",
  ],
  [
    "Confidential pricing note",
    "Draft partner rate · 22 credits",
    "Pricing is unrelated to routing. Remove it.",
  ],
  [
    "Contact email",
    "person@example.invalid",
    "The reviewer needs no contact details. Remove or mask the address.",
  ],
  [
    "Restricted health note",
    "Fictional medical detail",
    "Remove the restricted detail before processing.",
  ],
];
export const guidance = [
  "Check the stated conditions and record the reuse notice.",
  "The redistribution restriction matters. Avoid redistribution and check whether the intended use is covered.",
  "Keep the document out of the prototype unless an authorised review establishes permission.",
  "Public visibility leaves the terms of reuse unresolved.",
  "Private review does not establish permission for a new use.",
];
export const findings = [
  "Workflow inputs and working classifications",
  "Output fields and working classifications",
  "Fields removed, replaced or retained and why",
  "Boundary between practice and live data",
  "Connected services and permissions reviewed",
  "Purpose, authority, consent, notices and applicable requirements to check",
  "Source, licence, attribution and confidentiality review",
  "Transparency, correction and escalation plan",
  "Unresolved issues requiring advice or organisational approval",
];
export const statuses = ["Proceed", "Redesign", "Escalate", "Reject"];
export const names = {
  minimise: "input review",
  access: "access review",
  rights: "rights check",
  fairness: "fairness review",
  values: "operating decision",
  plan: "operating plan",
};
export type Stage = keyof typeof names;
export const stages = Object.keys(names) as Stage[];
export const lesson = (id: Stage) =>
  "m7-" + [1, 2, 4, 5, 6, 6][stages.indexOf(id)];
export const code = (course: string, id: Stage) =>
  course + ":" + lesson(id) + ":" + id;
const prefix = (course: string) => course + ":operation:";
export function editOperation(
  r: RecordState,
  course: string,
  id: Stage,
  changes: Record<string, string>,
) {
  const p = prefix(course),
    entries = { ...r.entries };
  entries[p + "verified"] = "";
  if (!("verified" in changes) && !("resolved" in changes))
    entries[p + "resolved"] = "";
  for (const [k, v] of Object.entries(changes)) entries[p + k] = v;
  const stale = [id, "plan"] as Stage[];
  if (id !== "plan") stale.push("values");
  return {
    ...r,
    entries,
    passed: r.passed.filter((k) => !stale.some((x) => code(course, x) === k)),
  };
}
export function operation(r: RecordState, c: string) {
  const rel = reliability(r, c);
  const get = (k: string) => r.entries?.[prefix(c) + k] || "";
  const row = (key: string, headers: string[]) =>
    headers.map((_, i) => get(key + i));
  const full = (a: string[]) => a.every((x) => !!x.trim());
  const passed = (id: Stage) => r.passed.includes(code(c, id));
  const entries = samples.map(([name, value], i) => [
    name,
    value,
    ...row("m" + i + "-", [
      "Class",
      "Needed",
      "Allowed",
      "Treatment",
      "Exposure",
    ]),
  ]);
  const correct = entries.map(
    (a, i) =>
      a[2] === classes[i] &&
      a[3] === (i < 2 ? "Yes" : "No") &&
      a[4] === a[3] &&
      (i < 2
        ? a[5] === "Keep"
        : a[5] === "Remove" || (i === 3 && a[5] === "Replace")),
  );
  const services = Array.from(
    { length: 1 + Math.min(19, Math.max(0, parseInt(get("extra")) || 0)) },
    (_, i) => row("account" + i + "-", accounts),
  );
  const rights = sources.map((s, i) => [
    s,
    get("choice" + i),
    get("reason" + i),
  ]);
  const approved = rel.passed("report");
  const status = get("v6");
  const blocks: string[] = [];
  if (
    !approved ||
    !rel.live ||
    rel.mode !== actual ||
    rel.critical ||
    rel.get("summary8") !== decisions[0]
  )
    blocks.push(
      "Module 6 has not cleared this prototype for responsible-use review.",
    );
  if (get("v0") === "Yes")
    blocks.push("Reject a purpose that depends on a prohibited practice.");
  if (get("v1") === "Yes")
    blocks.push("High-impact decisions need qualified review.");
  if (get("v2") === "Yes" || get("v3") === "No")
    blocks.push("Resolve the risk of manipulation or unsuitable examples.");
  if ([0, 1, 2, 3].some((i) => get("v" + i) === "Unclear"))
    blocks.push("Resolve uncertain answers before proceeding.");
  const validStatus =
    status === "Proceed"
      ? !blocks.length && !!get("controls").trim()
      : statuses.includes(status);
  const complete = {
    minimise: entries.every(full) && correct.every(Boolean),
    access: services.every(full) && full(row("access", access)),
    rights:
      rights.every(full) && rights.slice(1).every((a) => a[1] !== choices[0]),
    fairness: full(row("role", roles)) && !!get("unequal").trim(),
    values: full(row("v", values)) && validStatus,
    plan:
      full(row("plan", findings)) &&
      get("verified") === "yes" &&
      (status !== "Proceed" || get("resolved") === "yes"),
  };
  const prior = stages.slice(0, 4);
  const ready = (id: Stage) =>
    complete[id] &&
    ((id !== "values" && id !== "plan") ||
      (approved && prior.every(passed) && (id !== "plan" || passed("values"))));
  const table = (head: string[], rows: string[][]) =>
    [head, ...rows].map((a) => a.join(" | ")).join("\n");
  const section = (labels: string[], k: string) =>
    labels.map((label, i) => label + " — " + get(k + i)).join("\n");
  const report = [
    "Module 7 · Responsible-use and operating plan",
    "Reliability decision — " + rel.get("summary8"),
    section(findings, "plan"),
    "Fictional classification exercise",
    table(
      [
        "Field",
        "Example",
        "Class",
        "Needed",
        "Allowed",
        "Treatment",
        "Exposure",
      ],
      entries,
    ),
    table(accounts, services),
    section(access, "access"),
    table(["Practice source", "Handling", "Reason"], rights),
    section(roles, "role"),
    "Potential unequal outcome — " + get("unequal"),
    section(values, "v"),
    status === "Proceed" ? "Controls — " + get("controls") : blocks.join("\n"),
    "Course review only. This is not deployment approval.",
  ]
    .filter(Boolean)
    .join("\n\n");
  return {
    rel,
    get,
    passed,
    approved,
    entries,
    correct,
    services,
    rights,
    status,
    blocks,
    ready,
    report,
  };
}
