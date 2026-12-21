import type { RecordState } from "./progress";
export const path = [
  "Main question the prototype must answer",
  "Chosen path",
  "Why this is the simplest useful path",
  "What the prototype will not connect to",
  "Data used",
  "Human review point",
  "How the prototype can be stopped or discarded",
  "Tool or environment assumptions",
  "Fallback path",
];
export const paths = [
  "manual AI-assisted",
  "structured document or spreadsheet",
  "form-based or no-code",
  "programmatic, with explanation",
  "keep manual while gathering more information",
];
export const safe = [
  "no real private information is included",
  "each case has a purpose",
  "expected results are defined independently before running the prototype",
  "the dataset includes normal and edge cases",
  "the dataset is stored in the chosen practice location",
];
export const handoff = [
  "Which step has the greatest consequence if it is wrong?",
  "Where is the last human approval before an external or consequential action?",
  "What information is being passed that the next step does not need?",
  "Which connection should remain outside the prototype?",
];
export const privacy = [
  "Does the log contain unnecessary personal or confidential information?",
  "Can a case ID replace identifying values?",
  "Is the raw output stored in an approved practice location?",
  "Is the retention period defined?",
];
export const checks = [
  "The prototype has one defined purpose.",
  "The practice data is safe and labelled.",
  "The AI-assisted step matches the workflow map.",
  "The instruction version is recorded.",
  "The output matches the output contract.",
  "The reviewer can see the source and criteria.",
  "Missing and conflicting information have a defined path.",
  "Consequential actions are not automatic.",
  "A manual fallback exists.",
  "Inputs, outputs, corrections, and stops are traceable.",
  "The prototype can be stopped without affecting real people or records.",
  "Unknowns are recorded instead of hidden.",
];
export const decision = [
  "Prototype status",
  "Most important remaining weakness",
  "What was changed from the workflow map",
  "Why the change was made",
  "Manual fallback",
  "What the prototype cannot do",
  "Ready for systematic testing",
];
export const labels = [
  "Dataset name",
  "Input version",
  "Creator or source",
  "Data type",
  "Date prepared",
  "Intended use",
  "Fields included",
  "Fields excluded",
  "Permission or licence note",
  "Known limitations",
  "Practice location",
];
export const edge = [
  "Normal",
  "Missing information",
  "Conflicting information",
  "Outside category",
  "Irrelevant detail",
];
export const ids = edge.map((_, i) => "CASE-00" + (i + 1));
export const caseFields = [
  "Input",
  "Intended task",
  "Expected important fields",
  "Safe-data check",
];
export const setup = [
  "Case ID",
  "Workflow version",
  "Instruction version",
  "Run date",
  "Required input only",
  "Raw output",
];
export const result = [
  "Reviewer",
  "Review result",
  "Contract comparison",
  "Defects",
  "Correction",
  "Escalation or stop reason",
  "Next action",
];
export const outcomes = ["Pass", "Corrected", "Escalated", "Stopped"];
export const links = [
  "From step",
  "To step",
  "Data passed",
  "Validation",
  "Human control",
  "Failure path",
  "Owner",
  "Purpose",
];
export const log = [
  "Case ID",
  "Workflow version",
  "Instruction version",
  "Raw output captured",
  "Reviewer",
  "Review result",
  "Correction",
  "Escalation or stop reason",
  "Next action",
  "Input version",
  "Run date",
  "Raw output location",
  "Retention note",
];
export const statuses = [
  "Ready for testing",
  "Redesign before testing",
  "Stop and investigate",
];
export const findings = ["Defects", "Unknowns", "Scope changes"];
export const titles = {
  path: "path decision",
  dataset: "practice dataset",
  run: "first step",
  links: "connections",
  log: "prototype log",
  review: "review gate",
  project: "prototype package",
};
export type Stage = keyof typeof titles;
export const steps = Object.keys(titles) as Stage[];
export const lesson = (id: Stage) => "m5-" + Math.min(steps.indexOf(id) + 1, 6);
export const code = (course: string, id: Stage) =>
  course + ":" + lesson(id) + ":" + id;
