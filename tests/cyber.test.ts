import {
  dependencies,
  editDependency,
  code,
  stages as mappedStages,
} from "../lib/dependencies";
import { test } from "node:test";
import assert from "node:assert/strict";
import raw from "../content/courses.json";
import { catalog } from "../lib/schema";
import {
  available,
  keyOf,
  blank,
  summary,
  requiredIds,
  lessonKey,
  passCount,
} from "../lib/progress";
import { groups, editCyber, cyberData, key, stages } from "../lib/cyber";
const [ai, data, cyber] = catalog.parse(raw);
const c = keyOf(cyber);
test("Cyber safety starts independently and publishes the first 42 lessons", () => {
  assert.deepEqual(
    cyber.modules.map((m) => m.lessons.length),
    [4, 5, 6, 6, 5, 6, 5, 5, 6, 6],
  );
  cyber.modules.forEach((m, i) =>
    assert.equal(m.prerequisite, i ? "m" + (i - 1) : undefined),
  );
  assert.equal(cyber.capstone?.requirements.length, 21);
  assert.equal(cyber.capstone?.rubric.length, 8);
  assert.equal(cyber.outcomes?.length, 17);
  const lessons = available(cyber);
  assert.deepEqual(
    lessons.map((l) => l.id),
    [
      "m0-1",
      "m0-2",
      "m0-3",
      "m0-4",
      "m1-1",
      "m1-2",
      "m1-3",
      "m1-4",
      "m1-5",
      "m2-1",
      "m2-2",
      "m2-3",
      "m2-4",
      "m2-5",
      "m2-6",
      "m3-1",
      "m3-2",
      "m3-3",
      "m3-4",
      "m3-5",
      "m3-6",
      "m4-1",
      "m4-2",
      "m4-3",
      "m4-4",
      "m4-5",
      "m5-1",
      "m5-2",
      "m5-3",
      "m5-4",
      "m5-5",
      "m5-6",
      "m6-1",
      "m6-2",
      "m6-3",
      "m6-4",
      "m6-5","m7-1","m7-2","m7-3","m7-4","m7-5",
    ],
  );
  assert.deepEqual(requiredIds(lessons[0]), ["check"]);
  const quiz = lessons[3].blocks.find((b) => b.type === "series");
  assert.ok(quiz?.type === "series");
  assert.equal(quiz.questions.length, 8);
  assert.equal(passCount(quiz.questions.length, quiz.passPercent), 7);
  const r = {
    ...blank,
    done: lessons.map((l) => lessonKey(cyber, l)),
    passed: lessons.flatMap((l) =>
      requiredIds(l).map((id) => lessonKey(cyber, l) + ":" + id),
    ),
  };
  assert.equal(summary(cyber, r).count, 42);
  assert.equal(summary(cyber, r).complete, false);
  assert.equal(summary(ai, r).count, 0);
  assert.equal(summary(data, r).count, 0);
  assert.equal(
    summary(cyber, editCyber(r, c, "contacts", { c0: "Fictional firm" })).count,
    2,
  );
});
test("Roles, contact dates and baseline evidence are checked before confirmation", () => {
  let r = { ...blank, entries: {} as Record<string, string> };
  for (const stage of stages) {
    const patch = Object.fromEntries(
      groups(stage).flatMap((g) =>
        g.items.map((f) => [
          f.key,
          f.options?.[f.key.startsWith("s") && stage === "roles" ? 1 : 0] ??
            (f.date
              ? f.key === "last"
                ? "2027-01-01"
                : "2027-02-01"
              : "Fictional " + f.key),
        ]),
      ),
    );
    r = editCyber(r, c, stage, { ...patch, review: "yes" });
    assert.equal(cyberData(r, c).issue(stage), "");
    r.passed.push(key(c, stage));
  }
  const revised = editCyber(r, c, "roles", {
    s0: cyberData(r, c).get("roles", "p0"),
  });
  assert.match(cyberData(revised, c).issue("roles"), /distinct/);
  assert.equal(
    cyberData(revised, c).get("baseline", "line3"),
    "Fictional line3",
  );
  assert.equal(cyberData(revised, c).get("baseline", "review"), "");
  assert.equal(cyberData(revised, c).passed("contacts"), false);
  assert.match(
    cyberData(editCyber(r, c, "contacts", { next: "2026-12-01" }), c).issue(
      "contacts",
    ),
    /after/,
  );
  assert.match(
    cyberData(
      editCyber(r, c, "baseline", { line1: "Fictional line2" }),
      c,
    ).issue("baseline"),
    /distinct/,
  );
  assert.deepEqual(editCyber(r, c, "confidence", { 0: "3" }).passed, r.passed);
});

test("Mapping requires five asset categories, nine reviewed connections and eight distinct priorities", () => {
  let r = {
    ...blank,
    entries: {} as Record<string, string>,
    passed: stages.map((id) => key(c, id)),
  };
  for (const id of mappedStages) {
    const d = dependencies(r, c);
    const patch = Object.fromEntries(
      d
        .groups(id)
        .flatMap((g, i) =>
          g.items.map((f, j) => [
            f.key,
            f.options?.[
              id === "assets" && j === 0
                ? i % 5
                : id === "priorities" && j === 0
                  ? i
                  : 0
            ] ?? (f.date ? "2027-03-04" : "Example " + f.key),
          ]),
        ),
    );
    r = editDependency(r, c, id, { ...patch, review: "yes" });
    assert.equal(dependencies(r, c).issue(id), "");
    r.passed.push(code(c, id));
  }
  const problem = (
    id: (typeof mappedStages)[number],
    patch: Record<string, string>,
  ) =>
    dependencies(
      editDependency(r, c, id, { ...patch, review: "yes" }),
      c,
    ).issue(id);
  assert.match(
    problem("assets", { "4-0": "Device", "9-0": "Device" }),
    /missing categories/,
  );
  assert.match(problem("trust", { "1-2": "Flag for review" }), /concern/);
  assert.match(problem("priorities", { "1-0": "S-001" }), /eight distinct/);
  assert.match(problem("priorities", { "0-9": " " }), /priority appropriate/);
  const revised = editDependency(r, c, "assets", { "2-1": "Updated service" });
  assert.ok(dependencies(revised, c).passed("services"));
  assert.equal(dependencies(revised, c).passed("targets"), false);
  assert.equal(dependencies(revised, c).get("targets", "1-0"), "Example 1-0");
  assert.equal(
    dependencies(
      editCyber(r, c, "baseline", { context0: "Revised" }),
      c,
    ).passed("services"),
    false,
  );
  assert.equal(
    dependencies(editCyber(r, c, "confidence", { "0": "4" }), c).passed(
      "targets",
    ),
    true,
  );
});
test("Excluding an extra register entry keeps it out of exports and retains the draft", () => {
  const more = editDependency(blank, c, "assets", {
    count: "13",
    "12-1": "Spare device",
  });
  assert.match(
    dependencies(more, c).notes("assets"),
    /A-013[\s\S]*Spare device/,
  );
  const fewer = dependencies(
    editDependency(more, c, "assets", { count: "12" }),
    c,
  );
  assert.doesNotMatch(fewer.notes("assets"), /Spare device/);
  assert.equal(fewer.get("assets", "12-1"), "Spare device");
});
