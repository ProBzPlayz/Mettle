import { reopenComparison } from "./comparison";
import type { RecordState } from "./progress";
export const stages = [
  "categories",
  "numeric",
  "distribution",
  "periods",
  "selection",
  "findings",
] as const;
export type Stage = (typeof stages)[number];
export const names = [
  "Category summary",
  "Numeric measures",
  "Distribution review",
  "Period summary",
  "Measure selection",
  "Findings table",
];
const [categoryQuestions, situations, claims] = [
  [
    "What exactly does one count represent?",
    "Which denominator best fits the analysis question?",
    "How does missing category information affect interpretation?",
    "Which category should be investigated, and what evidence supports that choice?",
  ],
  [
    "Completion times with several very long cases.",
    "Total monthly donations in a synthetic fundraising table.",
    "Number of requests per category.",
    "A target that requires knowing the upper end of response times.",
  ],
  [
    "“Requests doubled, so demand doubled.”",
    "“The average response time fell after the process change, so the change caused the improvement.”",
    "“March had fewer cases because the service became less popular.”",
    "“The monthly total is higher, so performance improved.”",
  ],
];
export const measures = [
  "Count",
  "Total",
  "Mean",
  "Median",
  "Range",
  "Selected percentile",
];
export const guidance = [
  "Consider whether the long tail would pull the mean away from a typical case.",
  "Check whether the question asks for an amount across the whole month.",
  "Check that each record contributes once to its category.",
  "Specify a percentile and calculation method for the upper end.",
];
export const checks = [
  "Period length",
  "Denominator",
  "Case mix",
  "Data completeness",
  "Changed definitions",
  "Alternative explanations",
];
export const key = (c: string, id: Stage) =>
  c + ":m4-" + (stages.indexOf(id) + 1) + ":" + id;
export function editFindings(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const prefix = key(c, id),
    last = key(c, "findings");
  const entries = {
    ...r.entries,
    [prefix + ":review"]: "",
    [last + ":review"]: "",
  };
  for (const [k, v] of Object.entries(patch)) entries[prefix + ":" + k] = v;
  return reopenComparison(
    {
      ...r,
      entries,
      passed: r.passed.filter((x) => x !== prefix && x !== last),
    },
    c,
  );
}
export function stats(values: number[]) {
  const a = [...values].sort((x, y) => x - y),
    n = a.length;
  if (!n || !a.every(Number.isFinite)) throw Error("Enter finite values");
  const mid = Math.floor(n / 2);
  return {
    count: n,
    min: a[0],
    max: a[n - 1],
    range: a[n - 1] - a[0],
    mean: a.reduce((x, y) => x + y, 0) / n,
    median: n % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2,
    p90: a[Math.ceil(0.9 * n) - 1],
  };
}
export function parseValues(raw: string) {
  const cells = raw
    .trim()
    .split(/[,;\n]/)
    .map((s) => s.trim());
  return cells.every(
    (x) =>
      /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(x) &&
      Number.isFinite(Number(x)) &&
      Math.abs(Number(x)) <= Number.MAX_SAFE_INTEGER,
  )
    ? cells.map(Number)
    : [];
}
export const fmt = (v: number) =>
  v.toLocaleString("en-GB", { maximumSignificantDigits: 7 });
export const pct = (n: number, total: number) =>
  total ? ((n / total) * 100).toFixed(1) + "%" : "—";
