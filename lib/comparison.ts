import { reopenLimits } from "./limits";
import { chartKey } from "./charts";
import type { RecordState } from "./progress";
export const prompts = {
  definition: [
    "Comparison title",
    "Group or period A",
    "Group or period B",
    "Unit of analysis",
    "Measure",
    "Numerator",
    "Denominator",
    "Time period for A",
    "Time period for B",
    "Inclusion rules",
    "Exclusion rules",
    "Missing-value treatment",
    "Known differences between groups",
    "Why the comparison is useful",
    "What the comparison cannot establish",
  ],
  differences: [
    "A count rises from 80 to 100.",
    "A rate changes from 5% to 8%.",
    "A median duration falls from 30 minutes to 24 minutes.",
    "A total falls from 1,200 units to 900 units.",
  ],
  rates: [
    "Which group has the largest count?",
    "Which group has the largest rate?",
    "What denominator did you use?",
    "How might small group size affect interpretation?",
    "What additional information would make the comparison more useful?",
  ],
  campaign: [
    "Was the month longer or more active?",
    "Were more events available?",
    "Did the registration process change?",
    "Was the comparison period comparable?",
    "Were registrations recorded consistently?",
    "Did another event or external factor occur?",
    "Is there a suitable comparison group or period?",
  ],
  claims: [
    "“The after-period had a lower median time than the before-period.”",
    "“The process change caused the lower median time.”",
    "“The difference may reflect a change in case mix.”",
    "“The result will continue next year.”",
    "“The observed difference should be investigated using a comparable future period.”",
  ],
};
export const steps = [
  "definition",
  "differences",
  "rates",
  "campaign",
  "claims",
  "comparison",
] as const;
export type Step = (typeof steps)[number];
export const titles = [
  "Comparison definition",
  "Direct and relative changes",
  "Group sizes and rates",
  "Campaign review",
  "Association and causation",
  "Comparison finding",
];
export const code = (c: string, id: Step) =>
  c + ":m5-" + (steps.indexOf(id) + 1) + ":" + id;
export function reopenComparison(
  r: RecordState,
  c: string,
  ids: Step[] = ["definition", "comparison"],
) {
  const keys = ids.map((id) => code(c, id));
  if (ids.includes("comparison")) keys.push(chartKey(c, "dashboard"));
  const entries = { ...r.entries };
  for (const k of keys) entries[k + ":review"] = "";
  const next = {
    ...r,
    entries,
    passed: r.passed.filter((x) => !keys.includes(x)),
  };
  return ids.includes("comparison") ? reopenLimits(next, c) : next;
}
export function editComparison(
  r: RecordState,
  c: string,
  id: Step,
  patch: Record<string, string>,
) {
  const next = reopenComparison(r, c, [id, "comparison"]);
  for (const [k, v] of Object.entries(patch))
    next.entries[code(c, id) + ":" + k] = v;
  return next;
}
export const number = (v: string) => {
  const raw = v.trim().replace(/^−/, "-").replace(/%$/, "");
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw)) return NaN;
  return Math.abs(+raw) <= Number.MAX_SAFE_INTEGER ? +raw : NaN;
};
export const fmt = (x: number) =>
  x.toLocaleString("en-GB", { maximumSignificantDigits: 6 });
