export const canvas = [
  "Purpose",
  "Trigger",
  "Owner and participants",
  "Inputs",
  "Preparation and validation",
  "AI-assisted step",
  "Human review and approval",
  "Output",
  "Action or storage",
  "Exceptions and escalation",
  "Stop and rollback",
  "Record and measurement",
];
export const [input, output, review]: string[][] = [
  [
    "Input name",
    "Source",
    "Approved for use",
    "Format",
    "Required fields",
    "Optional fields",
    "Unnecessary or prohibited fields",
    "Sensitive information present",
    "Validation check",
    "What happens if incomplete",
  ],
  [
    "Output name",
    "Purpose",
    "Required fields",
    "Allowed categories or values",
    "Source or evidence reference",
    "How missing information is shown",
    "How uncertainty is shown",
    "What the output must not infer",
    "Human reviewer",
    "Action allowed after approval",
  ],
  [
    "Review point",
    "What output is being reviewed",
    "Source available to reviewer",
    "Review criteria",
    "Who may review",
    "What the reviewer may approve",
    "What the reviewer may correct",
    "What requires escalation",
    "Who receives escalations",
    "What causes the workflow to stop",
    "What is recorded",
  ],
];
export const exceptions = [
  "Missing information",
  "Conflicting information",
  "Technical failure",
  "Unsafe or out-of-scope output",
  "Incorrect result discovered after approval",
];
export const response = [
  "How it is detected",
  "Immediate response",
  "Who handles it",
  "Can the result be reversed?",
  "What is recorded?",
];
export const finish = [
  "Completion condition",
  "Source facts",
  "Instructions and transformations",
  "Decisions and actions",
  "Rollback or correction method",
  "Manual fallback",
];

import type { RecordState } from "./progress";
export const stages = {
  canvas: "m3-1",
  contract: "m3-3",
  review: "m3-4",
  exceptions: "m3-5",
  map: "m3-5",
};
export type Stage = keyof typeof stages;
export function mapping(r: RecordState, course: string) {
  const get = (key: string) =>
    r.entries?.[course + ":mapping:" + key]?.trim() || "";
  const code = (id: Stage) => course + ":" + stages[id] + ":" + id;
  const passed = (id: Stage) => r.passed.includes(code(id));
  const paths = [
    ...exceptions,
    ...Array.from(
      { length: Math.min(10, Math.max(0, parseInt(get("extra")) || 0)) },
      (_, i) => get("name" + (i + 5)),
    ),
  ];
  const fields = Array.from(
    new Set(
      get("out2")
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  );
  const rows = (names: string[], prefix: string) =>
    names.map((label, i) => [label, get(prefix + i)]);
  const sheet = {
    canvas: [
      ["Process to map", get("subject")],
      ...canvas.map((label, i) => [
        label,
        [get("status" + i), get("c" + i)].filter(Boolean).join(" · "),
      ]),
    ],
    input: rows(input, "in"),
    output: rows(output, "out"),
    links: fields.map((name) => [
      name,
      get("rule:" + name),
      get("basis:" + name),
    ]),
    review: rows(review, "r"),
    paths: paths.map((name, i) => [
      name,
      ...response.map((_, j) => get("e" + i + "-" + j)),
    ]),
    finish: rows(finish, "final"),
  };
  const full = (rows: string[][]) => rows.every((row) => row.every(Boolean));
  const ready = {
    canvas:
      r.passed.includes(course + ":m2-5:record") &&
      !!get("subject") &&
      canvas.every(
        (_, i) =>
          ["Unknown", "Not applicable"].includes(get("status" + i)) ||
          !!(get("status" + i) && get("c" + i)),
      ),
    contract:
      full(sheet.input) &&
      full(sheet.output) &&
      fields.length > 0 &&
      full(sheet.links),
    review: full(sheet.review),
    exceptions: full(sheet.paths),
    map:
      passed("canvas") &&
      passed("contract") &&
      passed("review") &&
      passed("exceptions") &&
      full(sheet.finish) &&
      get("verified") === "yes",
  };
  const report = [
    ["Module 3 · Workflow canvas", sheet.canvas],
    ["Input specification", sheet.input],
    ["Output contract", sheet.output],
    ["Output sources and rules", sheet.links],
    ["Review and escalation", sheet.review],
    ["Exception paths", [["Exception", ...response], ...sheet.paths]],
    ["Completion, boundaries and recovery", sheet.finish],
  ] as const;
  return {
    code,
    passed,
    ready,
    paths,
    fields,
    sheet,
    report: report
      .map(
        ([title, lines]) =>
          title + "\n" + lines.map((row) => row.join(" | ")).join("\n"),
      )
      .join("\n\n"),
  };
}
export function editMap(
  r: RecordState,
  course: string,
  id: Stage,
  changes: Record<string, string>,
) {
  const { code } = mapping(r, course);
  const entries = { ...r.entries };
  const prefix = course + ":mapping:";
  entries[prefix + "verified"] = "";
  entries[course + ":instruction:verified"] = "";
  for (const [k, v] of Object.entries(changes)) entries[prefix + k] = v;
  return {
    ...r,
    entries,
    passed: r.passed.filter(
      (k) =>
        k !== code(id) &&
        k !== code("map") &&
        ![":m4-3:format", ":m4-5:rules", ":m4-5:package"].some(
          (s) => k === course + s,
        ),
    ),
  };
}
