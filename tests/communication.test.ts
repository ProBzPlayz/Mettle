import { test } from "node:test";
import assert from "node:assert/strict";
import {
  communication,
  stages,
  code,
  editCommunication,
  groups,
  cardHtml,
  sequence,
} from "../lib/communication";
import { editDevice } from "../lib/devices";
import { blank, passCount } from "../lib/progress";
import raw from "../content/courses.json";
import { catalog } from "../lib/schema";
const c = "cyber-safety:1";
test("The supplier sequence, independent backup and prior device review gate the communication plan", () => {
  let r = {
    ...blank,
    entries: {} as Record<string, string>,
    passed: [c + ":m3-6:controls"],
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
    r = editCommunication(r, c, id, { ...patch, review: "yes" });
    if (id === "verification") {
      assert.match(communication(r, c).issue(id), /supplier payment/);
      r.passed.push(c + ":m4-3:supplier");
    }
    assert.equal(communication(r, c).issue(id), "");
    r.passed.push(code(c, id));
  }
  assert.equal(sequence.length, 5);
  assert.equal(groups("verification").length, 5);
  assert.equal(groups("messages").length, 3);
  const duplicate = communication(
    editCommunication(r, c, "reporting", { "0-4": " example 0-0 " }),
    c,
  );
  assert.match(duplicate.issue("reporting"), /independent/);
  assert.equal(duplicate.passed("culture"), false);
  assert.equal(duplicate.passed("verification"), true);
  const revised = communication(
    editDevice(r, c, "controls", { "100-0": "New route" }),
    c,
  );
  assert.equal(revised.passed("pressure"), false);
  assert.equal(revised.passed("culture"), false);
  assert.equal(revised.get("culture", "0-0"), "Example 0-0");
  assert.equal(revised.get("culture", "review"), "");
});
test("Printable card treats learner fields as plain text", () => {
  const html = cardHtml([["Example", "<b>Placeholder & backup</b>"]]);
  assert.match(html, /&lt;b&gt;Placeholder &amp; backup&lt;\/b&gt;/);
  assert.doesNotMatch(html, /<b>Placeholder/);
  assert.match(html, /Content-Security-Policy/);
});
test("Module 4 gate requires eight of ten", () => {
  const gate = catalog
    .parse(raw)[2]
    .modules[4].lessons[4].blocks.find((b) => b.type === "series");
  assert.ok(gate?.type === "series" && gate.required);
  assert.equal(gate.questions.length, 10);
  assert.equal(passCount(gate.questions.length, gate.passPercent), 8);
});
