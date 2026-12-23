import { reopenComparison } from "./comparison";
import { key as findingsKey, stages as findingsStages } from "./findings";
import type { RecordState } from "./progress";
export const steps = [
  "files",
  "blanks",
  "standardise",
  "derive",
  "validate",
  "log",
] as const;
export type Step = (typeof steps)[number];
export const titles = [
  "File control",
  "Missing values",
  "Standardisation",
  "Transformation rules",
  "Validation",
  "Preparation log",
];
const { fields, examples, derived, checks } = {
  fields: [
    "Dataset or project name",
    "Original filename",
    "Original source or creator",
    "Original version",
    "Working-copy filename",
    "Current working version",
    "Preparation log filename",
    "Analysis output filename",
    "Tool or application used",
    "Date copied",
    "Person preparing the data",
    "Reviewer, if applicable",
    "Storage location",
    "Who has access",
    "Original row count",
    "Original field count",
    "Original field names",
    "Original date range",
    "Original identifier rule",
    "Original file checksum or other version marker, if available",
  ],
  examples: [
    "A cancelled event has no attendance value.",
    "A response-time field is blank because the case was not measured.",
    "A stock count is recorded as 0 after a physical check.",
    "A survey question was not shown to a respondent because it did not apply.",
    "A date field is blank and the source owner does not know why.",
  ],
  derived: [
    "Month from event date",
    "Response time in minutes from start and end timestamps",
    "Completion flag from a status field",
    "Attendance rate from registrations and attendance",
  ],
  checks: [
    "Total rows",
    "Unique identifiers",
    "Total of key measure",
    "Date minimum",
    "Date maximum",
    "Missing key fields",
    "Category totals",
  ],
};
export const decisions = [
  "Proceed",
  "Narrow",
  "Revise",
  "Obtain better data",
  "Stop",
];
const meanings = ["Zero", "Unknown", "Not recorded", "Not applicable"];
const treatments = [
  "Keep the verified zero",
  "Exclude from this calculation",
  "Investigate before continuing",
  "Retain as missing and report separately",
];
const reasons = [
  "A cancelled event has no held-event attendance. Define whether your base is scheduled or held events.",
  "No measurement was taken. Keep this distinct from a measured zero.",
  "A physical count of zero is an observation. Keep it in the calculation.",
  "The question did not apply. Restrict the denominator to eligible respondents.",
  "The reason is unknown. Investigate before assigning a date or including it in a period.",
];
export const prepKey = (c: string, id: Step) =>
  c + ":m3-" + (steps.indexOf(id) + 1) + ":" + id;
