import type { RecordState } from "./progress";
export const steps = [
  "observations",
  "task",
  "filters",
  "judgement",
  "ranking",
  "record",
] as const;
export type Step = (typeof steps)[number];
export const titles = [
  "Observation board",
  "Task description",
  "Five filters",
  "Decision practice",
  "Comparison",
  "Decision record",
];
export const stepIds = ["m2-1", "m2-2", "m2-3", "m2-4", "m2-5", "m2-5"];
export const headers = [
  "Opportunity",
  "Value",
  "Repeatability",
  "Input control",
  "Reviewability",
  "Consequence of error",
  "Reversibility",
  "Effort to prototype",
  "Evidence still needed",
  "Decision",
];
export const taskFields = [
  "Task name",
  "Purpose",
  "Start condition",
  "End condition",
  "Owner",
  "Frequency",
  "Inputs",
  "Current steps",
  "Output",
  "Normal cases",
  "Exceptions",
  "What could happen if the result is wrong",
  "Who reviews the result",
  "What does the reviewer check",
  "Information that must be protected",
  "Constraints or requirements",
  "What the task does not include",
];
export const filterFields = [
  "Meaningful value",
  "Repeatable structure",
  "Controllable information",
  "Meaningful review",
  "Acceptable consequence",
];
export const prompts = [
  "I chose this opportunity because",
  "The strongest alternative was",
  "I rejected or postponed that alternative because",
  "The main uncertainty is",
  "Before building, I need to find out",
];
export const decisions = [
  "Continue to workflow mapping",
  "Redesign and rescreen",
  "Keep manual for now",
  "Reject this use case",
];
export const code = (course: string, i: number) =>
  course + ":" + stepIds[i] + ":" + steps[i];
export function revise(
  r: RecordState,
  course: string,
  step: number,
  changes: Record<string, string>,
) {
  const entries = { ...r.entries };
  for (const [name, value] of Object.entries(changes))
    entries[course + ":op:" + name] = value;
  const stale = steps
    .map((_, i) => code(course, i))
    .filter(
      (_, i) =>
        i === step ||
        i === 5 ||
        (step === 0 && [1, 2, 4].includes(i)) ||
        (step === 1 && [2, 4].includes(i)),
    );
  entries[course + ":mapping:verified"] = "";
  entries[course + ":instruction:verified"] = "";
  stale.push(
    course + ":m3-1:canvas",
    course + ":m3-5:map",
    course + ":m4-3:format",
    course + ":m4-5:rules",
    course + ":m4-5:package",
  );
  return { ...r, entries, passed: r.passed.filter((k) => !stale.includes(k)) };
}
export function projectData(r: RecordState, course: string) {
  const get = (id: string) => r.entries?.[course + ":op:" + id] ?? "";
  const old = (id: string) => r.entries?.[course + ":work:" + id] ?? "";
  const count = Math.max(1, Math.min(5, Number(get("count")) || 1));
  const main = get("main") || "0",
    alt = get("alt") || "manual";
  const options = Array.from({ length: count }, (_, i) => String(i));
  const task = (id: string, j: number) => get("obs" + id + "-" + j);
  const name = (id: string) =>
    id === "manual"
      ? "Keep the current process manual"
      : task(id, 0) || "Task " + (Number(id) + 1);
  const description = taskFields.map((_, i) => get(main + ":d" + i));
  const gates = filterFields.map((title, i) => [
    title,
    ...["e", "c", "a"].map((k) => get(main + ":f" + i + k)),
  ]);
  const ids = alt === "manual" ? [main, "manual"] : [main, alt, "manual"];
  const rankKey = (id: string, i: number) => main + ":rank:" + id + ":" + i;
  const rating = ids.map((id) => [
    name(id),
    ...headers.slice(1).map((_, i) => get(rankKey(id, i))),
  ]);
  const pair = main + "-" + alt + ":";
  const written = prompts.map((_, i) => get(pair + "why" + i));
  const starting = [
    [0],
    [1, 2],
    [3],
    [4],
    [6, 8],
    [5],
    [7],
    [16],
    [],
    [18],
  ].map(
    (ids, i) =>
      old("c" + i) ||
      (i === 8
        ? old("p6")
        : ids
            .map((k) => old(String(k)))
            .filter(Boolean)
            .join(" · ")),
  );
  const prev = Array.from({ length: 10 }, (_, i) => old("control-note" + i));
  const guard = gates.some(
    (row) => row[2] === "Unknown" || row[3] !== "Continue",
  );
  const choice = get(pair + "decision");
  const note = get(pair + "reason");
  const evidence = get(pair + "evidence");
  const fields = (keys: string[], vals: string[]) =>
    keys.map((label, i) => label + " — " + (vals[i] || "Unknown")).join("\n");
  const report = [
    "Mettle · Opportunity decision record",
    "Module 0 · Project starting card\n" +
      fields(
        [
          "Project",
          "Task and purpose",
          "Owner",
          "Trigger",
          "Input and output",
          "Frequency",
          "Steps",
          "Reason",
          "Risk",
          "Practice material",
        ],
        starting,
      ),
    "Module 1 · AI role and control note\n" +
      fields(
        [
          "Role",
          "Allowed",
          "Prohibited",
          "Information",
          "Reviewer",
          "Review criteria",
          "Escalation",
          "Reversal",
          "Unknowns",
          "Decision",
        ],
        prev,
      ),
    "Module 2 · " + name(main) + "\n" + fields(taskFields, description),
    "Suitability filters\n" + gates.map((row) => row.join(" | ")).join("\n"),
    "Opportunity comparison\n" +
      [headers, ...rating].map((row) => row.join(" | ")).join("\n"),
    fields(prompts, written),
    fields(
      ["Decision", "Reasons to change or stop", "Evidence still needed"],
      [choice, note, evidence],
    ),
    "Continuing to mapping does not authorise deployment.",
  ].join("\n\n");
  return {
    get,
    old,
    count,
    main,
    alt,
    options,
    task,
    name,
    description,
    gates,
    ids,
    rankKey,
    rating,
    pair,
    written,
    starting,
    prev,
    guard,
    choice,
    note,
    evidence,
    report,
  };
}
