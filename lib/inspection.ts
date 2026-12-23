import { resetPrep } from "./preparation";
import type { RecordState } from "./progress";
const fields = {
  structure: [
    "What does one row represent in your project dataset?",
    "Which fields identify a record and which fields describe or measure it?",
    "What would a row count mean?",
    "What would a unique identifier count mean?",
    "Which measure would be unsafe to calculate without further inspection?",
  ],
  source: [
    "Dataset name",
    "Source or creator",
    "Purpose of collection",
    "System, form, or process used",
    "Collection start date",
    "Collection end date",
    "Expected population",
    "Actual extract or file coverage",
    "Who entered or changed records",
    "Known collection changes",
    "Known filters",
    "Known exclusions",
    "Test or training records present?",
    "Synthetic, public, or authorised redacted data?",
    "Permission or reuse note",
    "Source limitations",
    "Does the source match the population in your analysis brief?",
    "Does the source cover the defined period?",
    "What collection change could affect comparison?",
    "What source question must be answered before analysis continues?",
  ],
  coverage: [
    "Records",
    "Source",
    "Period",
    "Inclusion rule",
    "Exclusion rule",
    "Unobserved population or period",
    "Reason for this limit",
    "What is the intended population?",
    "What is the observed dataset?",
    "Where do they differ?",
    "Does the analysis question need to be narrowed?",
  ],
  report: [
    "Dataset name and version",
    "Source and purpose",
    "Rows",
    "Fields",
    "Row unit",
    "Date range",
    "Missingness findings",
    "Duplicate findings",
    "Label or unit inconsistencies",
    "Unusual or invalid values",
    "Coverage and sampling limits",
    "Issues affecting the analysis question",
    "Suitability",
    "Reason",
    "Required next action",
  ],
};
export const tasks = [
  "structure",
  "source",
  "inspection",
  "coverage",
  "report",
] as const;
export type Task = (typeof tasks)[number];
export const names = [
  "Row unit and field structure",
  "Data source",
  "Quality inspection",
  "Coverage and sampling",
  "Initial quality report",
];
export const verdicts = ["Suitable", "Conditionally suitable", "Unsuitable"];
export const columns = {
  field: [
    "Field",
    "Total rows",
    "Non-missing",
    "Missing or coded missing",
    "Distinct non-missing values",
    "Suspected inconsistencies",
    "Potential effect",
  ],
  issue: [
    "Field or records",
    "Issue type",
    "Evidence",
    "Possible explanation",
    "Immediate action",
  ],
  dictionary: [
    "Field name",
    "Plain-language meaning",
    "Type",
    "Unit",
    "Allowed values or format",
    "Example safe value",
    "Missing meaning",
    "Source or collection method",
    "Used in analysis?",
    "Sensitivity note",
    "Limitation",
  ],
};
export type Table = keyof typeof columns;
export const stageKey = (c: string, id: Task) =>
  c + ":m2-" + (tasks.indexOf(id) + 1) + ":" + id;
