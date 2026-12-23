import { reopenLimits } from "./limits";
import type { RecordState } from "./progress";
const prompts = {
  match: [
    "What proportion of records fell into each status category?",
    "How did the number of cases change across six months?",
    "How spread out are completion times?",
    "Do two numeric measures appear related in the practice records?",
    "What are the exact results for eight categories, including denominators?",
  ],
  axes: [
    "Chart title",
    "Measure and unit",
    "Horizontal-axis meaning",
    "Vertical-axis meaning",
    "Does the relevant axis start at zero?",
    "If not, why?",
    "Are intervals consistent?",
    "Are dates ordered correctly?",
    "Are comparison charts using a common scale?",
    "Could the scale exaggerate or hide a difference?",
    "What revision is needed?",
  ],
  quality: [
    "The chart answers a defined question",
    "The title states the measure and scope",
    "Units and denominators are clear",
    "Scale does not exaggerate the result",
    "Categories are readable",
    "Decoration does not compete with evidence",
    "Precision matches the data",
    "Colour is not the only signal",
    "Missing values are visible or explained",
    "A source and limitation note is available",
    "The visual has an accessible text description",
  ],
};
export const guide = [
  [
    "How do categories compare?",
    "Bar chart or table",
    "Long labels, too many categories",
  ],
  [
    "How does a measure change over time?",
    "Line chart or time table",
    "Unequal periods, missing dates",
  ],
  [
    "How are numeric values distributed?",
    "Histogram, dot plot, or summary table",
    "Bin choices, outliers",
  ],
  [
    "How do two numeric fields relate?",
    "Scatter plot",
    "Association mistaken for causation",
  ],
  [
    "What exact values must be checked?",
    "Table",
    "Too much detail for the main message",
  ],
];
export const steps = [
  "match",
  "axes",
  "caption",
  "quality",
  "dashboard",
] as const;
export type Step = (typeof steps)[number];
export const names = [
  "Chart choices",
  "Axes and scales",
  "Repaired description",
  "Quality review",
  "Evidence dashboard",
];
export const chartKey = (c: string, id: Step) =>
  c + ":m6-" + (steps.indexOf(id) + 1) + ":" + id;
