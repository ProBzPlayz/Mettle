import { reopenInspection } from "./inspection";
import type { RecordState } from "./progress";
export const prompts = {
  audience: [
    "Analysis topic",
    "Decision owner or responsible role",
    "Who will read the final brief?",
    "Who else may be affected by the decision?",
    "What can the decision owner actually decide?",
    "What can the decision owner not decide from this analysis?",
    "What is the most useful measure for the audience?",
    "What definition must be shown clearly?",
    "What limitation could change the decision?",
    "What question is the audience likely to ask?",
    "What supporting evidence should be available for review?",
  ],
  rewrite: [
    "How is the service doing?",
    "Why are tasks late?",
    "Which product is best?",
    "Did our change improve performance?",
  ],
  measures: [
    "Completion rate · Plain-language definition",
    "Completion rate · Numerator",
    "Completion rate · Denominator",
    "Completion rate · Unit",
    "Completion rate · Period",
    "Completion rate · Missing-value rule",
    "Average active time · Plain-language definition",
    "Average active time · Numerator",
    "Average active time · Denominator",
    "Average active time · Unit",
    "Average active time · Period",
    "Average active time · Missing-value rule",
    "Median response time · Plain-language definition",
    "Median response time · Numerator",
    "Median response time · Denominator",
    "Median response time · Unit",
    "Median response time · Period",
    "Median response time · Missing-value rule",
    "Escalation rate · Plain-language definition",
    "Escalation rate · Numerator",
    "Escalation rate · Denominator",
    "Escalation rate · Unit",
    "Escalation rate · Period",
    "Escalation rate · Missing-value rule",
    "Which measure is most useful for your provisional question?",
    "What could make the measure misleading?",
    "What definition must appear in the final brief?",
  ],
  brief: [
    "Project title",
    "Decision owner",
    "Intended audience",
    "Concern or context",
    "Decision or next step",
    "Analysis question",
    "Population or records",
    "Period",
    "Unit of analysis",
    "Measures and definitions",
    "Comparison groups or periods",
    "Data source or safe practice-data plan",
    "Known exclusions",
    "Privacy and responsible-use boundary",
    "Expected output",
    "Limitations to check",
    "Conditions that would require revision",
    "Review owner and date",
    "What will this analysis NOT claim?",
  ],
};
export type Task = keyof typeof prompts;
export const stages = {
  audience: "m1-2",
  rewrite: "m1-3",
  measures: "m1-4",
  brief: "m1-5",
};
export function editFrame(
  r: RecordState,
  c: string,
  id: Task,
  patch: Record<string, string>,
) {
  const prefix = c + ":analysis:";
  const entries = { ...r.entries };
  for (const [key, value] of Object.entries(patch))
    entries[prefix + id + key] = value;
  const reset = [c + ":" + stages[id] + ":" + id];
  if (id === "audience" || id === "measures") {
    reset.push(c + ":m1-5:brief");
    entries[prefix + "briefsafe"] = "";
  }
  const next = {
    ...r,
    entries,
    passed: r.passed.filter((x) => !reset.includes(x)),
  };
  return id === "rewrite"
    ? next
    : reopenInspection(next, c, ["source", "coverage", "report"]);
}