export function reopenInspection(
  r: RecordState,
  c: string,
  ids: readonly Task[],
) {
  const reset = ids.map((id) => stageKey(c, id));
  const entries = { ...r.entries };
  for (const k of reset) entries[k + ":review"] = "";
  return resetPrep(
    { ...r, entries, passed: r.passed.filter((x) => !reset.includes(x)) },
    c,
    ["files", "validate", "log"],
  );
}
export function changeInspection(
  r: RecordState,
  c: string,
  id: Task,
  patch: Record<string, string>,
) {
  const next = reopenInspection(r, c, id === "report" ? [id] : [id, "report"]);
  for (const [k, v] of Object.entries(patch))
    next.entries[stageKey(c, id) + ":" + k] = v;
  return next;
}
export function countsError(values: string[]) {
  const [total, present, missing, distinct] = values.map(Number);
  if (
    values.some(
      (x) => !/^\d+$/.test(x.trim()) || !Number.isSafeInteger(Number(x)),
    )
  )
    return "Enter non-negative whole numbers for all four counts.";
  if (present + missing !== total)
    return "Non-missing and missing counts must add up to total rows.";
  if (distinct > present || (!distinct && present))
    return "Check the distinct count against the number of non-missing values.";
  return "";
}
export function inspectionData(r: RecordState, c: string) {
  const get = (id: Task, key: string | number) =>
    r.entries?.[stageKey(c, id) + ":" + key] ?? "";
  const brief = (n: number) => r.entries?.[c + ":analysis:brief" + n] ?? "";
  const passed = (id: Task) => r.passed.includes(stageKey(c, id));
  const count = (id: Task, t: Table) =>
    Math.min(100, Math.max(1, parseInt(get(id, t + "Count"), 10) || 1));
  const scope = () => {
    const v = (i: number) =>
      get("coverage", i) || "[" + fields.coverage[i].toLowerCase() + "]";
    return (
      "This analysis covers " +
      v(0) +
      " from " +
      v(1) +
      " during " +
      v(2) +
      ". It includes " +
      v(3) +
      " and excludes " +
      v(4) +
      ". The results should not be generalised to " +
      v(5) +
      " because " +
      v(6) +
      "."
    );
  };
  type Group = {
    title: string;
    items: { key: string; label: string }[];
    table?: Table;
  };
  function groups(id: Task) {
    const out: Group[] = [];
    function section(title: string, labels: string[], start = 0) {
      out.push({
        title,
        items: labels.map((label, i) => ({ key: String(i + start), label })),
      });
    }
    function rows(table: Table, title: string) {
      for (let i = 1; i <= count(id, table); i++)
        out.push({
          title: title + String(i).padStart(2, "0"),
          table,
          items: columns[table].map((label, j) => ({
            key: table + i + "-" + j,
            label,
          })),
        });
    }
    if (id === "structure") section(names[0], fields.structure);
    if (id === "source") {
      section("Origin and collection", fields.source.slice(0, 8));
      section("Changes and permissions", fields.source.slice(8, 16), 8);
      section("Compare with your brief", fields.source.slice(16), 16);
    }
    if (id === "inspection") {
      rows("field", "Field ");
      if (get(id, "none") === "yes")
        section("Evidence for finding no issues", [
          "Which checks did you run and what did you observe?",
        ]);
      else rows("issue", "Issue Q-");
    }
    if (id === "coverage") {
      section("Set the boundaries", fields.coverage.slice(0, 7));
      section("Compare populations", fields.coverage.slice(7), 7);
    }
    if (id === "report") {
      rows("dictionary", "Dictionary entry ");
      section("Dataset overview", fields.report.slice(0, 6));
      section("Findings", fields.report.slice(6, 12), 6);
      section("Decision", fields.report.slice(12), 12);
    }
    return out;
  }
  function validate(id: Task) {
    for (const group of groups(id)) {
      const missing = group.items.find((x) => !get(id, x.key).trim());
      if (missing) return group.title + " · Complete “" + missing.label + "”.";
      if (group.table === "field") {
        const err = countsError(
          group.items.slice(1, 5).map((x) => get(id, x.key)),
        );
        if (err) return group.title + " · " + err;
        if (Number(get(id, group.items[1].key)) !== Number(get(id, "field1-1")))
          return "Use the same total row count for fields in one dataset.";
      }
    }
    if (id === "report") {
      if (!r.passed.includes(c + ":m1-5:brief"))
        return "Confirm the analysis brief in 1.5 first.";
      const pending = tasks.slice(0, 4).findIndex((k) => !passed(k));
      if (pending >= 0)
        return (
          "Review and confirm " +
          names[pending] +
          " in 2." +
          (pending + 1) +
          "."
        );
      if (
        ![2, 3].every(
          (i) =>
            /^\d+$/.test(get(id, i).trim()) &&
            Number.isSafeInteger(Number(get(id, i))),
        )
      )
        return "Enter whole numbers for rows and fields.";
      if (Number(get(id, 2)) !== Number(get("inspection", "field1-1")))
        return "Match the row count to your inspection in 2.3.";
      if (
        Number(get(id, 3)) <
        Math.max(count(id, "dictionary"), count("inspection", "field"))
      )
        return "The field total must cover the fields inspected and documented.";
      if (!verdicts.includes(get(id, 12)))
        return "Select a suitability decision.";
    }
    return "";
  }
  function notes(ids: readonly Task[]) {
    return [
      "Mettle 02 · Dataset inspection",
      "Analysis question",
      brief(5),
      ...ids.flatMap((id) => [
        names[tasks.indexOf(id)] + " · " + (passed(id) ? "Confirmed" : "Draft"),
        ...groups(id).map((g) =>
          [
            g.title,
            ...g.items.map((x) => x.label + "\n" + (get(id, x.key) || "—")),
          ].join("\n\n"),
        ),
        id === "coverage" ? scope() : "",
      ]),
    ]
      .filter(Boolean)
      .join("\n\n");
  }
  return { get, brief, passed, count, scope, groups, validate, notes };
}
