import "server-only";
// Replace at the server boundary when a verified account provider is configured.
// Public previews do not confer enrolment or access to protected content.
export type Learner = { mode: "preview" } | { mode: "verified"; id: string };
export type Enrolment = {
  learnerId: string;
  courseId: string;
  version: number;
  state: "active" | "withdrawn" | "completed";
};
export type Submission = {
  enrolment: Enrolment;
  lessonId?: string;
  sections: Record<string, string>;
  status: "draft" | "submitted" | "reviewed";
};
export async function learner(): Promise<Learner> {
  return { mode: "preview" };
}
