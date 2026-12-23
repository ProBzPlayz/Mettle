import type { RecordState } from "./progress";
export const stages = [
  "charter",
  "assembly",
  "audit",
  "signoff",
  "defence",
  "package",
] as const;
export type Stage = (typeof stages)[number];
export const catalogReview = {
  requirements: [
    "Project summary.",
    "Decision owner and intended audience.",
    "Analysis question and scope.",
    "Data-source and safe-data note.",
    "Data dictionary.",
    "Data-quality report.",
    "Preparation log.",
    "Measures and calculation definitions.",
    "Findings table.",
    "Visualisation set.",
    "Chart rationale and accessibility note.",
    "Limitations and uncertainty note.",
    "Privacy, fairness, and responsible-use review.",
    "Decision-ready analysis brief.",
    "Recommendation and next-action record.",
    "Short learner reflection.",
  ],
  rubric: [
    "15% · Decision and question framing — The decision, audience, scope, and question are specific and answerable.",
    "15% · Data understanding and quality — Source, structure, coverage, missingness, and quality limits are documented.",
    "15% · Transparent preparation — Changes are appropriate, reproducible, validated, and recorded.",
    "20% · Analysis and calculations — Measures fit the question and calculations are correct and interpretable.",
    "15% · Visual communication — Visuals are readable, honest, accessible, and relevant.",
    "10% · Uncertainty and responsible use — Limitations, privacy, fairness, and unsupported claims are addressed.",
    "10% · Recommendation and communication — The decision follows the evidence and identifies a proportionate next action.",
  ],
};
const fields = [
  [
    "Project title",
    "Decision to be informed",
    "Decision owner",
    "Intended audience",
    "Primary analysis question",
    "Population or records of interest",
    "Period",
    "Main measure or outcome",
    "Groups, categories, or periods to compare",
    "Data safety status",
    "What the project will answer",
    "What the project will not answer",
    "People or groups potentially affected",
    "Success condition",
    "Required review or approval",
  ],
  [
    "Status",
    "Owner",
    "File or section location",
    "Evidence reference",
    "Open question or none",
    "Last updated",
  ],
  [
    "Primary question reviewed",
    "Main measure definition reviewed",
    "Numerator and denominator checked",
    "Filters checked",
    "Group definitions checked",
    "Period definitions checked",
    "Missing-value handling checked",
    "Units checked",
    "Rounding checked",
    "Independent recalculation completed",
    "Findings match source tables",
    "Visual values match calculations",
    "Any discrepancy found",
    "Resolution and date",
    "Reviewer or self-check initials",
  ],
  [
    "Data safety checked",
    "Unnecessary personal information removed",
    "Small-cell or re-identification risk checked",
    "Audience and access checked",
    "Representation and missingness checked",
    "Potential unequal effects considered",
    "Sensitive proxies avoided",
    "Accessibility checked",
    "Causal language checked",
    "High-impact use ruled out or escalated",
    "Open concern",
    "Action taken",
    "Reviewer or owner",
    "Date",
  ],
  [
    "What is the one decision this analysis supports?",
    "Which finding matters most to that decision?",
    "What is the most important limitation?",
    "What alternative explanation remains?",
    "Who could be affected by the proposed action?",
    "What would make you change the recommendation?",
    "How will the action be monitored?",
    "What should happen if the measure gets worse or the data becomes incomplete?",
    "Unanswered questions and follow-up",
    "Presentation date",
    "Decision owner",
    "Chosen option or decision deferred",
    "Reason and evidence still needed",
    "Conditions or safeguards",
    "Action owner",
    "Review date",
    "Measures to monitor",
    "Unresolved concerns",
    "Dissent or alternative view",
    "Approved material location and change reporting",
  ],
  [
    "Project title",
    "Author",
    "Submission date",
    "Data safety status",
    "Primary question",
    "Decision owner",
    "Main output file",
    "Supporting files",
    "How to review the evidence trail",
    "Known limitations",
    "Revision history",
  ],
  [
    "What decision did you analyse?",
    "Which step most improved the quality of the result?",
    "What did you initially assume that the data did not establish?",
    "Which limitation mattered most?",
    "How did you protect privacy and consider fairness?",
    "Which calculation or visualisation required revision?",
    "What would you collect or define differently next time?",
    "What would make you stop or narrow the analysis?",
    "What skill from the course will you use in future work?",
  ],
];
export const safety = [
  "Synthetic",
  "Permitted public",
  "Redacted and approved",
];
export const status = ["Not started", "Drafted", "Checked", "Final"];
export const risks = [
  "Fabricated calculations",
  "Concealed changes",
  "Private or unauthorised data",
  "Deceptive visuals",
  "Discriminatory analysis",
  "Unsupported high-impact recommendations",
];
export const key = (c: string, id: Stage) =>
  c + ":m9-" + (stages.indexOf(id) + 1) + ":" + id;
