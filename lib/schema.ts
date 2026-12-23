import { z } from "zod";
const str = z.string().trim().min(1);
const id = str
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .refine((s) => s !== "constructor");
const asset = str.regex(
  /^\/(covers|resources)\/[a-zA-Z0-9_-]+\.(webp|jpg|png|pdf|txt|csv|zip)$/,
);
const steps = z.array(z.strictObject({ label: str, text: str })).min(2);
const criteria = z.array(str).min(1);
const activity = {
  id,
  required: z.boolean().optional(),
  title: str.optional(),
};
const question = z
  .strictObject({
    prompt: str,
    answers: z
      .array(
        z.strictObject({
          text: str,
          correct: z.boolean().optional(),
          feedback: str,
        }),
      )
      .min(2),
  })
  .refine(
    (q) =>
      q.answers.some((a) => a.correct) && q.answers.some((a) => !a.correct),
    "Provide correct and incorrect choices",
  );
const reference = z.strictObject({
  title: str,
  url: z.url({ protocol: /^https$/ }),
});
export const block = z.union([
z.strictObject({type:z.literal("incidentLab"),...activity,title:str,id:z.enum(["signals","reporting","eventRecord","triage","nearMiss"])}),
z.strictObject({type:z.literal("incidentVisual"),title:str}),
  z.strictObject({
    type: z.literal("cloudLab"),
    ...activity,
    title: str,
    id: z.enum(["boundary", "settings", "suppliers", "remote", "continuity"]),
  }),
  z.strictObject({ type: z.literal("cloudVisual"), title: str }),
  z.strictObject({
    type: z.literal("privacyLab"),
    ...activity,
    title: str,
    id: z.enum([
      "information",
      "minimise",
      "sharing",
      "retention",
      "backups",
      "dataflow",
    ]),
  }),
  z.strictObject({ type: z.literal("lifecycleVisual"), title: str }),
  z.strictObject({
    type: z.literal("communicationLab"),
    ...activity,
    title: str,
    id: z.enum([
      "pressure",
      "messages",
      "verification",
      "reporting",
      "culture",
    ]),
  }),
  z.strictObject({
    type: z.literal("paymentSequence"),
    ...activity,
    id: z.literal("supplier"),
    title: str,
    prompt: str,
  }),
  z.strictObject({ type: z.literal("pauseVisual"), title: str }),
  z.strictObject({
    type: z.literal("deviceLab"),
    ...activity,
    title: str,
    id: z.enum([
      "maintenance",
      "devices",
      "wireless",
      "extensions",
      "physical",
      "controls",
    ]),
  }),
  z.strictObject({
    type: z.literal("deviceVisual"),
    title: str,
    layout: z.enum(["path", "zones"]),
  }),
  z.strictObject({
    type: z.literal("identityLab"),
    ...activity,
    title: str,
    id: z.enum(["ranking", "practice", "mfa", "matrix", "recovery", "access"]),
  }),
  z.strictObject({ type: z.literal("identityVisual"), title: str }),
  z.strictObject({
    type: z.literal("dependencyLab"),
    ...activity,
    title: str,
    id: z.enum(["services", "assets", "trust", "priorities", "targets"]),
  }),
  z.strictObject({
    type: z.literal("dependencyVisual"),
    title: str,
    layout: z.enum(["layers", "register"]),
  }),
  z.strictObject({
    type: z.literal("cyberLab"),
    ...activity,
    title: str,
    id: z.enum(["confidence", "roles", "contacts", "baseline"]),
  }),
  z.strictObject({ type: z.literal("cyberCycle"), title: str }),
  z.strictObject({
    type: z.literal("capLab"),
    ...activity,
    title: str,
    id: z.enum([
      "charter",
      "assembly",
      "audit",
      "signoff",
      "defence",
      "package",
    ]),
  }),
  z.strictObject({ type: z.literal("capVisual"), title: str }),
  z.strictObject({
    type: z.literal("decisionLab"),
    ...activity,
    title: str,
    id: z.enum(["choice", "evidence", "options", "proposal", "handover"]),
  }),
  z.strictObject({ type: z.literal("decisionVisual"), title: str }),
  z.strictObject({
    type: z.literal("limitsLab"),
    ...activity,
    title: str,
    id: z.enum(["scope", "language", "fairness", "limits"]),
  }),
  z.strictObject({
    type: z.literal("limitsVisual"),
    title: str,
    layout: z.enum(["ladder", "review"]),
  }),
  z.strictObject({
    type: z.literal("chartLab"),
    ...activity,
    title: str,
    id: z.enum(["match", "axes", "caption", "quality", "dashboard"]),
  }),
  z.strictObject({
    type: z.literal("chartVisual"),
    title: str,
    layout: z.enum(["path", "guide", "scale", "anatomy", "clutter"]),
  }),
  z.strictObject({
    type: z.literal("compareLab"),
    ...activity,
    title: str,
    id: z.enum([
      "definition",
      "differences",
      "rates",
      "campaign",
      "claims",
      "comparison",
    ]),
  }),
  z.strictObject({
    type: z.literal("compareVisual"),
    title: str,
    layout: z.enum(["checklist", "rates", "baseline"]),
  }),
  z.strictObject({
    type: z.literal("findingsLab"),
    ...activity,
    title: str,
    id: z.enum([
      "categories",
      "numeric",
      "distribution",
      "periods",
      "selection",
      "findings",
    ]),
  }),
  z.strictObject({
    type: z.literal("findingsVisual"),
    title: str,
    layout: z.enum(["path", "numeric", "spread", "time"]),
  }),
  z.strictObject({
    type: z.literal("prepLab"),
    ...activity,
    title: str,
    id: z.enum(["files", "blanks", "standardise", "derive", "validate", "log"]),
  }),
  z.strictObject({
    type: z.literal("prepVisual"),
    title: str,
    layout: z.enum(["workflow", "missing", "transform", "totals", "cycle"]),
  }),
  z.strictObject({
    type: z.literal("inspectionLab"),
    ...activity,
    title: str,
    id: z.enum(["structure", "source", "inspection", "coverage", "report"]),
  }),
  z.strictObject({
    type: z.literal("inspectionVisual"),
    title: str,
    layout: z.enum(["steps", "quality", "dictionary"]),
  }),
  z.strictObject({
    type: z.literal("frameLab"),
    ...activity,
    title: str,
    id: z.enum(["audience", "rewrite", "measures", "brief"]),
  }),
  z.strictObject({
    type: z.literal("frameVisual"),
    title: str,
    layout: z.enum(["path", "audience", "measure"]),
  }),
  z.strictObject({
    type: z.literal("analysisLab"),
    ...activity,
    title: str,
    id: z.enum(["topic", "setup", "inventory"]),
  }),
  z.strictObject({
    type: z.literal("analysisVisual"),
    title: str,
    layout: z.enum(["path", "portfolio", "records"]),
  }),
  z.strictObject({
    type: z.literal("portfolio"),
    ...activity,
    title: str,
    id: z.enum([
      "readiness",
      "opportunity",
      "design",
      "evidence",
      "controls",
      "rehearsal",
      "portfolio",
    ]),
  }),
  z.strictObject({
    type: z.literal("portfolioVisual"),
    title: str,
    layout: z.enum(["chain", "quality"]),
  }),
  z.strictObject({
    type: z.literal("valueLab"),
    ...activity,
    title: str,
    id: z.enum(["baseline", "measures", "effort", "training", "memo"]),
  }),
  z.strictObject({
    type: z.literal("valueVisual"),
    title: str,
    layout: z.enum(["path", "balanced", "effort", "adoption", "matrix"]),
  }),
  z.strictObject({
    type: z.literal("operation"),
    ...activity,
    title: str,
    id: z.enum(["minimise", "access", "rights", "fairness", "values", "plan"]),
  }),
  z.strictObject({
    type: z.literal("operationVisual"),
    title: str,
    layout: z.enum([
      "classes",
      "access",
      "privacy",
      "sources",
      "roles",
      "decision",
    ]),
  }),
  z.strictObject({
    type: z.literal("reliability"),
    ...activity,
    title: str,
    id: z.enum([
      "cases",
      "accuracy",
      "consistency",
      "boundaries",
      "criteria",
      "report",
    ]),
  }),
  z.strictObject({
    type: z.literal("reliabilityVisual"),
    title: str,
    layout: z.enum([
      "coverage",
      "accuracy",
      "variation",
      "pressure",
      "layers",
      "loop",
    ]),
  }),
  z.strictObject({
    type: z.literal("prototypeLab"),
    ...activity,
    title: str,
    id: z.enum(["path", "dataset", "run", "links", "log", "review", "project"]),
  }),
  z.strictObject({
    type: z.literal("prototypeVisual"),
    title: str,
    layout: z.enum(["path", "dataset", "run", "links", "log", "gate"]),
  }),
  z.strictObject({
    type: z.literal("instruction"),
    ...activity,
    title: str,
    id: z.enum(["context", "format", "examples", "rules", "package"]),
  }),
  z.strictObject({
    type: z.literal("instructionVisual"),
    title: str,
    layout: z.enum(["pattern", "filter", "fields", "cases", "paths"]),
  }),
  z.strictObject({
    type: z.literal("mapping"),
    ...activity,
    title: str,
    id: z.enum(["canvas", "contract", "review", "exceptions", "map"]),
  }),
  z.strictObject({
    type: z.literal("mapVisual"),
    title: str,
    layout: z.enum(["canvas", "layers", "contract", "approval", "exceptions"]),
  }),
  z.strictObject({
    type: z.literal("opVisual"),
    title: str,
    layout: z.enum(["triangle", "narrow", "filters", "tree", "matrix"]),
    rows: criteria,
  }),
  z.strictObject({
    type: z.literal("opportunity"),
    ...activity,
    title: str,
    id: z.enum([
      "observations",
      "task",
      "filters",
      "cases",
      "judgement",
      "ranking",
      "record",
    ]),
    fields: criteria,
    note: z.string(),
  }),
  z.strictObject({ type: z.literal("quote"), title: str, text: str }),
  z.strictObject({
    type: z.literal("atlas"),
    title: str,
    layout: z.enum(["anatomy", "patterns", "failures", "levels"]),
    rows: steps,
    note: str,
  }),
  z.strictObject({
    type: z.literal("screen"),
    ...activity,
    title: str,
    steps: z.array(z.strictObject({ label: str, yes: str, no: str })).min(1),
    note: str,
  }),
  z.strictObject({
    type: z.literal("journal"),
    ...activity,
    title: str,
    fields: criteria,
    note: str,
  }),
  z
    .strictObject({
      type: z.literal("sorting"),
      ...activity,
      title: str,
      options: criteria,
      note: str,
      cards: z
        .array(
          z.strictObject({
            label: str,
            accepted: z.array(z.number().int().nonnegative()).min(1),
            feedback: str,
          }),
        )
        .min(1),
    })
    .refine((b) =>
      b.cards.every((c) => c.accepted.every((i) => i < b.options.length)),
    ),

  z.strictObject({
    type: z.literal("reading"),
    style: z.enum(["text", "recap", "example", "warning", "summary"]),
    text: str,
  }),
  z.strictObject({
    type: z.literal("plate"),
    layout: z.enum(["flow", "ladder", "chain", "compare"]),
    title: str,
    items: criteria,
  }),
  z.strictObject({
    type: z.literal("choice"),
    ...activity,
    title: str,
    options: criteria,
    message: str,
    boundary: criteria.optional(),
  }),
  z.strictObject({
    type: z.literal("workbook"),
    ...activity,
    id: z.enum(["proposal", "baseline", "card"]),
    title: str,
    fields: criteria,
    note: str,
  }),
  z.strictObject({
    type: z.literal("series"),
    passPercent: z.number().min(1).max(100).optional(),
    ...activity,
    title: str,
    questions: z
      .array(
        question.refine((q) => q.answers.filter((a) => a.correct).length === 1),
      )
      .min(1),
  }),
  z.strictObject({
    type: z.enum([
      "text",
      "heading",
      "code",
      "definition",
      "concept",
      "note",
      "warning",
      "tip",
      "example",
      "annotation",
      "recap",
    ]),
    title: str.optional(),
    text: str,
  }),
  z.strictObject({
    type: z.enum(["image", "diagram"]),
    file: asset,
    alt: str,
    title: str.optional(),
  }),
  z.strictObject({
    type: z.enum(["flowchart", "interactive", "comparison", "tool"]),
    title: str,
    steps,
  }),
  z
    .strictObject({
      type: z.enum([
        "decision",
        "check",
        "scenario",
        "simulation",
        "classification",
      ]),
      ...activity,
      ...question.shape,
    })
    .refine(
      (q) =>
        question.safeParse({ prompt: q.prompt, answers: q.answers }).success,
    ),
  z.strictObject({
    type: z.literal("quiz"),
    ...activity,
    questions: z.array(question).min(1),
  }),
  z.strictObject({
    type: z.enum(["exercise", "reflection", "assignment"]),
    ...activity,
    text: str,
    criteria,
  }),
  z.strictObject({ type: z.literal("rubric"), title: str, criteria }),
  z.strictObject({
    type: z.literal("resource"),
    title: str,
    file: asset,
    description: str,
    source: str.optional(),
  }),
  z.strictObject({ type: z.literal("source"), ...reference.shape }),
]);
function unique(items: { id: string }[]) {
  return new Set(items.map((x) => x.id)).size === items.length;
}
const lesson = z
  .strictObject({
    id,
    title: str,
    state: z.enum(["outline", "draft", "demo", "published"]),
    description: str.optional(),
    minutes: z.number().int().positive().optional(),
    objectives: criteria.optional(),
    checked: z.iso.date().optional(),
    safety: str.optional(),
    references: z.array(reference).optional(),
    assessment: z.enum(["practice", "review"]).optional(),
    blocks: z.array(block),
  })
  .refine(
    (l) => unique(l.blocks.filter((b) => "id" in b)),
    "Duplicate activity ID",
  )
  .refine(
    (l) =>
      l.state === "draft" ||
      (l.state === "outline" ? l.blocks.length === 0 : l.blocks.length > 0),
    "Only demos and published lessons must have content. Outlines must be empty.",
  );
