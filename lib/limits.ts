import { reopenDecision } from "./decision";
import type { RecordState } from "./progress";
const prompts = {
  scope: [
    "Intended population",
    "Observed records",
    "Source",
    "Period",
    "Included records",
    "Excluded records",
    "Groups or locations not covered",
    "Important missing fields",
    "Selection or sampling method",
    "The result can reasonably describe",
    "The result should not be generalised to",
    "Reason",
    "What additional data would improve coverage?",
  ],
  language: [
    "“The campaign caused registrations to rise.”",
    "“The average proves customers are satisfied.”",
    "“This result will happen next month.”",
    "“The data is representative of everyone.”",
    "“The category with the highest count is the best category.”",
  ],
  fairness: [
    "Analysis and visualisation reviewed",
    "Intended audience",
    "People or groups represented",
    "People or groups not represented",
    "Personal or sensitive fields used",
    "Fields removed or aggregated",
    "Small cells or rare combinations",
    "Missingness by relevant group",
    "Potentially harmful label or proxy",
    "Could the title imply blame or causation?",
    "Could the result affect an important opportunity or service?",
    "Access or sharing restriction",
    "Required reviewer",
    "Final status",
  ],
};
export const stages = ["scope", "language", "fairness", "limits"] as const;
export type Stage = (typeof stages)[number];
export const names = [
  "Scope and coverage",
  "Language and precision",
  "Privacy and fairness",
  "Limitations and confidence",
];
export const statuses = [
  "Safe to share",
  "Aggregate or revise",
  "Restrict access",
  "Escalate or stop",
];
export const uncertaintyTypes = [
  "Missingness",
  "Definition change",
  "Limited coverage",
  "Small number",
  "Alternative explanation",
  "Measurement error",
  "Other",
];
export const labels = [
  "Observed",
  "Calculated",
  "Estimated",
  "Interpreted",
  "Recommended",
  "Unknown",
];
export const limitKey = (c: string, id: Stage) =>
  c + ":m7-" + (stages.indexOf(id) + 2) + ":" + id;
export function reopenLimits(
  r: RecordState,
  c: string,
  ids: Stage[] = ["scope", "fairness", "limits"],
) {
  const entries = { ...r.entries },
    keys = ids.map((id) => limitKey(c, id));
  for (const k of keys) entries[k + ":review"] = "";
  const next = {
    ...r,
    entries,
    passed: r.passed.filter((x) => !keys.includes(x)),
  };
  return ids.includes("limits") ? reopenDecision(next, c) : next;
}
export function editLimit(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const next = reopenLimits(
    r,
    c,
    id === "scope" ? ["scope", "fairness", "limits"] : [id, "limits"],
  );
  for (const [k, v] of Object.entries(patch))
    next.entries[limitKey(c, id) + ":" + k] = v;
  return next;
}
type Group = {
  title: string;
  items: { label: string; key: string; options?: string[] }[];
};
export function limitsData(r: RecordState, c: string) {
  const get = (id: Stage, k: string) =>
    r.entries?.[limitKey(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(limitKey(c, id));
  const count = Math.min(
    50,
    Math.max(1, parseInt(get("limits", "count"), 10) || 1),
  );
  const status = get("fairness", "f13");
  function groups(id: Stage) {
    const out: Group[] = [];
    function add(
      title: string,
      prefix: string,
      fields: string[],
      start = 0,
      options: Record<number, string[]> = {},
    ) {
      out.push({
        title,
        items: fields.map((label, i) => ({
          label,
          key: prefix + (i + start),
          options: options[i + start],
        })),
      });
    }
    if (id === "scope") {
      add("Population and source", "s", prompts.scope.slice(0, 4));
      add("Inclusions and gaps", "s", prompts.scope.slice(4, 9), 4);
      add("Boundaries of the conclusion", "s", prompts.scope.slice(9), 9);
    }
    if (id === "language") {
      prompts.language.forEach((x, i) =>
        add(x, "w" + i + "-", [
          "Revised statement",
          "Missing evidence or limitation",
        ]),
      );
      add("Precision in your project", "p", [
        "Measure and recorded precision",
        "How should the result be rounded or qualified?",
      ]);
    }
    if (id === "fairness") {
      add("Audience and representation", "f", prompts.fairness.slice(0, 4));
      add("Exposure and unequal effects", "f", prompts.fairness.slice(4, 9), 4);
      const yn = ["No", "Yes", "Uncertain"];
      add("Impact and access", "f", prompts.fairness.slice(9), 9, {
        9: yn,
        10: yn,
        13: statuses,
      });
    }
    if (id === "limits") {
      add("Label the evidence", "label", labels);
      for (let i = 1; i <= count; i++)
        add(
          "Limitation " + i,
          "l" + i + "-",
          [
            "Uncertainty source",
            "Specific limitation",
            "Effect on the result or decision",
            "Next action",
          ],
          0,
          { 0: uncertaintyTypes },
        );
      add("Plain-language note", "note", [
        "Records, period and measures covered",
        "What the evidence supports",
        "Limitations that matter and their effect",
        "What remains unestablished",
        "Appropriate next step or review",
      ]);
    }
    return out;
  }
  function validate(id: Stage) {
    for (const g of groups(id)) {
      const missing = g.items.find(
        (x) =>
          !get(id, x.key).trim() ||
          (x.options && !x.options.includes(get(id, x.key))),
      );
      if (missing) return g.title + " · Complete “" + missing.label + "”.";
    }
    if (id === "fairness") {
      if (get(id, "f10") !== "No" && status !== statuses[3])
        return "Stop and seek qualified, authorised review before a potentially high-impact use.";
      if (get(id, "f9") !== "No" && status === statuses[0])
        return "Review the title before marking this visual safe to share.";
    }
    if (id === "limits") {
      if (!r.passed.includes(c + ":m6-5:dashboard"))
        return "Confirm your dashboard in 6.5 first.";
      const i = stages.slice(0, 3).findIndex((s) => !passed(s));
      if (i >= 0) return "Review and confirm lesson 7." + (i + 2) + " first.";
    }
    return "";
  }
  const note = () =>
    Array.from({ length: 5 }, (_, i) => get("limits", "note" + i).trim())
      .filter(Boolean)
      .join(" ");
  const scope = () =>
    [9, 10, 11, 12]
      .map((i) => prompts.scope[i] + " · " + (get("scope", "s" + i) || "…"))
      .join("\n");
  const review = (ids: readonly Stage[]) =>
    [
      "Mettle 02 · Private review copy",
      "Sharing decision · " + (status || "Pending review"),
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
      ]),
      ids.includes("limits") ? note() : "",
    ]
      .filter(Boolean)
      .join("\n\n");
  return { get, passed, count, status, groups, validate, note, scope, review };
}
