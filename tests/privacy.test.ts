import { test } from "node:test";
import assert from "node:assert/strict";
import {
  privacy,
  stages,
  code,
  editPrivacy,
  fields,
  decisions,
} from "../lib/privacy";
import { editCommunication } from "../lib/communication";
import { blank, passCount } from "../lib/progress";
import raw from "../content/courses.json";
import { catalog } from "../lib/schema";
const c = "cyber-safety:1";
test("Eight distinct information sets link retention and backups to the flow", () => {
  let r = {
    ...blank,
    entries: {} as Record<string, string>,
    passed: [c + ":m4-5:culture"],
  };
  for (const id of stages) {
    const patch = Object.fromEntries(
      privacy(r, c)
        .groups(id)
        .flatMap((g) =>
          g.items.map((f) => [
            f.key,
            f.options?.[0] ?? (f.date ? "2027-04-01" : "Example " + f.key),
          ]),
        ),
    );
    r = editPrivacy(r, c, id, { ...patch, review: "yes" });
    assert.equal(privacy(r, c).issue(id), "");
    r.passed.push(code(c, id));
  }
  const d = privacy(r, c);
  assert.equal(d.count, 8);
  assert.equal(d.groups("sharing").length, 5);
  assert.equal(d.groups("retention")[7].title, d.groups("backups")[7].title);
  assert.match(
    privacy(
      editPrivacy(r, c, "information", { "1-0": " example 0-0 " }),
      c,
    ).issue("information"),
    /distinct/,
  );
  const full = Object.fromEntries(
    fields.map((_, i) => ["0-" + i, decisions[3]]),
  );
  assert.match(
    privacy(editPrivacy(r, c, "minimise", full), c).issue("minimise"),
    /Reconsider/,
  );
  const changed = privacy(
    editCommunication(r, c, "culture", { "0-0": "Revised" }),
    c,
  );
  assert.equal(changed.passed("information"), false);
  assert.equal(changed.get("dataflow", "0-1"), "Example 0-1");
  assert.equal(changed.get("dataflow", "review"), "");
  const retention = privacy(
    editPrivacy(r, c, "retention", { "0-3": "New trigger" }),
    c,
  );
  assert.equal(retention.passed("sharing"), true);
  assert.equal(retention.passed("dataflow"), false);
  assert.equal(retention.get("backups", "review"), "");
});
test("Excluding a set removes it from all three registers without erasing draft work", () => {
  const extra = editPrivacy(blank, c, "information", {
    count: "9",
    "8-0": "Spare set",
  });
  const selected = editPrivacy(extra, c, "dataflow", { "0-0": "D-009" });
  const fewer = privacy(
    editPrivacy(selected, c, "information", { count: "8" }),
    c,
  );
  for (const id of ["information", "retention", "backups"] as const) {
    assert.match(privacy(extra, c).notes(id), /Spare set/);
    assert.doesNotMatch(fewer.notes(id), /Spare set/);
  }
  assert.equal(fewer.get("information", "8-0"), "Spare set");
  assert.equal(
    fewer.groups("dataflow")[0].items[0].options?.includes("D-009"),
    false,
  );
});
test("Module 5 gate requires eight of ten", () => {
  const gate = catalog
    .parse(raw)[2]
    .modules[5].lessons[5].blocks.find((b) => b.type === "series");
  assert.ok(gate?.type === "series" && gate.required);
  assert.equal(gate.questions.length, 10);
  assert.equal(passCount(gate.questions.length, gate.passPercent), 8);
});
