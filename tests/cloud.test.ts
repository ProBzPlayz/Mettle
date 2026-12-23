import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cloudData,
  stages,
  code,
  editCloud,
  groups,
  owners,
} from "../lib/cloud";
import { editPrivacy } from "../lib/privacy";
import { blank, passCount } from "../lib/progress";
import raw from "../content/courses.json";
import { catalog } from "../lib/schema";
const c = "cyber-safety:1";
function completed() {
  let r = {
    ...blank,
    entries: {} as Record<string, string>,
    passed: [c + ":m5-6:dataflow"],
  };
  for (const id of stages) {
    const patch = Object.fromEntries(
      groups(id).flatMap((g) =>
        g.items.map((f) => [
          f.key,
          f.options?.[0] ?? (f.date ? "2027-04-01" : "Example " + f.key),
        ]),
      ),
    );
    r = editCloud(r, c, id, { ...patch, review: "yes" });
    assert.equal(cloudData(r, c).issue(id), "");
    r.passed.push(code(c, id));
  }
  return r;
}
test("All 28 responsibility decisions need a basis, including unknowns", () => {
  const rows = groups("boundary");
  assert.equal(rows.length, 4);
  for (const g of rows) assert.equal(g.items.length, 14);
  const r = editCloud(completed(), c, "boundary", {
    "0-0": owners[3],
    "0-1": " ",
    review: "yes",
  });
  assert.match(cloudData(r, c).issue("boundary"), /Assumption/);
  assert.equal(cloudData(r, c).passed("settings"), false);
});
test("Two distinct suppliers and three separate outage cards need fallback routes", () => {
  const r = completed();
  assert.match(
    cloudData(
      editCloud(r, c, "suppliers", { "1-0": " example 0-0 " }),
      c,
    ).issue("suppliers"),
    /distinct/,
  );
  assert.match(
    cloudData(editCloud(r, c, "continuity", { "0-4": "Example 0-3" }), c).issue(
      "continuity",
    ),
    /alternative/,
  );
  assert.match(
    cloudData(editCloud(r, c, "continuity", { "2-0": "Example 0-0" }), c).issue(
      "continuity",
    ),
    /distinct/,
  );
  const d = cloudData(r, c);
  assert.match(d.plan(), /Failure card 3/);
  assert.doesNotMatch(d.section("continuity")[0], /Failure card 2/);
  const changed = cloudData(
    editPrivacy(r, c, "dataflow", { "1-2": "Different supplier" }),
    c,
  );
  assert.equal(changed.passed("boundary"), false);
  assert.equal(changed.passed("continuity"), false);
  assert.equal(changed.get("continuity", "review"), "");
  assert.equal(changed.get("continuity", "0-0"), "Example 0-0");
});
test("Module 6 gate requires eight of ten", () => {
  const gate = catalog
    .parse(raw)[2]
    .modules[6].lessons[4].blocks.find((b) => b.type === "series");
  assert.ok(gate?.type === "series" && gate.required);
  assert.equal(gate.questions.length, 10);
  assert.equal(passCount(gate.questions.length, gate.passPercent), 8);
});
