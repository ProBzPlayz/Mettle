import { test } from "node:test";
import assert from "node:assert/strict";
import { deviceData, stages, code, editDevice } from "../lib/devices";
import { editIdentity } from "../lib/identity";
import { blank, passCount } from "../lib/progress";
import raw from "../content/courses.json";
import { catalog } from "../lib/schema";
const c = "cyber-safety:1";
test("Device controls require consistent evidence and authorised application choices", () => {
  let r = {
    ...blank,
    entries: {} as Record<string, string>,
    passed: [c + ":m2-6:access"],
  };
  for (const id of stages) {
    const patch = Object.fromEntries(
      deviceData(r, c)
        .groups(id)
        .flatMap((g) =>
          g.items.map((f) => [
            f.key,
            f.options?.[0] ?? (f.date ? "2027-04-01" : "Example " + f.key),
          ]),
        ),
    );
    r = editDevice(r, c, id, { ...patch, review: "yes" });
    assert.equal(deviceData(r, c).issue(id), "");
    r.passed.push(code(c, id));
  }
  const unverified = editDevice(r, c, "controls", {
    "0-4": "Unknown",
    review: "yes",
  });
  assert.match(
    deviceData(unverified, c).issue("controls"),
    /applicable controls/,
  );
  assert.equal(
    deviceData(
      editDevice(unverified, c, "controls", {
        "0-9": "Needs action",
        review: "yes",
      }),
      c,
    ).issue("controls"),
    "",
  );
  assert.match(
    deviceData(editDevice(r, c, "extensions", { "1-4": "No" }), c).issue(
      "extensions",
    ),
    /approval/,
  );
  const changed = deviceData(
    editIdentity(r, c, "access", { "0-1": "Changed" }),
    c,
  );
  assert.equal(changed.passed("controls"), false);
  assert.equal(changed.get("controls", "0-0"), "Example 0-0");
  assert.equal(changed.get("controls", "review"), "");
  const revised = deviceData(
    editDevice(r, c, "physical", { "1-1": "Revised" }),
    c,
  );
  assert.equal(revised.passed("extensions"), true);
  assert.equal(revised.passed("controls"), false);
});
test("Additional devices and maintenance records stay separate from incident routes", () => {
  const extra = editDevice(blank, c, "controls", {
    count: "4",
    "3-15": "Loan device",
    "100-0": "Report to coordinator",
  });
  assert.match(
    deviceData(extra, c).notes("controls"),
    /DV-004[\s\S]*Loan device[\s\S]*Report to coordinator/,
  );
  const less = deviceData(editDevice(extra, c, "controls", { count: "3" }), c);
  assert.doesNotMatch(less.notes("controls"), /Loan device/);
  assert.equal(less.get("controls", "3-15"), "Loan device");
  assert.equal(less.get("controls", "100-0"), "Report to coordinator");
});
test("Module 3 gate requires eight of ten", () => {
  const gate = catalog
    .parse(raw)[2]
    .modules[3].lessons[5].blocks.find((b) => b.type === "series");
  assert.ok(gate?.type === "series" && gate.required);
  assert.equal(gate.questions.length, 10);
  assert.equal(passCount(gate.questions.length, gate.passPercent), 8);
});