type Group = {
  title: string;
  items: { key: string; label: string; options?: string[] }[];
};
export const minimum = {
  categories: 3,
  numeric: 0,
  distribution: 2,
  periods: 2,
  selection: 3,
  findings: 2,
};
export const headings = [
  "Finding",
  "Result",
  "Unit or denominator",
  "Records and period",
  "Method",
  "Limitation or note",
];
export const groupHead = [
  "Group",
  "Count",
  "Mean",
  "Median",
  "Minimum",
  "Maximum",
  "Range",
  "Notes",
];
export function findingsData(r: RecordState, c: string) {
  const get = (id: Stage, k: string) => r.entries?.[key(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(key(c, id));
  const count = (id: Stage) =>
    Math.max(minimum[id], Math.min(60, parseInt(get(id, "count"), 10) || 0));
  const value = (id: Stage, i: number, j: number) => get(id, "r" + i + "-" + j);
  function groups(id: Stage) {
    const out: Group[] = [];
    function add(
      title: string,
      prefix: string,
      labels: string[],
      options: Record<number, string[]> = {},
    ) {
      out.push({
        title,
        items: labels.map((label, j) => ({
          key: prefix + j,
          label,
          options: options[j],
        })),
      });
    }
    function rows(
      title: string,
      labels: string[],
      options: Record<number, string[]> = {},
    ) {
      for (let i = 0; i < count(id); i++)
        add(title + " " + (i + 1), "r" + i + "-", labels, options);
    }
    if (id === "categories") {
      rows("Category", ["Category", "Count", "Notes"]);
      add("Unknown or missing", "missing", ["Count", "Notes"]);
      add("Interpret the shares", "q", categoryQuestions);
    }
    if (id === "numeric")
      situations.forEach((s, i) =>
        add(
          s,
          "m" + i + "-",
          ["Primary measure", "Why does this measure fit?"],
          { 0: measures },
        ),
      );
    if (id === "distribution") {
      add("Numeric field", "field", [
        "Field and unit",
        "Missing values excluded",
        "Included values in the full sample",
        "Possible unusual values",
        "What the centre shows",
        "What the spread shows",
        "What the summary does not show",
      ]);
      rows("Group", ["Group name", "Included values", "Notes"]);
    }
    if (id === "periods") {
      claims.forEach((s, i) =>
        add(
          s,
          "claim" + i + "-",
          [
            "First check",
            "What evidence would you need? Rewrite the claim cautiously.",
          ],
          { 0: checks },
        ),
      );
      rows("Period", [
        "Period name",
        "Recorded count",
        "Operating days",
        "Coverage and limits",
      ]);
    }
    if (id === "selection") {
      rows(
        "Candidate",
        [
          "Decision question",
          "Candidate measure",
          "Unit and denominator",
          "What it shows",
          "What it does not show",
          "Selected?",
        ],
        { 5: ["Yes", "No"] },
      );
      add("Explain the choice", "reason", [
        "Audience",
        "Decision-relevant point",
        "Important limit",
      ]);
    }
    if (id === "findings") {
      add("Source and scope", "s", [
        "Dataset name and version",
        "Preparation log version",
        "Analysis date",
        "Analysis question",
        "Missing values, unusual values and distribution",
        "Scope or simulation note",
      ]);
      rows("Finding", headings);
      add("Separate observation from interpretation", "end", [
        "What did you observe?",
        "What might explain it, and what remains unknown?",
      ]);
    }
    return out;
  }
  const selected = () =>
    Array.from({ length: count("selection") }, (_, i) =>
      value("selection", i, 5) === "Yes" ? value("selection", i, 1) : "",
    ).filter(Boolean);
  const explanation = () =>
    "I selected " +
    (selected().join(", ") || "[measure]") +
    " because it helps " +
    (get("selection", "reason0") || "[audience]") +
    " understand " +
    (get("selection", "reason1") || "[decision-relevant point]") +
    ". It does not establish " +
    (get("selection", "reason2") || "[important limit]") +
    ".";
  function table(id: Stage): string[][] {
    const n = count(id),
      ids = Array.from({ length: n }, (_, i) => i),
      row = (i: number, j: number) => value(id, i, j);
    const whole = (x: string) =>
      /^\d+$/.test(x.trim()) && Number.isSafeInteger(Number(x));
    if (id === "categories") {
      const amounts = ids.map((i) => row(i, 1)),
        unknown = get(id, "missing0");
      if (![...amounts, unknown].every(whole)) return [];
      const known = amounts.reduce((s, x) => s + Number(x), 0),
        total = known + Number(unknown);
      if (!total || !Number.isSafeInteger(total)) return [];
      return [
        ["Category", "Count", "All records", "Known only", "Notes"],
        ...ids.map((i) => [
          row(i, 0),
          row(i, 1),
          pct(+row(i, 1), total),
          pct(+row(i, 1), known),
          row(i, 2),
        ]),
        [
          "Unknown or missing",
          unknown,
          pct(+unknown, total),
          "—",
          get(id, "missing1"),
        ],
        ["Total", String(total), "100%", pct(known, known), known + " known"],
      ];
    }
    if (id === "distribution") {
      const values = [get(id, "field2"), ...ids.map((i) => row(i, 1))].map(
        parseValues,
      );
      if (!values.every((a) => a.length) || !whole(get(id, "field1")))
        return [];
      return [
        groupHead,
        ...values.map((a, j) => {
          const x = stats(a);
          return [
            j ? row(j - 1, 0) : "Full sample",
            String(x.count),
            ...[x.mean, x.median, x.min, x.max, x.range].map(fmt),
            j ? row(j - 1, 2) : get(id, "field0"),
          ];
        }),
      ];
    }
    if (id === "periods") {
      if (
        !ids.every(
          (i) => whole(row(i, 1)) && whole(row(i, 2)) && +row(i, 2) > 0,
        )
      )
        return [];
      return [
        ["Period", "Count", "Days", "Per day", "Limits"],
        ...ids.map((i) => [
          row(i, 0),
          row(i, 1),
          row(i, 2),
          fmt(+row(i, 1) / +row(i, 2)),
          row(i, 3),
        ]),
      ];
    }
    if (id === "findings")
      return [headings, ...ids.map((i) => headings.map((_, j) => row(i, j)))];
    return [];
  }

  const decision = r.entries?.[c + ":m3-6:log:decision1"];
  const simulation = decision !== "Proceed" && decision !== "Narrow";
  const source = () =>
    [
      "Source: " + get("findings", "s0"),
      "Preparation: " + get("findings", "s1"),
      "Analysis date: " + get("findings", "s2"),
    ].join(" · ");
  function validate(id: Stage) {
    for (const g of groups(id)) {
      const x = g.items.find(
        ({ key, options }) =>
          !get(id, key).trim() || (options && !options.includes(get(id, key))),
      );
      if (x) return g.title + " · Complete “" + x.label + "”.";
    }
    if (id === "categories") {
      if (!table(id).length)
        return "Use whole, non-negative counts with at least one record.";
      const labels = table(id)
        .slice(1)
        .map((a) => a[0].trim().toLowerCase());
      if (new Set(labels).size !== labels.length)
        return "Use distinct category labels and keep unknown records separate.";
    }
    if (id === "distribution" && !table(id).length)
      return "Enter a whole missing count and separate numeric values with commas. Do not leave empty values between commas.";
    if (id === "periods" && !table(id).length)
      return "Use whole counts and a positive number of operating days.";
    if (id === "selection" && !selected().length)
      return "Select at least one candidate measure.";
    if (id === "findings") {
      if (!r.passed.includes(c + ":m3-6:log"))
        return "Confirm your preparation log in 3.6.";
      const pending = stages.slice(0, -1).findIndex((x) => !passed(x));
      if (pending >= 0)
        return "Confirm your work in 4." + (pending + 1) + " first.";
    }
    return "";
  }
  function notes(ids: readonly Stage[]) {
    return [
      "Mettle 02 · Descriptive findings",
      simulation ? "Simulated exercise" : "Readiness · " + decision,
      ...ids.flatMap((id) => [
        names[stages.indexOf(id)] +
          " · " +
          (passed(id) ? "Confirmed" : "Draft"),
        ...groups(id).map((g) =>
          [
            g.title,
            ...g.items.map((x) => x.label + "\n" + (get(id, x.key) || "—")),
          ].join("\n\n"),
        ),
        table(id)
          .map((row) => row.join(" | "))
          .join("\n"),
        id === "selection" ? explanation() : id === "findings" ? source() : "",
      ]),
    ]
      .filter(Boolean)
      .join("\n\n");
  }
  return {
    get,
    groups,
    count,
    passed,
    table,
    notes,
    validate,
    explanation,
    source,
    simulation,
    decision,
  };
}
