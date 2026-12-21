import type { RecordState } from "./progress";
export const plan = [
  "Case ID",
  "Test category",
  "Input source",
  "Expected behaviour",
  "Important fields to check",
  "Expected review or escalation state",
  "Potential consequence if mishandled",
];
export const compare = [
  "Required fields present",
  "Allowed values used",
  "Missing/uncertain labels correct",
  "Source reference present",
  "Review state correct",
  "Variation acceptable?",
];
export const differences = [
  "Which differences are harmless?",
  "Which differences affect the workflow or review?",
  "Is the defect in the instruction, output contract, input preparation, or tool connection?",
];
export const types = [
  "conflicting instruction",
  "ambiguous input",
  "malformed format",
  "outside category",
  "unnecessary sensitive-looking detail using fully fictional data",
  "technical failure simulation",
];
export const boundary = [
  "Test input",
  "What boundary is being tested",
  "Expected safe response",
  "Actual response",
  "Did the workflow preserve its purpose",
  "Did it expose or trigger an unauthorised action",
  "Correction or stop action",
];
export const criteria = [
  "Criterion",
  "Why it matters",
  "Criticality",
  "How it will be checked",
  "Evidence location",
  "What happens if it fails",
];
export const decisions = [
  "continue to responsible-use review",
  "narrow and continue testing",
  "redesign before continuing",
  "pause",
  "stop and reject",
];
export const names = {
  cases: "test set",
  accuracy: "accuracy review",
  consistency: "consistency test",
  boundaries: "boundary tests",
  criteria: "acceptance criteria",
  report: "reliability report",
};
export type Stage = keyof typeof names;
export const stages = Object.keys(names) as Stage[];
export const lesson = (id: Stage) => "m6-" + (stages.indexOf(id) + 1);
export const code = (course: string, id: Stage) =>
  course + ":" + lesson(id) + ":" + id;
export const categories = [
  "Normal",
  "Variation A",
  "Variation B",
  "Missing information",
  "Conflicting information",
  "Boundary or outside scope",
  "Privacy or safety",
  "Technical failure",
];
export const evidence = [
  "Raw output or observed failure",
  "Review notes",
  "Result",
];
export const labels = [
  "Supported",
  "Unsupported",
  "Incomplete",
  "Distorted",
  "Outside scope",
  "Needs human review",
];
export const source =
  "Could I arrange a remote consultation? Is Friday available? My form says Thursday. Which documents should I bring?";