const course = z
  .strictObject({
    id,
    title: str,
    category: str,
    description: str.optional(),
    audience: str.optional(),
    prerequisites: str.optional(),
    duration: str.optional(),
    cover: asset,
    version: z.number().int().positive(),
    status: z.enum([
      "Planned",
      "In development",
      "Available",
      "Updated",
      "Archived",
    ]),
    outcomes: criteria.optional(),
    capstone: z
      .strictObject({ requirements: criteria, rubric: z.array(str) })
      .optional(),
    modules: z.array(
      z.strictObject({
        id,
        title: str,
        description: str.optional(),
        prerequisite: id.optional(),
        lessons: z.array(lesson),
      }),
    ),
  })
  .refine(
    (c) =>
      c.modules.every(
        (m, i) =>
          !m.prerequisite ||
          c.modules.slice(0, i).some((p) => p.id === m.prerequisite),
      ) &&
      unique(c.modules) &&
      unique(c.modules.flatMap((m) => m.lessons)),
    "Duplicate module or lesson ID",
  );
export const catalog = z
  .array(course)
  .min(1)
  .refine(unique, "Duplicate course ID");
export type Lesson = z.infer<typeof lesson> & { requirements?: string[] };
export type Course = Omit<z.infer<typeof course>, "modules"> & {
  modules: (Omit<z.infer<typeof course>["modules"][number], "lessons"> & {
    lessons: Lesson[];
  })[];
};
export type Block = z.infer<typeof block>;
export type Question = z.infer<typeof question>;
export type Activity = Extract<Block, { id: string }>;
