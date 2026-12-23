import { reopenInspection } from "./inspection";
import type { RecordState } from "./progress";
export const topics = [
  "Synthetic service enquiries by month and category",
  "Fictional project tasks by status and completion time",
  "Public event registrations by month and activity type",
  "Synthetic inventory records by item category and stock status",
  "Fictional support requests by issue type and response time",
  "Public or synthetic content publishing records by format and month",
  "Synthetic training attendance by session type and period",
];
export const fields = {
  inventory: [
    "Which records do you use or encounter?",
    "Who uses the result and what do they decide?",
  ],
  topic: [
    "Provisional topic",
    "What decision or question might it support?",
    "Who might use the analysis?",
    "What records would be needed?",
    "What period or scope would be used?",
    "What measure might be useful?",
    "What could the data fail to show?",
    "Why is this topic safe for course practice?",
  ],
  setup: [
    "Current question or reporting need",
    "Current data source or safe substitute",
    "Current process",
    "Current output",
    "Current users of the output",
    "Current time or effort estimate",
    "Current limitations",
    "Current missing information",
    "Practice-data type",
    "Practice dataset description",
    "Fields included",
    "Fields deliberately excluded",
    "How the data was created or obtained",
    "Why the data is safe for this exercise",
    "Original file name",
    "Working-copy file name",
    "Versioning method",
    "Storage location",
    "Who can access the project files?",
    "What decision or question does the current process support?",
    "What does the current process do well?",
    "What does it fail to show?",
    "What part takes the most effort?",
    "What would a useful analysis help someone decide?",
    "What would make the analysis misleading or unsafe?",
  ],
};
export type Stage = keyof typeof fields;
export function editAnalysis(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const prefix = c + ":analysis:";
  const entries = { ...r.entries };
  for (const [key, value] of Object.entries(patch))
    entries[prefix + id + key] = value;
  if (id === "inventory") return { ...r, entries };
  if (id === "topic") entries[prefix + "setupsafe"] = "";
  const reset = [c + ":m0-4:setup", c + ":m1-5:brief"];
  entries[prefix + "briefsafe"] = "";
  if (id === "topic") reset.push(c + ":m1-2:audience");
  if (id === "topic") reset.push(c + ":m0-3:topic");
  const next = {
    ...r,
    entries,
    passed: r.passed.filter((x) => !reset.includes(x)),
  };
  return reopenInspection(next, c, ["source", "coverage", "report"]);
}
