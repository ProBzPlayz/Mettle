import { test } from "node:test";
import assert from "node:assert/strict";
import { identity, stages, code, editIdentity } from "../lib/identity";
import { editDependency } from "../lib/dependencies";
import { blank, passCount } from "../lib/progress";
import raw from "../content/courses.json";
import { catalog } from "../lib/schema";
const c = "cyber-safety:1";
test("Account plan requires reasons for grants and exceptions, with distinct recovery labels", () => {
  let r = {
    ...blank,
    entries: {} as Record<string, string>,
    passed: [c + ":m1-5:targets"],
  };
  for (const id of stages) {
    const patch = Object.fromEntries(
      identity(r, c)
        .groups(id)
        .flatMap((g) =>
          g.items.map((f) => [
            f.key,
            f.options?.[0] ?? (f.date ? "2027-04-01" : "Example " + f.key),
          ]),
        ),
    );
    r = editIdentity(r, c, id, { ...patch, review: "yes" });
    assert.equal(identity(r, c).issue(id), "");
    r.passed.push(code(c, id));
  }
  assert.match(
    identity(editIdentity(r, c, "practice", { "1-2": "Unknown" }), c).issue(
      "practice",
    ),
    /Exception/,
  );
  assert.match(
    identity(editIdentity(r, c, "matrix", { "2-1": "Time-limited" }), c).issue(
      "matrix",
    ),
    /expiry/,
  );
  assert.match(
    identity(editIdentity(r, c, "recovery", { "1-0": "Example 0-0" }), c).issue(
      "recovery",
    ),
    /distinct/,
  );
  assert.match(
    identity(
      editIdentity(r, c, "access", { "2-4": "Not applicable" }),
      c,
    ).issue("access"),
    /Exception/,
  );
  const changed = identity(
    editDependency(r, c, "assets", { "0-1": "Changed" }),
    c,
  );
  assert.equal(changed.passed("access"), false);
  assert.equal(changed.get("access", "0-0"), "Example 0-0");
  assert.equal(changed.get("access", "review"), "");
});
test("Ranking keeps reasons with their accounts and excluded rows stay out of the export", () => {
  const r = editIdentity(blank, c, "ranking", {
    "0-rank": "2",
    "1-rank": "1",
    "1-0": "Recovery influence",
  });
  assert.match(
    identity(r, c).notes("ranking"),
    /^1 · B\.[\s\S]*Recovery influence[\s\S]*2 · A\./,
  );
  const extra = editIdentity(r, c, "recovery", {
    count: "4",
    "3-0": "Fourth account",
  });
  assert.match(identity(extra, c).notes("access"), /Fourth account/);
  const less = identity(editIdentity(extra, c, "recovery", { count: "3" }), c);
  assert.doesNotMatch(
    less.notes("access") + less.notes("recovery"),
    /Fourth account/,
  );
  assert.equal(less.get("recovery", "3-0"), "Fourth account");
});
test("Module 2 gate requires eight of ten", () => {
  const gate = catalog
    .parse(raw)[2]
    .modules[2].lessons[5].blocks.find((b) => b.type === "series");
  assert.ok(gate?.type === "series" && gate.required);
  assert.equal(gate.questions.length, 10);
  assert.equal(passCount(gate.questions.length, gate.passPercent), 8);
});
