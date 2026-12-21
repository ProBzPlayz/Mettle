import type { RecordState } from "./progress";
import { operation } from "./operation";
export const baseline = [
  "Workflow task",
  "Observation period or case count",
  "Definition of one completed case",
  "Cases observed",
  "Total active work time",
  "Average active time per case",
  "Corrections",
  "Escalations",
  "Other relevant measure",
  "Data-handling note",
  "Why this period represents normal work",
];
export const headers = [
  "Measure",
  "Question",
  "Unit",
  "Baseline",
  "Target or gate",
  "Data source",
  "Owner",
  "Response if missed",
];
export const metrics = [
  [
    "Active time",
    "How much work time is needed per completed case?",
    "minutes/case",
    "",
    "",
    "",
    "",
    "",
  ],
  [
    "Accuracy",
    "How often is the output correct against the source?",
    "percentage",
    "",
    "",
    "",
    "",
    "",
  ],
  [
    "Correction rate",
    "How often must a reviewer correct the output?",
    "percentage",
    "",
    "",
    "",
    "",
    "",
  ],
  [
    "Review effort",
    "How long does human review take?",
    "minutes/case",
    "",
    "",
    "",
    "",
    "",
  ],
  [
    "Escalation rate",
    "How often does the workflow pause or route to a person?",
    "percentage",
    "",
    "",
    "",
    "",
    "",
  ],
  [
    "Safety gate",
    "Did a critical control fail?",
    "pass/fail",
    "",
    "pass",
    "",
    "",
    "",
  ],
];
export const effort = [
  "Input preparation",
  "Main work or tool run",
  "Human review",
  "Correction and rework",
  "Escalation and exception handling",
  "Recording and completion",
  "Total active effort",
  "Completed cases meeting quality gate",
  "Critical control failures",
];
export const questions = [
  "Which process required less total active effort?",
  "Which process completed more cases within the quality gate?",
  "What work moved from the original task into review or correction?",
  "What setup or maintenance effort must be included in an adoption decision?",
  "What evidence is still missing?",
];
export const training = [
  "Approved users",
  "Approved scope",
  "Workflow owner",
  "Reviewer",
  "Escalation contact",
  "Required training",
  "Review checklist",
  "Fallback process",
  "Defect-reporting method",
  "Change-approval method",
  "First review date",
  "Conditions that stop use",
];
export const memo = [
  "Workflow name and defined scope.",
  "Current process and baseline period.",
  "Measures selected and why they matter.",
  "Trial method and number of comparable cases.",
  "Manual-versus-assisted results.",
  "Quality, accuracy, consistency, and correction findings.",
  "Review effort and escalation findings.",
  "User or operator feedback.",
  "Privacy, security, copyright, fairness, and values status from Module 7.",
  "Setup, maintenance, tool, or other ongoing effort.",
  "Known limitations and untested conditions.",
  "Decision: adopt within scope, revise, narrow, pause, escalate, or reject.",
  "Conditions for continued use.",
  "Named owner, review date, and stop conditions.",
  "Next action before the capstone.",
];
export const names = {
  baseline: "baseline",
  measures: "measurement plan",
  effort: "comparison",
  training: "training plan",
  memo: "decision memo",
};
export type Stage = keyof typeof names;
export const stages = Object.keys(names) as Stage[];
export const lesson = (id: Stage) => "m8-" + (stages.indexOf(id) + 1);
export const code = (course: string, id: Stage) =>
  course + ":" + lesson(id) + ":" + id;