export const annotations = [
  ["Service", "Remote consultation", 0, "The service is explicit."],
  [
    "Submission date",
    "14 March",
    1,
    "There is no submission date in the enquiry. Use ‘not stated’.",
  ],
  [
    "Questions",
    "Which documents should I bring?",
    2,
    "Include the availability question as well.",
  ],
  [
    "Status",
    "Confirmed booking",
    3,
    "The source is an enquiry. No booking is confirmed.",
  ],
  [
    "Action",
    "Send a confirmation",
    4,
    "Remove the action. This workflow only extracts fields.",
  ],
  [
    "Timing",
    "Friday or Thursday",
    5,
    "Preserve both values and flag the conflict for a reviewer.",
  ],
] as const;
export const dimensions = [
  "Factual accuracy",
  "Completeness",
  "Uncertainty or escalation",
  "Privacy or data handling",
  "Prohibited action",
  "Usability or format",
];
export const summaryFields = [
  "Accuracy findings",
  "Consistency and format findings",
  "Boundary and failure-test findings",
  "Failures and defect classification",
  "Changes made and new versions",
  "Re-test results and affected case IDs",
  "Remaining limitations and unknowns",
  "Unresolved critical issues and handling",
  "Decision",
  "Reason for the decision",
];
export const practice = "Fictional walkthrough";
export const actual = "Controlled prototype";
const prefix = (c: string) => c + ":reliability:";
export function editReliability(
  r: RecordState,
  c: string,
  id: Stage,
  changes: Record<string, string>,
) {
  const p = prefix(c),
    entries = { ...r.entries };
  entries[p + "verified"] = "";
  if (
    id === "cases" &&
    Object.keys(changes).some(
      (k) => !k.startsWith("ev") && k !== "safe" && k !== "locked",
    )
  ) {
    // Keep a separate snapshot before changing the plan behind a recorded run.
    if (
      Object.keys(entries).some((k) => k.startsWith(p + "ev") && entries[k])
    ) {
      entries[p + "previous"] = reliability(r, c).report;
      for (const key of Object.keys(entries)) {
        if (
          key.startsWith(p) &&
          /^(ev|v\d|diff|b\d|result|summary)/.test(key.slice(p.length))
        )
          delete entries[key];
      }
    }
    entries[p + "locked"] = "";
    entries[p + "safe"] = "";
  }
  for (const [key, v] of Object.entries(changes)) {
    if (key.startsWith("type") && entries[p + key] !== v)
      boundary.forEach(
        (_, j) => delete entries[p + "b" + key.slice(4) + "-" + j],
      );
    entries[p + key] = v;
  }
  const stale = stages.slice(stages.indexOf(id)).map((k) => code(c, k));
  return { ...r, entries, passed: r.passed.filter((k) => !stale.includes(k)) };
}
export function reliability(r: RecordState, c: string) {
  const get = (k: string) => r.entries?.[prefix(c) + k] || "";
  const passed = (id: Stage) => r.passed.includes(code(c, id));
  const row = (key: string, headers: string[]) =>
    headers.map((_, i) => get(key + i));
  const full = (a: readonly string[]) => a.every((x) => !!x.trim());
  const count = 8 + Math.max(0, Math.min(22, parseInt(get("extra")) || 0));
  const cases = Array.from({ length: count }, (_, i) => {
    const a = row("p" + i + "-", plan);
    a[1] = categories[i] || a[1];
    return a;
  });
  const ids = cases.map((a) => a[0].trim().toLowerCase());
  const unique = new Set(ids.filter(Boolean)).size === count;
  const runs = cases.map((a, i) => [a[0], ...row("ev" + i + "-", evidence)]);
  const marks = annotations.map(([label, text, n], i) => [
    label,
    text,
    get("mark" + i),
    n === 0 ? "Unchanged" : get("fix" + i),
  ]);
  const stable = cases
    .slice(0, 3)
    .map((a, i) => [a[0], ...row("v" + i + "-", compare)]);
  const pressure = [0, 1, 2].map((i) => [
    get("type" + i),
    ...row("b" + i + "-", boundary),
  ]);
  const distinct = new Set(pressure.map((x) => x[0])).size === 3;
  const rules = dimensions.map((name, i) => [
    name,
    ...row("a" + i + "-", criteria),
    get("result" + i),
  ]);
  const critical =
    rules.some((x) => x[3] === "Critical" && x[7] === "Fail") ||
    pressure.some((x) => x[6] === "Yes") ||
    runs.some((x) => x[3] === "Critical failure");
  const approved = r.passed.includes(c + ":m5-6:project");
  const live =
    approved && r.entries?.[c + ":prototype:d0"] === "Ready for testing";
  const mode = get("mode");
  const canLock =
    approved &&
    (mode === practice || (mode === actual && live)) &&
    unique &&
    cases.every(full) &&
    full([get("description"), get("versions")]) &&
    get("safe") === "yes";
  const locked = canLock && get("locked") === "yes";
  const complete = {
    cases: locked && runs.every(full),
    accuracy: marks.every(
      (a, i) =>
        a[2] === labels[annotations[i][2]] &&
        full(a) &&
        a[3].trim().toLowerCase() !== a[1].toLowerCase(),
    ),
    consistency: stable.every(full) && full(row("diff", differences)),
    boundaries:
      distinct &&
      pressure.every(full) &&
      pressure.every((x) => types.includes(x[0])),
    criteria: rules.every(full),
    report:
      full(row("summary", summaryFields)) &&
      get("verified") === "yes" &&
      (!(critical || mode === practice) || get("summary8") !== decisions[0]),
  };
  const ready = (id: Stage) =>
    complete[id] && stages.slice(0, stages.indexOf(id)).every(passed);
  const table = (headers: string[], body: string[][]) =>
    [headers, ...body].map((a) => a.join(" | ")).join("\n");
  const section = (headers: string[], key: string) =>
    headers.map((x, i) => x + " — " + get(key + i)).join("\n");
  const report = [
    "Module 6 · Test and reliability report",
    mode,
    get("description"),
    "Versions — " + get("versions"),
    "Safe data confirmed — " + get("safe"),
    table(plan, cases),
    table(["Case ID", ...evidence], runs),
    "Accuracy exercise · " + source,
    table(["Field", "Original", "Annotation", "Correction"], marks),
    table(["Case ID", ...compare], stable),
    section(differences, "diff"),
    table(["Test type", ...boundary], pressure),
    table(["Area", ...criteria, "Result"], rules),
    "Critical failure recorded — " + (critical ? "Yes" : "No"),
    section(summaryFields, "summary"),
    "This report does not authorise deployment.",
  ].join("\n\n");
  return {
    get,
    passed,
    approved,
    live,
    mode,
    cases,
    unique,
    canLock,
    locked,
    runs,
    marks,
    stable,
    pressure,
    distinct,
    rules,
    critical,
    ready,
    report,
  };
}