export function editChart(
  r: RecordState,
  c: string,
  id: Step,
  patch: Record<string, string>,
) {
  const prefix = chartKey(c, id),
    last = chartKey(c, "dashboard");
  const entries = {
    ...r.entries,
    [prefix + ":review"]: "",
    [last + ":review"]: "",
  };
  for (const [k, v] of Object.entries(patch)) entries[prefix + ":" + k] = v;
  return reopenLimits(
    {
      ...r,
      entries,
      passed: r.passed.filter((x) => x !== prefix && x !== last),
    },
    c,
  );
}
export type Point = { label: string; value: number | null; raw: string };
export function parsePoints(text: string): Point[] {
  const lines = text.trim().split(/\r?\n/);
  const rows: Point[] = [];
  for (const line of lines) {
    const cells = line.split("|").map((v) => v.trim());
    const [label, raw] = cells;
    if (
      cells.length !== 2 ||
      !label ||
      !raw ||
      rows.some((r) => r.label.toLowerCase() === label.toLowerCase())
    )
      return [];
    const value = /^NA$/i.test(raw) ? null : Number(raw);
    if (
      value !== null &&
      (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw) ||
        !Number.isFinite(value) ||
        Math.abs(value) > Number.MAX_SAFE_INTEGER)
    )
      return [];
    rows.push({ label, value, raw });
  }
  return rows;
}
export const formats = ["Bar chart", "Dot plot", "Line chart", "Table"];
const choices = [...formats, "Histogram", "Scatter plot"];
export const hints = [
  "Compare the shares across discrete categories.",
  "Use the order of the months and check for gaps.",
  "Show where observations cluster and how far they spread.",
  "Plot the two numeric variables as paired coordinates.",
  "Keep exact numbers and denominators together for lookup.",
];
const accepted = [[0, 1, 3], [0, 2, 3], [1, 4], [5], [3]];
type Group = {
  title: string;
  items: { key: string; label: string; options?: string[] }[];
};
export function charts(r: RecordState, c: string) {
  const get = (id: Step, k: string) =>
    r.entries?.[chartKey(c, id) + ":" + k] ?? "";
  const passed = (id: Step) => r.passed.includes(chartKey(c, id));
  const board = (k: string) => get("dashboard", k);
  const panelCount = board("third") === "yes" ? 3 : 2;
  const panels = Array.from({ length: panelCount }, (_, i) => {
    const field = (j: number) => board("p" + i + "-" + j);
    return {
      title: field(0),
      question: field(1),
      unit: field(2),
      type: field(3),
      points: parsePoints(field(4)),
      why: field(5),
      alt: field(6),
    };
  });
  const match = (i: number) =>
    accepted[i].includes(choices.indexOf(get("match", "m" + i + "-0")));
  const revisions = prompts.quality.filter(
    (_, i) => get("quality", "q" + i + "-0") === "Needs revision",
  );
  function groups(id: Step) {
    const out: Group[] = [];
    function add(
      title: string,
      prefix: string,
      labels: string[],
      options: Record<number, string[]> = {},
    ) {
      out.push({
        title,
        items: labels.map((label, i) => ({
          key: prefix + i,
          label,
          options: options[i],
        })),
      });
    }
    if (id === "match")
      prompts.match.forEach((q, i) =>
        add(q, "m" + i + "-", ["Visual form", "One risk or limitation"], {
          0: choices,
        }),
      );
    if (id === "axes") {
      const yes = ["Yes", "No", "Not applicable"];
      add("Chart and axes", "a", prompts.axes.slice(0, 4));
      add("Scale and intervals", "b", prompts.axes.slice(4), {
        0: yes,
        2: yes,
        3: yes,
        4: yes,
      });
      if (get(id, "b0") !== "No") out[1].items.splice(1, 1);
    }
    if (id === "caption")
      add("Replace “Results by group”", "c", [
        "Measure",
        "Unit",
        "Groups",
        "Period",
        "Denominator or reason it does not apply",
        "Source",
        "One limitation",
      ]);
    if (id === "quality")
      prompts.quality.forEach((q, i) =>
        add(q, "q" + i + "-", ["Assessment", "Evidence or revision needed"], {
          0: ["Pass", "Needs revision"],
        }),
      );
    if (id === "dashboard") {
      add("Decision and audience", "d", [
        "Decision question",
        "Audience",
        "Scope and period",
        "Main finding",
      ]);
      panels.forEach((_, i) =>
        add(
          "Panel " + (i + 1),
          "p" + i + "-",
          [
            "Specific title",
            "Question answered",
            "Measure and unit",
            "Visual form",
            "Labels and values",
            "Why this form fits",
            "Accessible text description",
          ],
          { 3: formats },
        ),
      );
      add("Evidence and limits", "e", [
        "Definitions and denominators",
        "Source and version",
        "Limitations and what the visuals cannot establish",
        "Missing, excluded or unusual values",
        "Accessible text summary",
        "Recommended next step",
        "Final scale, precision and accessibility checks, including revisions made",
      ]);
    }
    return out;
  }
  function validate(id: Step) {
    for (const [i, g] of groups(id).entries()) {
      const missing = g.items.find(
        (x) =>
          !get(id, x.key).trim() ||
          (x.options && !x.options.includes(get(id, x.key))),
      );
      if (missing) return g.title + " · Complete “" + missing.label + "”.";
      if (id === "match" && !match(i)) return hints[i];
    }
    if (id === "dashboard") {
      if (!r.passed.includes(c + ":m5-6:comparison"))
        return "Confirm your comparison in 5.6 first.";
      const pending = steps.slice(0, -1).findIndex((x) => !passed(x));
      if (pending >= 0) return "Confirm lesson 6." + (pending + 1) + " first.";
      for (const [i, p] of panels.entries()) {
        const prefix = "Panel " + (i + 1) + " · ";
        if (p.points.filter((x) => x.value !== null).length < 2)
          return (
            prefix +
            "Provide at least two numeric rows with distinct labels. Use Label | value and NA for a missing observation."
          );
        if (
          p.type !== "Table" &&
          p.points.some((x) => x.value !== null && x.value < 0)
        )
          return (
            prefix + "Use a table to display signed values in this editor."
          );
      }
    }
    return "";
  }
  const cap = (n: number) => get("caption", "c" + n) || "…";
  const caption = () =>
    cap(0) +
    " (" +
    cap(1) +
    ") by " +
    cap(2) +
    ", " +
    cap(3) +
    ". Denominator · " +
    cap(4) +
    ". Source · " +
    cap(5) +
    ". Limitation · " +
    cap(6);
  const notes = (ids: readonly Step[]) =>
    [
      "Mettle 02 · Visualisation review",
      ...ids.flatMap((id) => [
        names[steps.indexOf(id)] + " · " + (passed(id) ? "Confirmed" : "Draft"),
        ...groups(id).map((g) =>
          [
            g.title,
            ...g.items.map((x) => x.label + "\n" + (get(id, x.key) || "—")),
          ].join("\n\n"),
        ),
        id === "caption" ? caption() : "",
      ]),
    ]
      .filter(Boolean)
      .join("\n\n");
  return {
    get,
    passed,
    panels,
    match,
    revisions,
    groups,
    validate,
    caption,
    notes,
    board,
  };
}