export function reopenCap(r: RecordState, c: string, id: Stage = "charter") {
  const entries = { ...r.entries },
    keys = stages.slice(stages.indexOf(id)).map((s) => key(c, s));
  for (const k of keys) entries[k + ":review"] = "";
  for (let i = 0; i < risks.length; i++)
    entries[key(c, "package") + ":risk" + i] = "";
  return { ...r, entries, passed: r.passed.filter((k) => !keys.includes(k)) };
}
export function editCap(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const next = reopenCap(r, c, id);
  const prefix = key(c, id) + ":";
  if (
    id === "package" &&
    Object.keys(patch).every((k) => k === "review" || k.startsWith("risk"))
  )
    for (let i = 0; i < risks.length; i++)
      next.entries[prefix + "risk" + i] =
        r.entries?.[prefix + "risk" + i] ?? "";
  for (const [k, v] of Object.entries(patch)) next.entries[prefix + k] = v;
  return next;
}
export function groups(id: Stage) {
  const n = stages.indexOf(id);
  function group(
    title: string,
    start = 0,
    end = fields[n].length,
    prefix = "",
    labels = fields[n],
  ) {
    return {
      title,
      items: labels
        .slice(start, end)
        .map((label, i) => ({ label, key: prefix + (start + i) })),
    };
  }
  switch (id) {
    case "charter":
      return [
        group("Decision and question", 0, 5),
        group("Scope and safe data", 5, 10),
        group("Boundaries and success", 10),
      ];
    case "assembly":
      return catalogReview.requirements.map((title, i) =>
        group(i + 1 + " · " + title, 0, 6, i + "-"),
      );
    case "audit":
      return [
        group("Definitions and filters", 0, 6),
        group("Reproduction and consistency", 6, 12),
        group("Discrepancy log", 12),
      ];
    case "signoff":
      return [
        group("Privacy and representation", 0, 7),
        group("Communication and escalation", 7),
      ];
    case "defence":
      return [group("Challenge questions", 0, 9), group("Decision record", 9)];
    case "package":
      return [
        group("README"),
        group("Learner reflection", 0, 9, "r", fields[6]),
        ...catalogReview.rubric.map((s, i) =>
          group(s, 0, 2, "area" + i + "-", ["One strength", "One improvement"]),
        ),
      ];
  }
}
export function capData(r: RecordState, c: string) {
  const get = (id: Stage, k: string) => r.entries?.[key(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(key(c, id));
  const section = (id: Stage) =>
    groups(id).map((g) =>
      [
        g.title,
        ...g.items.map((x) => x.label + " · " + (get(id, x.key) || "—")),
      ].join("\n"),
    );
  function issue(id: Stage) {
    if (!r.passed.includes(c + ":m8-5:handover"))
      return "Confirm your decision brief in 8.5.";
    const earlier = stages.slice(0, stages.indexOf(id)).find((s) => !passed(s));
    if (earlier)
      return "Confirm lesson 9." + (stages.indexOf(earlier) + 1) + " first.";
    if (id === "package" && !r.passed.includes(c + ":m9-6:gate"))
      return "Pass the readiness quiz with at least 8 of 10.";
    for (const [i, g] of groups(id).entries()) {
      const empty = g.items.find((x) => !get(id, x.key).trim());
      if (empty) return g.title + " · Complete “" + empty.label + "”.";
      if (
        id === "assembly" &&
        !status.slice(i >= 14 ? 1 : 2).includes(get(id, i + "-0"))
      )
        return "Check the evidence for " + g.title;
    }
    if (id === "charter" && !safety.includes(get(id, "9")))
      return "Choose a safe source.";
    if (id === "package") {
      if (get(id, "3") !== get("charter", "9"))
        return "Match the README data status to your framing sheet.";
      if (risks.some((_, i) => get(id, "risk" + i) !== "Clear"))
        return "Resolve every critical issue before confirming the package.";
    }
    return get(id, "review") === "yes"
      ? ""
      : "Review the work and tick the confirmation.";
  }
  return { get, passed, section, issue };
}