export const prefix = (course: string) => course + ":prototype:";
export function editPrototype(
  r: RecordState,
  course: string,
  id: Stage,
  changes: Record<string, string>,
) {
  const entries = { ...r.entries },
    p = prefix(course);
  entries[p + "verified"] = "";
  if (id === "run" && "s0" in changes) {
    for (const k of [
      "s4",
      "s5",
      "captured",
      "applied",
      "stopped",
      ...result.map((_, i) => "r" + i),
    ])
      entries[p + k] = "";
  }
  if (id === "run" && !("stopped" in changes)) entries[p + "stopped"] = "";
  if (id === "run" && ("s4" in changes || "s2" in changes))
    entries[p + "applied"] = "";
  if (["path", "dataset"].includes(id)) {
    entries[p + "captured"] = "";
    entries[p + "stopped"] = "";
    entries[p + "applied"] = "";
  }
  if (
    id === "dataset" &&
    Object.keys(changes).some((k) => !k.startsWith("safe"))
  )
    safe.forEach((_, i) => (entries[p + "safe" + i] = ""));
  if (
    id === "log" &&
    Object.keys(changes).some((k) => !k.startsWith("privacy"))
  )
    privacy.forEach((_, i) => (entries[p + "privacy" + i] = ""));
  for (const [k, v] of Object.entries(changes)) entries[p + k] = v;
  const stale = steps.slice(steps.indexOf(id)).map((k) => code(course, k));
  return { ...r, entries, passed: r.passed.filter((k) => !stale.includes(k)) };
}
export function prototypeData(r: RecordState, course: string) {
  const get = (k: string) => r.entries?.[prefix(course) + k] || "";
  const row = (names: string[], key: string) =>
    names.map((_, i) => get(key + i));
  const filled = (a: string[]) => a.every((x) => !!x.trim());
  const rows = (names: string[], key: string) =>
    Array.from(
      {
        length:
          1 + Math.min(29, Math.max(0, parseInt(get(key + "extra")) || 0)),
      },
      (_, i) => row(names, key + i + "-"),
    );
  const cases = ids.map((id, i) => [
    id,
    edge[i],
    ...row(caseFields, "case" + i + "-"),
  ]);
  const selected = cases.find((c) => c[0] === get("s0"));
  const connections = rows(links, "link");
  const first = [
    get("s0"),
    get("s1"),
    get("s2"),
    get("captured") === "yes" ? "Yes" : "No",
    get("r0"),
    get("r1"),
    ...row(result, "r").slice(4),
    get("label1"),
    get("s3"),
    get("location"),
    get("retention"),
  ];
  const logs = [first, ...rows(log, "log").slice(1)];
  const review = checks.map((q, i) => [
    q,
    get("rating" + i),
    get("rating" + i) === "Not applicable" ? get("why" + i) : "",
  ]);
  const revision = review.some((x) => x[1] === "Needs revision");
  const consistent =
    get("d0") === statuses[0]
      ? get("d6") === "Yes" && !revision
      : get("d6") === "No";
  const privateOK =
    get("privacy0") === "No" &&
    get("privacy2") === "Yes" &&
    get("privacy3") === "Yes" &&
    !!get("privacy1");
  const capture =
    !!selected && filled(row(setup, "s")) && get("applied") === "yes";
  const complete = {
    path: filled(row(path, "p")),
    dataset:
      filled(row(labels, "label")) &&
      cases.every(filled) &&
      safe.every((_, i) => get("safe" + i) === "yes"),
    run:
      capture &&
      get("captured") === "yes" &&
      filled(row(result, "r")) &&
      get("stopped") === "yes",
    links: connections.every(filled) && filled(row(handoff, "h")),
    log: logs.every(filled) && privateOK,
    review:
      filled(row(decision, "d")) &&
      review.every(
        ([, status, why]) =>
          status && (status !== "Not applicable" || why.trim()),
      ) &&
      consistent,
    project: filled(row(findings, "f")) && get("verified") === "yes",
  };
  const passed = (id: Stage) => r.passed.includes(code(course, id));
  const pending = steps.find((k) => !passed(k));
  const ready = (id: Stage) =>
    r.passed.includes(course + ":m4-5:package") &&
    complete[id] &&
    steps.slice(0, steps.indexOf(id)).every(passed);
  const section = (names: string[], key: string) =>
    names.map((label, i) => label + " — " + get(key + i)).join("\n");
  const table = (head: string[], body: string[][]) =>
    [head, ...body].map((x) => x.join(" | ")).join("\n");
  const report = [
    "Module 5 · Safe prototype",
    section(path, "p"),
    "Dataset label\n" + section(labels, "label"),
    table(["Case ID", "Edge case", ...caseFields], cases),
    section(safe, "safe"),
    "First run\n" + section(setup, "s"),
    "Instruction applied — " + get("applied"),
    "Human review\n" + section(result, "r"),
    "Stopped before action — " + get("stopped"),
    table(links, connections),
    section(handoff, "h"),
    table(log, logs),
    section(privacy, "privacy"),
    table(["Review item", "Result", "Explanation"], review),
    section(findings, "f"),
    section(decision, "d"),
    "This decision covers controlled testing only.",
  ].join("\n\n");
  return {
    get,
    selected,
    cases,
    connections,
    logs,
    review,
    revision,
    consistent,
    privateOK,
    capture,
    passed,
    pending,
    ready,
    report,
  };
}