export function changes(a: number, b: number) {
  const delta = Number((b - a).toPrecision(14));
  const relative = a > 0 ? (delta / a) * 100 : NaN;
  return { delta, relative: Number.isFinite(relative) ? relative : null };
}
export const cases = [
  [80, 100],
  [5, 8],
  [30, 24],
  [1200, 900],
];
export const claimNotes = [
  "The observed medians were 10 and 7 days.",
  "Timing alone cannot isolate the effect of the change.",
  "A shift in case mix could explain the difference and needs checking.",
  "These records cannot establish future performance.",
  "A comparable follow-up is a proportionate next step, not a claim about the cause.",
];
export const checks = [
  "Compare active days and operating hours.",
  "Compare event counts and available places.",
  "Check for changes in the sign-up form or channels.",
  "Match season, holidays and audience.",
  "Check for missing or duplicated registrations.",
  "Look for overlapping publicity or special events.",
  "Look for a similar period or group without the campaign.",
];
const choices = ["Supported", "Possible · more evidence needed", "Unsupported"];
export const verdict = [
  "The campaign caused the increase.",
  "Registrations rose during the campaign. Its contribution remains uncertain.",
  "The campaign had no effect.",
];
type Group = {
  title: string;
  items: { key: string; label: string; options?: string[] }[];
};
export function comparisonData(r: RecordState, c: string) {
  const get = (id: Step, k: string) => r.entries?.[code(c, id) + ":" + k] ?? "";
  const passed = (id: Step) => r.passed.includes(code(c, id));
  function groups(id: Step) {
    const list: Group[] = [];
    function add(
      title: string,
      prefix: string,
      labels: string[],
      options: Record<number, string[]> = {},
    ) {
      list.push({
        title,
        items: labels.map((label, i) => ({
          label,
          key: prefix + i,
          options: options[i],
        })),
      });
    }
    if (id === "definition") {
      add("Two sides", "d", prompts.definition.slice(0, 5));
      add("Basis and scope", "s", prompts.definition.slice(5, 10));
      add("Limits", "l", prompts.definition.slice(10));
    }
    if (id === "differences")
      prompts.differences.forEach((x, i) =>
        add(
          x,
          "a" + i + "-",
          [
            "Direct change (B − A)",
            "Relative change (%)",
            "Do percentage points apply?",
            "Describe the change in one sentence",
          ],
          { 2: ["Yes", "No"] },
        ),
      );
    if (id === "rates") {
      add("Shared definition", "e", [
        "Event being counted",
        "Opportunity or base",
      ]);
      for (const letter of get(id, "third") === "yes" ? "ABC" : "AB")
        add("Group " + letter, letter, ["Base size", "Event count"]);
      add("Interpret the comparison", "q", prompts.rates);
    }
    if (id === "campaign")
      add(
        "Respond to the organiser",
        "campaign",
        [
          "Which conclusion fits the evidence?",
          "Which checks would you prioritise and why?",
        ],
        { 0: verdict },
      );
    if (id === "claims") {
      prompts.claims.forEach((x, i) =>
        add(x, "c" + i, ["Classification"], { 0: choices }),
      );
      add("Reflection", "why", [
        "Why can this finding be useful without proving a cause?",
      ]);
    }
    if (id === "comparison") {
      add(
        "Observed result",
        "v",
        [
          "Value for A",
          "Value for B",
          "Measure format",
          "Unit for the two values",
          "Records and period",
          "Denominator or inclusion rule",
        ],
        { 2: ["Quantity", "Percentage"] },
      );
      add("Comparability review", "r", [
        "Group sizes and exposure",
        "Timing and period length",
        "Case mix",
        "Consistency of definitions",
        "Important missingness",
      ]);
      add("Interpretation and next step", "n", [
        "What the comparison shows",
        "What it does not establish",
        "Alternative explanations",
        "Recommended next step",
      ]);
    }
    return list;
  }
  function rates() {
    return Array.from(
      get("rates", "third") === "yes" ? "ABC" : "AB",
      (name) => {
        const [base, events] = [0, 1]
          .map((i) => get("rates", name + i).trim())
          .map((v) => (/^\d+$/.test(v) && Number.isSafeInteger(+v) ? +v : NaN));
        return {
          name,
          base,
          events,
          rate: base > 0 && events <= base ? (events / base) * 100 : null,
        };
      },
    );
  }
  function feedback(id: Step, i: number) {
    if (id === "differences" && i < 4) {
      const { delta, relative } = changes(cases[i][0], cases[i][1]),
        v = (j: number) => get(id, "a" + i + "-" + j);
      if (v(0).includes("%") || number(v(0)) !== delta)
        return "Subtract A from B. Keep the sign and enter the direct change without a percent sign.";
      if (number(v(1)) !== relative)
        return "Divide the signed difference by A, then multiply by 100.";
      if (v(2) !== (i === 1 ? "Yes" : "No"))
        return "Percentage points apply to the direct difference between two percentages.";
    }
    if (
      id === "claims" &&
      i < 5 &&
      get(id, "c" + i + "0") !== choices[[0, 2, 1, 2, 0][i]]
    )
      return claimNotes[i];
    return "";
  }
  const final = (k: string) => get("comparison", k),
    def = (k: string) => get("definition", k);
  function result() {
    const a = number(final("v0")),
      b = number(final("v1")),
      percent = final("v2") === "Percentage";
    if (
      !final("v2") ||
      ![a, b].every(Number.isFinite) ||
      (!percent && (final("v0") + final("v1")).includes("%"))
    )
      return "";
    const { delta, relative } = changes(a, b),
      unit = percent ? "%" : " " + final("v3");
    return [
      def("d0"),
      def("d4") + " · " + final("v4"),
      def("d1") + " · " + fmt(a) + unit,
      def("d2") + " · " + fmt(b) + unit,
      "Direct change (B − A) · " +
        fmt(delta) +
        (percent ? " percentage points" : unit),
      "Relative to A · " +
        (relative === null
          ? "Not reported for a zero or negative baseline"
          : fmt(relative) + "%"),
      "Comparison basis · " + final("v5"),
      "Observed interpretation · " + final("n0"),
      "Does not establish · " + final("n1"),
      "Other explanations · " + final("n2"),
      "Next step · " + final("n3"),
    ].join("\n");
  }

  function validate(id: Step) {
    for (const [i, g] of groups(id).entries()) {
      const missing = g.items.find(
        (x) =>
          !get(id, x.key).trim() ||
          (x.options && !x.options.includes(get(id, x.key))),
      );
      if (missing) return g.title + " · Complete “" + missing.label + "”.";
      const issue = feedback(id, i);
      if (issue) return g.title + " · " + issue;
    }
    if (
      id === "definition" &&
      def("d1").trim().toLowerCase() === def("d2").trim().toLowerCase() &&
      def("s2").trim() === def("s3").trim()
    )
      return "Distinguish the two groups or periods.";
    if (id === "rates" && rates().some((x) => x.rate === null))
      return "For these proportions, use whole counts, a positive base and at most one event per record.";
    if (id === "campaign") {
      if (!checks.some((_, i) => get(id, "check" + i) === "yes"))
        return "Choose at least one check to investigate.";
      if (get(id, "campaign0") !== verdict[1])
        return "The timing alone cannot confirm or rule out a campaign effect.";
    }
    if (id === "comparison") {
      if (!r.passed.includes(c + ":m4-6:findings"))
        return "Confirm the findings table in 4.6 first.";
      const pending = steps.slice(0, 5).findIndex((x) => !passed(x));
      if (pending >= 0)
        return "Confirm your work in 5." + (pending + 1) + " first.";
      if (!result())
        return "Enter two numbers in the same unit. Select Percentage for values expressed as percentages.";
    }
    return "";
  }
  function notes(ids: readonly Step[]) {
    return [
      "Mettle 02 · Comparison analysis",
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
        id === "rates"
          ? rates()
              .map(
                (x) =>
                  x.name +
                  " · " +
                  (x.rate === null
                    ? "Incomplete"
                    : x.events + " / " + x.base + " = " + fmt(x.rate) + "%"),
              )
              .join("\n")
          : id === "campaign"
            ? prompts.campaign
                .filter((_, i) => get(id, "check" + i) === "yes")
                .join("\n")
            : id === "comparison"
              ? result()
              : "",
      ]),
    ]
      .filter(Boolean)
      .join("\n\n");
  }
  return { get, passed, groups, validate, feedback, rates, result, notes };
}
