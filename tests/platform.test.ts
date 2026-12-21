import { test } from "node:test";
import assert from "node:assert/strict";
import raw from "../content/courses.json";
import { catalog, block } from "../lib/schema";
import {
  blank,
  passCount,
  correct,
  lessonKey,
  summary,
  ready,
  available,
} from "../lib/progress";
import {
  prototypeData,
  editPrototype,
  steps as stages5,
  code as stageCode,
} from "../lib/prototype";
test("Prototype revisions invalidate dependent evidence and block testing", () => {
  const c = "ai-workflows:2";
  const r = { ...blank, passed: stages5.map((k) => stageCode(c, k)) };
  const revised = editPrototype(r, c, "review", {
    rating0: "Needs revision",
    d0: "Ready for testing",
    d6: "Yes",
  });
  assert.equal(prototypeData(revised, c).consistent, false);
  assert.ok(!prototypeData(revised, c).passed("project"));
  const stopped = editPrototype(revised, c, "review", {
    d0: "Stop and investigate",
    d6: "No",
  });
  assert.ok(prototypeData(stopped, c).consistent);
  const changed = editPrototype(stopped, c, "dataset", {
    "case0-0": "Revised input",
  });
  assert.deepEqual(changed.passed, [stageCode(c, "path")]);
  assert.equal(prototypeData(changed, c).logs[0][3], "No");
});
import {
  editReliability,
  reliability,
  actual,
  practice,
  stages as relStages,
  code as relCode,
  summaryFields,
  decisions,
} from "../lib/reliability";
test("Reliability evidence follows its plan and critical failures block continuation", () => {
  const c = "ai-workflows:2",
    p = c + ":reliability:";
  const values: Record<string, string> = {
    mode: actual,
    safe: "yes",
    description: "practice",
    versions: "1",
    locked: "yes",
  };
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 7; j++) values["p" + i + "-" + j] = "case " + i;
  const r = {
    ...blank,
    passed: [c + ":m5-6:project", ...relStages.map((k) => relCode(c, k))],
    entries: {
      [c + ":prototype:d0"]: "Ready for testing",
      ...Object.fromEntries(Object.entries(values).map(([k, v]) => [p + k, v])),
    },
  };
  assert.ok(reliability(r, c).locked);
  assert.ok(
    !reliability(editReliability(r, c, "cases", { "p1-0": "CASE 0" }), c)
      .unique,
  );
  const recorded = {
    ...r,
    entries: { ...r.entries, [p + "ev0-0"]: "Original evidence" },
  };
  const changed = reliability(
    editReliability(recorded, c, "cases", { mode: practice }),
    c,
  );
  assert.ok(!changed.locked && !changed.passed("report"));
  assert.equal(changed.runs[0][1], "");
  assert.ok(changed.get("previous").includes("Original evidence"));
  const answer = {
    ...Object.fromEntries(
      summaryFields.map((_, i) => ["summary" + i, "Evidence"]),
    ),
    verified: "yes",
    summary8: decisions[0],
  };
  assert.ok(
    reliability(editReliability(r, c, "report", answer), c).ready("report"),
  );
  const failureCases: Record<string, string>[] = [
    { "a0-2": "Critical", result0: "Fail" },
    { "b0-5": "Yes" },
    { "ev1-2": "Critical failure" },
  ];
  for (const fields of failureCases) {
    const state = editReliability(r, c, "report", {
      ...answer,
      ...fields,
    });
    assert.ok(reliability(state, c).critical);
    assert.ok(!reliability(state, c).ready("report"));
  }
});
import {
  operation,
  editOperation,
  stages as opStages,
  code as opCode,
} from "../lib/operation";
test("Responsible operation requires evidence and controls, and reopens after changes", () => {
  const c = "ai-workflows:2";
  const r = {
    ...blank,
    passed: [
      c + ":m5-6:project",
      c + ":m6-6:report",
      ...opStages.map((x) => opCode(c, x)),
    ],
    entries: {
      [c + ":prototype:d0"]: "Ready for testing",
      [c + ":reliability:mode"]: actual,
      [c + ":reliability:summary8"]: decisions[0],
    },
  };
  const answers = {
    v0: "No",
    v1: "No",
    v2: "No",
    v3: "Yes",
    v4: "No sending",
    v5: "Source permission",
    v6: "Proceed",
  };
  const review = (changes: Record<string, string>) =>
    operation(editOperation(r, c, "values", { ...answers, ...changes }), c);
  assert.ok(!review({}).ready("values"));
  assert.ok(review({ controls: "Human source review" }).ready("values"));
  assert.ok(
    !review({ controls: "Human source review", v1: "Yes" }).ready("values"),
  );
  for (const v6 of ["Redesign", "Escalate", "Reject"])
    assert.ok(review({ v6, v1: "Yes" }).ready("values"));
  const edited = operation(
    editOperation(r, c, "access", { access0: "Recheck" }),
    c,
  );
  assert.ok(!edited.passed("plan") && !edited.passed("values"));
});
import {
  valueData,
  editValue,
  stages as valueStages,
  code as valueCode,
  numeric,
} from "../lib/value";
test("Full-effort comparison handles extra work, zero denominators and quality counts", () => {
  const c = "ai-workflows:2";
  const values: Record<string, string> = {
    n: "20",
    trial: "Observed",
    gate: "Pass",
  };
  for (const [side, nums] of Object.entries({
    manual: [40, 60, 40, 0, 0, 20, 0, 20, 0],
    assisted: [40, 20, 40, 5, 0, 20, 0, 20, 0],
  }))
    nums.forEach((x, i) => (values[side + i] = String(x)));
  const compare = (changes: Record<string, string>) =>
    valueData(editValue(blank, c, "effort", { ...values, ...changes }), c);
  assert.deepEqual(compare({}).results, [
    "Manual · 8 min/case",
    "Assisted · 6.25 min/case",
    "Difference · 1.75 min/case",
    "Change · 21.875%",
  ]);
  assert.equal(
    compare({ assisted3: "60" }).results[2],
    "Difference · -1 min/case",
  );
  assert.ok(
    compare({
      manual0: "0",
      manual1: "0",
      manual2: "0",
      manual5: "0",
    }).results[3].includes("Undefined"),
  );
  for (const change of [
    { n: "0" },
    { assisted7: "21" },
    { manual8: "-1" },
    { manual0: "" },
  ] as Record<string, string>[])
    assert.ok(!compare(change).comparable);
  assert.equal(numeric("0.25"), 0.25);
  assert.ok(Number.isNaN(numeric("0.25", true)));
});
test("Adoption follows the operating plan and observed gate results", () => {
  const c = "ai-workflows:2";
  const state = {
    ...blank,
    passed: [
      c + ":m5-6:project",
      c + ":m6-6:report",
      c + ":m7-6:plan",
      ...valueStages.map((k) => valueCode(c, k)),
    ],
    entries: {
      [c + ":prototype:d0"]: "Ready for testing",
      [c + ":reliability:mode"]: actual,
      [c + ":reliability:summary8"]: decisions[0],
      [c + ":operation:v6"]: "Proceed",
    },
  };
  const result = (changes: Record<string, string>) =>
    valueData(
      editValue(state, c, "effort", {
        trial: "Observed",
        gate: "Pass",
        ...changes,
      }),
      c,
    );
  assert.equal(result({}).blocked, false);
  assert.ok(result({ assisted8: "1" }).blocked);
  assert.ok(result({ trial: "Estimated" }).blocked);
  assert.ok(result({ gate: "Unknown" }).blocked);
  assert.ok(!result({}).passed("memo"));
  assert.ok(result({}).passed("baseline"));
});
import {
  sections,
  portfolioHTML,
  portfolioData,
  editPortfolio,
  stages as capStages,
  code as capCode,
} from "../lib/portfolio";
test("Portfolio escapes learner text and reopens dependent reviews after edits", () => {
  const rawText = "<script>alert(1)</script> & practice";
  const html = portfolioHTML(sections.map(() => rawText));
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.equal(html.split("<section id=").length, 19);
  const c = "ai-workflows:2";
  assert.ok(!portfolioData(blank, c).evidence.some(Boolean));
  const edited = editPortfolio(
    { ...blank, passed: capStages.map((k) => capCode(c, k)) },
    c,
    "design",
    { note0: "Changed" },
  );
  const cap = portfolioData(edited, c);
  assert.ok(cap.passed("opportunity"));
  assert.ok(!cap.passed("design") && !cap.passed("portfolio"));
});
const [course] = catalog.parse(raw);
const [first, second] = available(course);
test("A missing early activity reopens later prerequisites without losing work", () => {
  const all = available(course),
    last = all[all.length - 1];
  const r = {
    ...blank,
    done: all.map((l) => lessonKey(course, l)),
    passed: all.flatMap((l) =>
      l.blocks.flatMap((b) =>
        "id" in b ? [lessonKey(course, l) + ":" + b.id] : [],
      ),
    ),
  };
  assert.ok(ready(course, last, r));
  const key = lessonKey(course, first) + ":check";
  const stale = { ...r, passed: r.passed.filter((x) => x !== key) };
  assert.ok(!ready(course, last, stale));
  assert.equal(
    summary(course, stale).count,
    course.modules[0].lessons.length - 1,
  );
  assert.equal(summary(course, r).count, 53);
  assert.equal(summary(course, r).complete, true);
  assert.equal(summary(course, stale).complete, false);
});
test("curriculum and public preview boundaries", () => {
  assert.equal(raw.length, 6);
  assert.equal(course.modules.length, 10);
  assert.equal(course.modules.flatMap((m) => m.lessons).length, 53);
  assert.equal(course.capstone?.requirements.length, 18);
  assert.equal(available(course).length, 53);
  assert.equal(available({ ...course, status: "Archived" }).length, 0);
  assert.equal(ready(course, course.modules[0].lessons[3], blank), false);
});
test("reject ambiguous IDs and unsupported or unsafe content", () => {
  assert.equal(catalog.safeParse([course, course]).success, false);
  for (const bad of [
    { type: "html", text: "<p>Test</p>" },
    { type: "source", url: "javascript:bad", title: "test" },
    { type: "image", file: "/covers/../private.png", alt: "test" },
    { type: "image", file: "//external.com/asset.png", alt: "test" },
  ])
    assert.equal(block.safeParse(bad).success, false);
});
test("even a stored completion requires successful mandatory work", () => {
  const id = lessonKey(course, first);
  const progress = { ...blank, done: [id] };
  assert.equal(summary(course, progress).count, 0);
  const passed = { ...progress, passed: [id + ":check"] };
  assert.equal(summary(course, passed).count, 1);
  assert.equal(summary(course, passed).next.id, second.id);
  assert.equal(summary(course, passed).modules, 0);
  assert.equal(summary(course, passed).complete, false);
  assert.equal(summary({ ...course, version: 3 }, passed).count, 0);
  assert.equal(
    ready(course, { ...first, assessment: "review" }, passed),
    false,
  );
});
test("multi-select requires exactly the correct set", () => {
  const q = {
    prompt: "pick two",
    answers: [true, false, true].map((correct) => ({
      text: "sample",
      correct,
      feedback: "why",
    })),
  };
  assert.equal(correct(q, [0]), false);
  assert.equal(correct(q, [0, 1, 2]), false);
  assert.equal(correct(q, [2, 0]), true);
});
test("optional activities never prevent completion", () => {
  assert.equal(
    ready(
      course,
      { ...first, blocks: first.blocks.filter((b) => b.type === "choice") },
      blank,
    ),
    true,
  );
});
test("Module 1 requires a completed baseline module and rounds up the pass threshold", () => {
  const lesson = course.modules[1].lessons[0];
  const key = lessonKey(course, lesson);
  assert.equal(
    ready(course, lesson, { ...blank, passed: [key + ":check"] }),
    false,
  );
  const exam = course.modules[1].lessons[4].blocks.find(
    (b) => b.type === "series",
  );
  assert.ok(exam);
  assert.equal(passCount(exam.questions.length, exam.passPercent), 7);
  assert.equal(passCount(6), 6);
});
import { mapping, editMap, canvas } from "../lib/mapping";
test("Workflow mapping permits explicit unknowns and reopens changed work", () => {
  const c = "ai-workflows:2",
    m = mapping(blank, c);
  const draft = editMap({ ...blank, passed: [code(c, 5)] }, c, "canvas", {
    subject: "Manual checklist",
    ...Object.fromEntries(canvas.map((_, i) => ["status" + i, "Unknown"])),
  });
  assert.ok(mapping(draft, c).ready.canvas);
  const confirmed = {
    ...draft,
    passed: [...draft.passed, m.code("map"), m.code("canvas")],
  };
  const change = mapping(
    editMap(confirmed, c, "canvas", { status0: "Known" }),
    c,
  );
  assert.ok(
    !change.ready.canvas && !change.passed("map") && !change.passed("canvas"),
  );
  const revised = mapping(revise(confirmed, c, 5, {}), c);
  assert.ok(
    !revised.ready.canvas &&
      !revised.passed("map") &&
      !revised.passed("canvas"),
  );
});
import {
  instructionData,
  editInstruction,
  code as instructionCode,
  format,
} from "../lib/instructions";
test("Required outputs retain their own evidence and revisions reopen instruction review", () => {
  const c = "ai-workflows:2";
  const r = {
    ...blank,
    passed: [
      c + ":m3-5:map",
      instructionCode(c, "format"),
      instructionCode(c, "rules"),
      instructionCode(c, "package"),
    ],
  };
  const next = editInstruction(r, c, "format", {
    ...Object.fromEntries(format.map((_, i) => ["f" + i, "Defined"])),
    f1: "Requested service, Date",
    "rule:Requested service": "Source",
    "basis:Requested service": "Enquiry text",
  });
  const draft = instructionData(next, c);
  assert.equal(draft.ready.format, false);
  assert.deepEqual(next.passed, [c + ":m3-5:map"]);
  const linked = editInstruction(next, c, "format", {
    "rule:Date": "Unknown rule",
    "basis:Date": "Use not stated",
  });
  assert.ok(instructionData(linked, c).ready.format);
  assert.ok(
    !instructionData(
      editInstruction(linked, c, "format", { f1: "Order number" }),
      c,
    ).ready.format,
  );
  assert.ok(!instructionData(editMap(r, c, "review", {}), c).passed("package"));
});
import { projectData, revise, steps, code } from "../lib/opportunity";
test("Opportunity comparison always includes manual work and invalidates dependent confirmations", () => {
  const c = "ai-workflows:2";
  const saved = { ...blank, passed: steps.map((_, i) => code(c, i)) };
  assert.deepEqual(projectData(saved, c).ids, ["0", "manual"]);
  const selected = revise(saved, c, 0, { count: "5", main: "3", alt: "2" });
  assert.deepEqual(projectData(selected, c).ids, ["3", "2", "manual"]);
  assert.deepEqual(selected.passed, [code(c, 3)]);
  const changed = revise(saved, c, 2, { "0:f0c": "Unknown" });
  assert.equal(projectData(changed, c).guard, true);
  assert.ok(!changed.passed.includes(code(c, 5)));
  assert.ok(changed.passed.includes(code(c, 0)));
});
