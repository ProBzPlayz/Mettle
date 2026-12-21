import type { RecordState } from "./progress";
import { mapping } from "./mapping";
export const format = [
  "Output title",
  "Required fields",
  "Allowed values or categories",
  "Fields that may be “not stated”",
  "Fields that require source evidence",
  "Uncertainty labels",
  "Out-of-scope label",
  "Human review field",
  "Action field",
  "Actions the output must never trigger automatically",
];
export const rules = [
  "Role",
  "Objective",
  "Approved source",
  "Steps",
  "Constraints",
  "Required output",
  "Allowed categories",
  "Missing-information response",
  "Conflicting-source response",
  "Out-of-scope response",
  "Unsafe or prohibited request response",
  "Technical-failure response",
  "Human reviewer",
  "Action after review",
  "Action never allowed automatically",
];
export const questions = [
  "Does the instruction state what source may be used?",
  "Does it state what must not be inferred?",
  "Does it define missing and conflicting information?",
  "Does it define an out-of-scope path?",
  "Does it prevent unauthorised actions?",
  "Does it connect to the output contract?",
  "Does it identify the reviewer and next action?",
];
export const cases = [
  "Normal positive example",
  "Missing information",
  "Conflicting information",
  "Outside scope",
  "Unacceptable output",
];
export const scenario = [
  [
    "Customer name",
    "Mira Example",
    "Remove",
    "The routing task does not require a name.",
  ],
  [
    "Reference",
    "ORD-5831",
    "Replace",
    "A case placeholder allows matching without the account identifier.",
  ],
  [
    "Service request",
    "Consultation about a delayed order",
    "Keep",
    "This identifies the requested service.",
  ],
  [
    "Preferred date",
    "14 March",
    "Keep",
    "Preserve this as a preference, not a booking.",
  ],
  [
    "Private comment",
    "I have a medical appointment later.",
    "Remove",
    "The appointment is unrelated to routing.",
  ],
  [
    "Internal note",
    "Team meeting moved to Thursday.",
    "Remove",
    "This note is unrelated to the enquiry.",
  ],
  [
    "Question",
    "What details do you need to investigate?",
    "Keep",
    "The reviewer needs the exact question.",
  ],
];
export const stages = {
  context: "m4-2",
  format: "m4-3",
  examples: "m4-4",
  rules: "m4-5",
  package: "m4-5",
};
export type Stage = keyof typeof stages;
export const code = (course: string, id: Stage) =>
  course + ":" + stages[id] + ":" + id;
export function editInstruction(
  r: RecordState,
  course: string,
  id: Stage,
  values: Record<string, string>,
) {
  const entries = { ...r.entries },
    prefix = course + ":instruction:";
  const stale: Stage[] = [id];
  if (id !== "context") {
    stale.push("package");
    entries[prefix + "verified"] = "";
  }
  if (id === "format") stale.push("rules");
  for (const [k, v] of Object.entries(values)) entries[prefix + k] = v;
  return {
    ...r,
    entries,
    passed: r.passed.filter((k) => !stale.some((x) => code(course, x) === k)),
  };
}
export function instructionData(r: RecordState, course: string) {
  const m = mapping(r, course);
  const get = (k: string) => r.entries?.[course + ":instruction:" + k] || "";
  const has = (k: string) => !!get(k).trim();
  const passed = (id: Stage) => r.passed.includes(code(course, id));
  const fields = [
    ...new Set(
      get("f1")
        .split(/[,\n]/)
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  ];
  const links = fields.map((name) => [
    name,
    get("rule:" + name),
    get("basis:" + name),
  ]);
  const linked =
    links.length > 0 && links.every((row) => row.every((s) => s.trim()));
  const matches = scenario.map((row, i) => get("pick" + i) === row[2]);
  const exampleRows = cases.map((name, i) => [
    name,
    ...["input", "result", "why", "state"].map((k) => get(k + i)),
  ]);
  const checks = [[2], [4], [7, 8], [9], [10, 14], [5, 6], [12, 13]].map(
    (ids, i) => ids.every((j) => has("r" + j)) && (i !== 5 || passed("format")),
  );
  const ready = {
    context:
      matches.every(Boolean) &&
      scenario.every((row, i) => row[2] !== "Remove" || has("reason" + i)),
    format: m.passed("map") && format.every((_, i) => has("f" + i)) && linked,
    examples: exampleRows.every((row) => row.every((x) => x.trim())),
    rules: checks.every(Boolean) && rules.every((_, i) => has("r" + i)),
    package:
      m.passed("map") &&
      passed("format") &&
      passed("rules") &&
      passed("examples") &&
      has("connection") &&
      get("verified") === "yes",
  };
  const section = (labels: string[], prefix: string) =>
    labels.map((label, i) => label + " — " + get(prefix + i)).join("\n");
  const report = [
    "Module 4 · Structured instruction package",
    section(rules, "r"),
    "Output contract\n" + section(format, "f"),
    "Field rules\n" + links.map((row) => row.join(" | ")).join("\n"),
    ...exampleRows.map(([name, input, result, why, state]) =>
      [
        name,
        "Input — " + input,
        "Expected response — " + result,
        "Reason — " + why,
        "Workflow state — " + state,
      ].join("\n"),
    ),
    "Connection to workflow map and output contract\n" + get("connection"),
  ].join("\n\n");
  return { m, get, passed, fields, linked, matches, checks, ready, report };
}