const prefix = (c: string) => c + ":value:";
export const decisions = [
  "Adopt within scope",
  "Revise",
  "Narrow",
  "Pause",
  "Escalate",
  "Reject",
];
export const onboarding = [
  "Purpose and permitted use",
  "Safe data boundary",
  "Review step",
  "Escalation rule",
  "Manual fallback",
];
export const origins = ["Observed", "Estimated"];
export const fmt = (n: number) => Number(n.toFixed(4)).toString();
export function numeric(s: string, integer = false) {
  if (!/^\d{1,9}(\.\d{1,3})?$/.test(s.trim())) return NaN;
  const n = Number(s);
  return integer && !Number.isInteger(n) ? NaN : n;
}
export function editValue(
  r: RecordState,
  c: string,
  id: Stage,
  changes: Record<string, string>,
) {
  const p = prefix(c),
    entries = { ...r.entries };
  entries[p + "verified"] = "";
  for (const [key, v] of Object.entries(changes)) entries[p + key] = v;
  const stale = stages.slice(stages.indexOf(id)).map((k) => code(c, k));
  return { ...r, entries, passed: r.passed.filter((k) => !stale.includes(k)) };
}
export function valueData(r: RecordState, c: string) {
  const op = operation(r, c),
    p = prefix(c);
  const get = (k: string) => r.entries?.[p + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(code(c, id));
  const full = (a: string[]) => a.every((x) => !!x.trim());
  const row = (head: string[], key: string) => head.map((_, i) => get(key + i));
  const origin = (k: string) =>
    get(k) === "Estimated" ? "Estimated · " + get(k + "why") : get(k);
  const tagged = (k: string) =>
    origins.includes(get(k)) &&
    (get(k) !== "Estimated" || !!get(k + "why").trim());
  const count = numeric(get("b3"), true),
    minutes = numeric(get("b4"));
  const avg = count > 0 && minutes >= 0 ? fmt(minutes / count) : "";
  const base = baseline.map((label, i) => [
    label,
    i === 5 ? avg : get("b" + i),
    i === 5 ? "Calculated from time and cases" : origin("source" + i),
  ]);
  const plan = metrics.map((defaults, i) =>
    defaults.map((v, j) => r.entries?.[p + "metric" + i + "-" + j] ?? v),
  );
  const n = numeric(get("n"), true);
  const sides = ["manual", "assisted"].map((key) => {
    const values = effort.map((_, i) => numeric(get(key + i), i > 6));
    values[6] =
      values.slice(0, 6).reduce((a, b) => a + Math.round(b * 1000), 0) / 1000;
    return values;
  });
  const [manual, assisted] = sides;
  const comparable =
    n > 0 && sides.every((a) => a.every(Number.isFinite) && a[7] <= n);
  const diff = (manual[6] - assisted[6]) / n;
  const percent =
    manual[6] > 0
      ? fmt(((diff * n) / manual[6]) * 100) + "%"
      : "Undefined (zero manual effort)";
  const results = comparable
    ? [
        "Manual · " + fmt(manual[6] / n) + " min/case",
        "Assisted · " + fmt(assisted[6] / n) + " min/case",
        "Difference · " + fmt(diff) + " min/case",
        "Change · " + percent,
      ]
    : [];
  const totals = effort.map((label, i) => [
    label,
    ...sides.map((a) => (Number.isFinite(a[i]) ? fmt(a[i]) : "")),
  ]);
  const critical = sides.some((a) => a[8] > 0) || get("gate") === "Fail";
  const blocked =
    critical ||
    op.status !== "Proceed" ||
    !op.passed("plan") ||
    op.blocks.length > 0 ||
    get("trial") !== "Observed" ||
    get("gate") !== "Pass";
  const answers = row(memo, "memo");
  answers[0] = get("b0") + " · " + get("t1");
  answers[1] = get("b1") + " · " + get("b2");
  answers[4] = results.join(" · ");
  answers[8] =
    op.status +
    " · " +
    op.get("plan5") +
    " · " +
    op.get("plan6") +
    " · " +
    op.get("unequal");
  answers[11] = get("decision");
  answers[13] = [get("t2"), get("t10"), get("t11")].join(" · ");
  const complete = {
    baseline:
      count > 0 &&
      [6, 7].every((i) => numeric(get("b" + i), true) >= 0) &&
      base.every((a, i) => full(a) && (i === 5 || tagged("source" + i))),
    measures:
      plan.every(full) &&
      new Set(plan.map((x) => x[0].trim().toLowerCase())).size === plan.length,
    effort:
      comparable &&
      tagged("trial") &&
      full(row(questions, "q")) &&
      !!get("gate"),
    training: full(row(training, "t")) && full(row(onboarding, "guide")),
    memo:
      op.passed("plan") &&
      full(answers) &&
      decisions.includes(get("decision")) &&
      (!blocked || get("decision") !== decisions[0]) &&
      full([get("why"), get("estimates")]) &&
      get("verified") === "yes",
  };
  const ready = (id: Stage) =>
    complete[id] && stages.slice(0, stages.indexOf(id)).every(passed);
  const table = (head: string[], body: string[][]) =>
    [head, ...body].map((a) => a.join(" | ")).join("\n");
  const section = (head: string[], body: string[]) =>
    head.map((label, i) => label + " — " + body[i]).join("\n");
  const brief = [
    "Module 8 · Adoption decision memo",
    section(memo, answers),
    "Comparable cases per process — " + get("n"),
    "Trial evidence — " + origin("trial"),
    "Quality and safety gate — " + get("gate"),
    "Estimates and assumptions — " + get("estimates"),
    "Judgement — " + get("why"),
  ].join("\n\n");
  const report = [
    brief,
    "Baseline · minutes\n" + table(["Field", "Value", "Evidence"], base),
    table(headers, plan),
    "Effort · minutes across all comparable cases\n" +
      table(["Component", "Manual", "Assisted"], totals),
    section(questions, row(questions, "q")),
    section(training, row(training, "t")),
    "Five-minute onboarding\n" + section(onboarding, row(onboarding, "guide")),
  ].join("\n\n");
  return {
    op,
    get,
    passed,
    ready,
    avg,
    plan,
    comparable,
    results,
    totals,
    critical,
    blocked,
    answers,
    brief,
    report,
    n,
    sides,
  };
}