export function resetPrep(r: RecordState, c: string, ids: readonly Step[]) {
  const entries = { ...r.entries },
    keys = ids.map((x) => prepKey(c, x));
  if (ids.includes("log"))
    keys.push(
      ...findingsStages
        .filter((id) => id !== "numeric")
        .map((id) => findingsKey(c, id)),
    );
  for (const k of keys) entries[k + ":review"] = "";
  const next = {
    ...r,
    entries,
    passed: r.passed.filter((x) => !keys.includes(x)),
  };
  return ids.includes("log") ? reopenComparison(next, c) : next;
}
export function editPrep(
  r: RecordState,
  c: string,
  id: Step,
  patch: Record<string, string>,
) {
  const reset: Step[] = id === "log" ? ["log"] : [id, "validate", "log"];
  const next = resetPrep(r, c, reset);
  for (const [key, v] of Object.entries(patch))
    next.entries[prepKey(c, id) + ":" + key] = v;
  return next;
}
export const tables = {
  duplicate: "Duplicate review",
  label: "Label map",
  unusual: "Invalid or unusual values",
  sample: "Manual sample check",
  change: "Change",
};
export type Table = keyof typeof tables;
type Group = {
  title: string;
  table?: Table;
  items: { key: string; label: string; choices?: string[] }[];
};
export function preparation(r: RecordState, c: string) {
  const get = (id: Step, key: string) =>
    r.entries?.[prepKey(c, id) + ":" + key] ?? "";
  const passed = (id: Step) => r.passed.includes(prepKey(c, id));
  const count = (id: Step, t: Table) =>
    Math.min(
      100,
      Math.max(t === "sample" ? 3 : 1, parseInt(get(id, t + "Count")) || 0),
    );
  function groups(id: Step) {
    const out: Group[] = [];
    function add(
      title: string,
      base: string,
      labels: string[],
      choices: Record<number, string[]> = {},
      table?: Table,
    ) {
      out.push({
        title,
        table,
        items: labels.map((label, i) => ({
          key: base + i,
          label,
          choices: choices[i],
        })),
      });
    }
    function repeat(
      t: Table,
      labels: string[],
      choices: Record<number, string[]> = {},
    ) {
      for (let i = 1; i <= count(id, t); i++)
        add(
          tables[t] +
            (t === "change" ? " P-" : " ") +
            String(i).padStart(2, "0"),
          t + i + "-",
          labels,
          choices,
          t,
        );
    }
    if (id === "files") {
      add("Source and versions", "f", fields.slice(0, 8));
      add("People and access", "a", fields.slice(8, 14));
      add("Original state", "o", fields.slice(14));
    }
    if (id === "blanks") {
      examples.forEach((x, i) =>
        add(
          x,
          "b" + i + "-",
          [
            "Meaning",
            "Treatment",
            "Which records form the denominator and how does your choice affect the result?",
          ],
          { 0: meanings, 1: treatments },
        ),
      );
      add("Your dataset", "project", [
        "Missing field and meaning",
        "Treatment, denominator and effect on the planned analysis",
      ]);
    }
    if (id === "standardise") {
      repeat("duplicate", [
        "Rule tested",
        "Records affected",
        "Evidence",
        "Decision",
        "Count after decision",
      ]);
      repeat("label", [
        "Original label",
        "Prepared label",
        "Why they are equivalent or must remain separate",
        "Evidence or owner confirmation",
      ]);
      repeat("unusual", [
        "Field",
        "Value or pattern",
        "Why it needs review",
        "Action",
        "Effect on analysis",
      ]);
    }
    if (id === "derive") {
      derived.forEach((x, i) =>
        add(x, "d" + i + "-", [
          "Original fields",
          "Transformation rule",
          "Output unit",
          "Missing-value rule",
          "Validation check",
          "How could this mislead?",
        ]),
      );
      add("Your dataset", "project", [
        "Date and category rules",
        "Unit and derived-field rules",
      ]);
    }
    if (id === "validate") {
      checks.forEach((x, i) =>
        add(
          x,
          "v" + i + "-",
          [
            "Original",
            "Prepared",
            "Difference",
            "Explanation or unresolved issue",
            "Result",
          ],
          { 4: ["Pass", "Needs review", "Not applicable"] },
        ),
      );
      repeat(
        "sample",
        [
          "Sample ID",
          "Source value checked",
          "Prepared value",
          "Expected transformation",
          "Correct?",
          "Notes",
        ],
        { 4: ["Yes", "No", "Unclear"] },
      );
    }
    if (id === "log") {
      add("Version under review", "version", [
        "Prepared filename and version",
        "Describe the prepared dataset or simulated version",
      ]);
      repeat(
        "change",
        [
          "Date",
          "Preparer",
          "Source version",
          "Working version",
          "Field or records affected",
          "Original state",
          "Change made or proposed",
          "Reason",
          "Method or rule",
          "Number of records affected",
          "Effect on analysis",
          "Validation performed",
          "Reviewer",
          "Status",
        ],
        { 13: ["Approved", "Open", "Needs revision"] },
      );
      add(
        "Readiness decision",
        "decision",
        [
          "Unresolved issues and effect on the question",
          "Readiness",
          "Reason, scope and next action",
        ],
        { 1: decisions },
      );
    }
    return out;
  }
  function classify(i: number) {
    const m = get("blanks", "b" + i + "-0"),
      t = get("blanks", "b" + i + "-1");
    return meanings.indexOf(m) === [3, 2, 0, 3, 1][i] &&
      [[1, 3], [1, 2, 3], [0], [1, 3], [2]][i].includes(treatments.indexOf(t))
      ? ""
      : reasons[i];
  }
  function unresolved() {
    return (
      groups("validate").some((g) => {
        const x = get("validate", g.items[4].key);
        return g.table ? x !== "Yes" : x === "Needs review";
      }) ||
      groups("log").some(
        (g) => g.table && get("log", g.items[13].key) !== "Approved",
      )
    );
  }
  function validate(id: Step) {
    for (const g of groups(id)) {
      const missing = g.items.find(
        ({ key, choices }) =>
          !get(id, key).trim() || (choices && !choices.includes(get(id, key))),
      );
      if (missing) return g.title + " · Complete “" + missing.label + "”.";
    }
    const v = (k: string) => get(id, k).trim();
    const integer = (k: string) =>
      /^\d+$/.test(v(k)) && Number.isSafeInteger(Number(v(k)));
    if (id === "files") {
      if (
        new Set(["f1", "f4", "f6", "f7"].map((k) => v(k).toLowerCase()))
          .size !== 4
      )
        return "Use distinct filenames for the source, working copy, log and output.";
      if (!integer("o0") || !integer("o1"))
        return "Enter whole numbers for the original row and field counts.";
    }
    if (id === "blanks")
      return examples.map((_, i) => classify(i)).find(Boolean) || "";
    if (id === "validate") {
      for (const base of ["v0-", "v1-"]) {
        if (base === "v1-" && v(base + "4") === "Not applicable") continue;
        if (base === "v0-" && v(base + "4") === "Not applicable")
          return "Compare total rows before and after preparation.";
        if (!integer(base + "0") || !integer(base + "1"))
          return "Use non-negative whole numbers for rows and unique identifiers.";
        if (
          Number(v(base + "1")) - Number(v(base + "0")) !==
          Number(v(base + "2"))
        )
          return (
            "Check the difference for " +
            checks[base === "v0-" ? 0 : 1] +
            ". Use prepared minus original."
          );
      }
      if (passed("files") && Number(v("v0-0")) !== Number(get("files", "o0")))
        return "Match the original row count recorded in 3.1.";
    }

    if (id === "log") {
      if (!r.passed.includes(c + ":m2-5:report"))
        return "Confirm your inspection report in 2.5 first.";
      const pending = steps.slice(0, -1).findIndex((x) => !passed(x));
      if (pending >= 0)
        return "Review and confirm lesson 3." + (pending + 1) + " first.";
      if (groups(id).some((g) => g.table && !integer(g.items[9].key)))
        return "Record a whole number of affected records for each change.";
      if (v("decision1") === "Proceed") {
        if (r.entries?.[c + ":m2-5:report:12"] === "Unsuitable")
          return "Your inspection found the source unsuitable. Revisit 2.5 or choose a different next step.";
        if (unresolved())
          return "Resolve the open checks and changes, or choose a more limited next step.";
      }
    }
    return "";
  }
  function notes(ids: readonly Step[]) {
    return [
      "Mettle 02 · Data preparation",
      "Analysis question",
      r.entries?.[c + ":analysis:brief5"],
      ...ids.flatMap((id) => [
        titles[steps.indexOf(id)] +
          " · " +
          (passed(id) ? "Confirmed" : "Draft"),
        ...groups(id).map((g) =>
          [
            g.title,
            ...g.items.map((x) => x.label + "\n" + (get(id, x.key) || "—")),
          ].join("\n\n"),
        ),
      ]),
    ]
      .filter(Boolean)
      .join("\n\n");
  }
  return { get, passed, groups, validate, count, notes, classify, unresolved };
}
