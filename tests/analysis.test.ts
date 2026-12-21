import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { editFrame } from "../lib/framing";
import { editAnalysis } from "../lib/analysis";
import {
  available,
  blank,
  keyOf,
  lessonKey,
  summary,
  requiredIds,
} from "../lib/progress";
import { catalog } from "../lib/schema";
import raw from "../content/courses.json";
const [ai, data] = catalog.parse(raw);
test("Data analysis opens independently with two available modules", () => {
  assert.equal(data.modules.length, 10);
  assert.equal(data.modules.flatMap((m) => m.lessons).length, 53);
  assert.equal(data.capstone?.requirements.length, 16);
  assert.equal(data.capstone?.rubric.length, 7);
  assert.equal(data.modules[0].prerequisite, undefined);
  assert.deepEqual(
    available(data).map((l) => l.id),
    ["m0-1", "m0-2", "m0-3", "m0-4", "m1-1", "m1-2", "m1-3", "m1-4", "m1-5"],
  );
  const r = {
    ...blank,
    done: available(data).map((l) => lessonKey(data, l)),
    passed: available(data).flatMap((l) =>
      requiredIds(l).map((id) => lessonKey(data, l) + ":" + id),
    ),
  };
  assert.equal(summary(ai, r).count, 0);
  assert.equal(summary(data, r).modules, 2);
  assert.equal(summary(data, r).complete, false);
  const frame = editFrame(r, keyOf(data), "measures", {
    "0": "New definition",
  });
  assert.equal(summary(data, frame).count, 7);
  assert.equal(frame.entries[keyOf(data) + ":analysis:briefsafe"], "");
  assert.equal(
    summary(data, editFrame(r, keyOf(data), "rewrite", { "0": "Revised" }))
      .count,
    8,
  );
  const revised = editAnalysis(r, keyOf(data), "topic", {
    "0": "Service volume",
  });
  assert.equal(summary(data, revised).count, 2);
  assert.equal(revised.entries[keyOf(data) + ":analysis:setupsafe"], "");
  assert.equal(
    summary(data, editAnalysis(r, keyOf(data), "setup", { "1": "Source" }))
      .count,
    3,
  );
});
test("Synthetic enquiry download reproduces the January example", () => {
  const rows = readFileSync(
    "public/resources/synthetic_enquiries_original.csv",
    "utf8",
  )
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((row) => row.split(","));
  assert.equal(new Set(rows.map((r) => r[0])).size, 180);
  const jan = rows.filter((r) => r[1] === "2026-01");
  assert.equal(jan.length, 120);
  assert.equal(jan.filter((r) => r[3] === "Completed").length, 72);
});
