import { reopenCap } from "./capstone";
import type { RecordState } from "./progress";
export const stages = [
  "choice",
  "evidence",
  "options",
  "proposal",
  "handover",
] as const;
export type Stage = (typeof stages)[number];
export const names = [
  "Decision framing",
  "Traceable findings",
  "Options and trade-offs",
  "Recommendation and review",
  "Brief and handover",
];
const labels: string[][] = [
  [
    "Decision to be made",
    "Decision owner",
    "Intended audience",
    "Decision deadline",
    "Time horizon",
    "People or groups affected",
    "What happens if no action is taken?",
    "Which options are reversible?",
    "Decision criteria",
    "Required review or approval",
  ],
  [
    "Finding",
    "Measure and definition",
    "Scope",
    "Evidence reference",
    "Limitation",
    "Decision relevance",
    "Next action",
  ],
  [
    "Option",
    "Expected benefit",
    "Evidence supporting it",
    "Evidence against or unresolved",
    "People or groups affected",
    "Resources required",
    "Privacy and fairness considerations",
    "Operational risks",
    "Reversibility",
    "Measures to monitor",
    "Review date",
    "Stop, adjust, or continue rule",
  ],
  [
    "Recommended action",
    "Evidence supporting it",
    "Important limitation",
    "What the analysis does not establish",
    "Scope and duration",
    "People or groups affected",
    "Safeguards",
    "Action owner",
    "Required approval or review",
    "Measures to monitor",
    "Review date",
    "Condition to continue",
    "Condition to adjust or stop",
    "Alternative if the evidence changes",
  ],
  [
    "Brief version and date",
    "Decision at a glance · why now?",
    "Key evidence and strength",
    "Main limitation and risk",
    "Recommendation and next action",
    "Analysis question",
    "Scope and coverage limits",
    "Source and safe-data note",
    "Measures and preparation references",
    "Privacy, fairness and uncertainty review",
    "Evidence trail and attachment list",
    "Unresolved issues and change log",
    "What decision do you think is being requested?",
    "What evidence appears to support it?",
    "What limitation did you notice?",
    "What would happen next?",
    "Which question remains unanswered?",
  ],
];
export function groups(id: Stage) {
  const fields = labels[stages.indexOf(id)];
  const group = (
    title: string,
    prefix = "",
    start = 0,
    end = fields.length,
  ) => ({
    title,
    items: fields
      .slice(start, end)
      .map((label, i) => ({ label, key: prefix + (i + start) })),
  });
  switch (id) {
    case "choice":
      return [
        group("Choice and authority", "", 0, 5),
        group("Impact and criteria", "", 5),
      ];
    case "evidence":
      return [1, 2, 3].map((n) => group("Finding F" + n, "F" + n + "-"));
    case "options":
      return ["A", "B"].map((n) => group("Option " + n, n + "-"));
    case "proposal":
      return [
        group("Action and evidence", "", 0, 6),
        group("Safeguards and ownership", "", 6, 11),
        group("Decision rules", "", 11),
      ];
    case "handover":
      return [
        group("First page", "", 0, 5),
        group("Evidence and handover", "", 5, 12),
        group("Briefing rehearsal", "", 12),
      ];
  }
}
export const decisionKey = (c: string, id: Stage) =>
  c + ":m8-" + (stages.indexOf(id) + 1) + ":" + id;
export function reopenDecision(
  r: RecordState,
  c: string,
  id: Stage = "choice",
) {
  const entries = { ...r.entries },
    keys = stages.slice(stages.indexOf(id)).map((s) => decisionKey(c, s));
  for (const key of keys) entries[key + ":review"] = "";
  return reopenCap(
    { ...r, entries, passed: r.passed.filter((k) => !keys.includes(k)) },
    c,
  );
}
export function editDecision(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const next = reopenDecision(r, c, id);
  for (const [k, v] of Object.entries(patch))
    next.entries[decisionKey(c, id) + ":" + k] = v;
  return next;
}
export function decisionData(r: RecordState, c: string) {
  const get = (id: Stage, k: string) =>
    r.entries?.[decisionKey(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(decisionKey(c, id));
  const section = (id: Stage) =>
    groups(id).map((g) =>
      [
        g.title,
        ...g.items.map((x) => x.label + " · " + (get(id, x.key) || "—")),
      ].join("\n"),
    );
  function issue(id: Stage) {
    const earlier = stages.slice(0, stages.indexOf(id)).find((s) => !passed(s));
    if (earlier) return "Confirm " + names[stages.indexOf(earlier)] + " first.";
    for (const group of groups(id)) {
      const missing = group.items.find((x) => !get(id, x.key).trim());
      if (missing) return group.title + " · Complete “" + missing.label + "”.";
    }
    const ids =
      id === "evidence"
        ? ["F1", "F2", "F3"]
        : id === "options"
          ? ["A", "B"]
          : [];
    if (
      new Set(
        ids.map((n) =>
          get(id, n + "-0")
            .trim()
            .toLowerCase(),
        ),
      ).size !== ids.length
    )
      return id === "options"
        ? "Describe two distinct options."
        : "Write three distinct findings.";
    if (get(id, "review") !== "yes")
      return "Review your work and tick the confirmation.";
    return "";
  }
  return { get, passed, section, issue };
}
