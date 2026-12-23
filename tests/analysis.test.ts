import {
  capData,
  catalogReview,
  editCap,
  groups,
  key,
  risks,
  stages,
} from "../lib/capstone";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { editFrame } from "../lib/framing";
import {
  changeInspection,
  inspectionData,
  countsError,
} from "../lib/inspection";
import { editPrep, preparation } from "../lib/preparation";
import {
  editFindings,
  findingsData,
  stats,
  pct,
  parseValues,
} from "../lib/findings";
import { editComparison, comparisonData, changes } from "../lib/comparison";
import { editChart, charts, parsePoints } from "../lib/charts";
import { decisionData, editDecision } from "../lib/decision";
import { editLimit, limitsData } from "../lib/limits";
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
test("Data analysis opens independently with ten available modules", () => {
  assert.equal(data.modules.length, 10);
  assert.equal(data.modules.flatMap((m) => m.lessons).length, 53);
  assert.equal(data.capstone?.requirements.length, 16);
  assert.equal(data.capstone?.rubric.length, 7);
  assert.equal(data.modules[0].prerequisite, undefined);
  assert.deepEqual(
    available(data).map((l) => l.id),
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
      "m4-6",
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
      "m6-5",
      "m7-1",
      "m7-2",
      "m7-3",
      "m7-4",
      "m7-5",
      "m8-1",
      "m8-2",
      "m8-3",
      "m8-4",
      "m8-5",
      "m9-1",
      "m9-2",
      "m9-3",
      "m9-4",
      "m9-5",
      "m9-6",
    ],
  );
  const r = {
    ...blank,
    done: available(data).map((l) => lessonKey(data, l)),
    passed: available(data).flatMap((l) =>
      requiredIds(l).map((id) => lessonKey(data, l) + ":" + id),
    ),
  };
  assert.equal(summary(ai, r).count, 0);
  assert.equal(summary(data, r).modules, 10);
  assert.equal(summary(data, r).complete, true);
  assert.deepEqual(data.capstone, catalogReview);
  const changedAudit = editCap(r, keyOf(data), "audit", { "0": "Revision" });
  assert.equal(summary(data, changedAudit).complete, false);
  assert.equal(summary(data, changedAudit).count, 49);
  assert.equal(capData(changedAudit, keyOf(data)).passed("assembly"), true);
  assert.equal(capData(changedAudit, keyOf(data)).passed("package"), false);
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
  const changed = changeInspection(r, keyOf(data), "coverage", {
    "1": "Revised",
  });
  assert.equal(summary(data, changed).count, 12);
  assert.equal(inspectionData(changed, keyOf(data)).passed("report"), false);
  assert.equal(inspectionData(frame, keyOf(data)).passed("source"), false);
  const prepared = editPrep(r, keyOf(data), "derive", {
    "d0-1": "Extract month",
  });
  assert.equal(summary(data, prepared).count, 17);
  assert.equal(preparation(prepared, keyOf(data)).passed("validate"), false);
  assert.equal(preparation(changed, keyOf(data)).passed("log"), false);
  const results = editFindings(r, keyOf(data), "distribution", {
    field0: "Changed",
  });
  assert.equal(summary(data, results).count, 24);
  assert.equal(findingsData(prepared, keyOf(data)).passed("findings"), false);
  const compared = editComparison(r, keyOf(data), "definition", {
    d0: "Changed",
  });
  assert.equal(summary(data, compared).count, 30);
  assert.equal(
    comparisonData(results, keyOf(data)).passed("comparison"),
    false,
  );
  const charted = editChart(r, keyOf(data), "quality", {
    "q0-0": "Needs revision",
  });
  assert.equal(summary(data, charted).count, 35);
  assert.equal(charts(compared, keyOf(data)).passed("dashboard"), false);
  const revisedScope = editLimit(r, keyOf(data), "scope", { s0: "Changed" });
  assert.equal(summary(data, revisedScope).count, 39);
  const c = keyOf(data);
  assert.equal(decisionData(revisedScope, c).passed("choice"), false);
  const changedFinding = editDecision(
    { ...r, entries: { [c + ":m8-5:handover:1"]: "Keep draft" } },
    c,
    "evidence",
    { "F1-0": "New" },
  );
  assert.equal(summary(data, changedFinding).count, 43);
  assert.equal(capData(changedFinding, c).passed("charter"), false);
  assert.equal(decisionData(changedFinding, c).passed("handover"), false);
  assert.equal(
    decisionData(changedFinding, c).get("handover", "1"),
    "Keep draft",
  );
  assert.equal(limitsData(charted, keyOf(data)).passed("limits"), false);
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

test("Inspection copy matches all findings in the example report", () => {
  const rows = readFileSync(
    "public/resources/synthetic_enquiries_v01.csv",
    "utf8",
  )
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((row) => row.split(","));
  assert.equal(rows.length, 120);
  assert.ok(rows.every((r) => r.length === 6));
  assert.deepEqual(
    ["01", "02", "03"].map(
      (m) => rows.filter((r) => r[1].slice(5, 7) === m).length,
    ),
    [48, 24, 48],
  );
  assert.equal(rows.filter((r) => !r[2]).length, 4);
  assert.equal(new Set(rows.map((r) => r[0])).size, 119);
  assert.equal(rows.filter((r) => r[0] === "E-087").length, 2);
  assert.ok(
    rows.some((r) => r[2] === "Technical") &&
      rows.some((r) => r[2] === "technical"),
  );
  assert.equal(rows.filter((r) => Number(r[4]) < 0).length, 1);
});
test("Field inspection counts blanks separately and allows fully missing fields", () => {
  assert.equal(countsError(["120", "116", "4", "4"]), "");
  assert.equal(countsError(["120", "0", "120", "0"]), "");
  for (const counts of [
    ["120", "116", "3", "4"],
    ["10", "1", "9", "3"],
    ["5", "5", "0", "0"],
    ["10", "11", "-1", "2"],
  ])
    assert.ok(countsError(counts));
});

test("Working copy preserves the inspected original", () => {
  assert.deepEqual(
    readFileSync("public/resources/synthetic_enquiries_v01.csv"),
    readFileSync("public/resources/synthetic_enquiries_working_v01.csv"),
  );
});
test("Preparation distinguishes observed zero and unknown values and detects lost rows", () => {
  const c = keyOf(data),
    start = preparation(blank, c);
  const examples = editPrep(blank, c, "blanks", {
    "b2-0": "Zero",
    "b2-1": "Keep the verified zero",
    "b4-0": "Unknown",
    "b4-1": "Keep the verified zero",
  });
  assert.equal(preparation(examples, c).classify(2), "");
  assert.match(preparation(examples, c).classify(4), /investigate/i);
  const input = Object.fromEntries(
    start
      .groups("validate")
      .flatMap((g) => g.items.map((x) => [x.key, x.choices?.[0] || "0"])),
  );
  const mismatch = editPrep(blank, c, "validate", {
    ...input,
    "v0-0": "70",
    "v0-1": "68",
  });
  assert.match(preparation(mismatch, c).validate("validate"), /difference/);
  assert.equal(
    preparation(
      editPrep(mismatch, c, "validate", { "v0-2": "-2" }),
      c,
    ).validate("validate"),
    "",
  );
});

test("Descriptive calculations retain denominators, missingness and spread", () => {
  assert.equal(pct(50, 90), "55.6%");
  assert.equal(pct(50, 100), "50.0%");
  assert.equal(pct(0, 0), "—");
  assert.deepEqual(parseValues("1,,3"), []);
  assert.deepEqual(parseValues("0, -3.5, 11"), [0, -3.5, 11]);
  assert.deepEqual(stats([45, 8, 9, 10, 11]), {
    count: 5,
    min: 8,
    max: 45,
    range: 37,
    mean: 16.6,
    median: 10,
    p90: 45,
  });
  assert.equal(stats([3, 5, 7, 9]).median, 6);
  assert.deepEqual(
    [
      [8, 9, 10, 10, 11],
      [4, 7, 10, 13, 14],
    ].map((a) => {
      const x = stats(a);
      return [x.mean, x.median, x.range];
    }),
    [
      [9.6, 10, 3],
      [9.6, 10, 10],
    ],
  );
});
test("Requests per operating day use the period base and reject zero exposure", () => {
  const c = keyOf(data);
  const r = editFindings(blank, c, "periods", {
    "r0-1": "100",
    "r0-2": "20",
    "r1-1": "70",
    "r1-2": "10",
  });
  assert.deepEqual(
    findingsData(r, c)
      .table("periods")
      .slice(1)
      .map((a) => a[3]),
    ["5", "7"],
  );
  assert.deepEqual(
    findingsData(editFindings(r, c, "periods", { "r1-2": "0" }), c).table(
      "periods",
    ),
    [],
  );
});

test("Comparison changes distinguish points, signed differences and undefined baselines", () => {
  assert.deepEqual(changes(5, 8), { delta: 3, relative: 60 });
  assert.deepEqual(changes(30, 24), { delta: -6, relative: -20 });
  assert.deepEqual(changes(0, 15), { delta: 15, relative: null });
  assert.equal(changes(0.1, 0.3).delta, 0.2);
});
test("Comparison rates handle unequal groups and reject impossible proportions", () => {
  const c = keyOf(data);
  const r = editComparison(blank, c, "rates", {
    A0: "100",
    A1: "12",
    B0: "300",
    B1: "24",
    third: "yes",
    C0: "0",
    C1: "0",
  });
  assert.deepEqual(
    comparisonData(r, c)
      .rates()
      .map((x) => x.rate),
    [12, 8, null],
  );
  assert.equal(
    comparisonData(editComparison(r, c, "rates", { A1: "101" }), c).rates()[0]
      .rate,
    null,
  );
});

test("Panel values distinguish gaps, measured zero and display precision", () => {
  const rows = parsePoints("Jan | 0\nFeb | NA\nMar | 8.250");
  assert.deepEqual(
    rows.map((x) => x.value),
    [0, null, 8.25],
  );
  assert.equal(rows[2].raw, "8.250");
  for (const raw of ["Jan | 4\nJan | 8", "Feb | ", "X | NaN", "Name | 4 | 5"])
    assert.deepEqual(parsePoints(raw), []);
});
test("Removing a third dashboard panel keeps the draft out of the export", () => {
  const c = keyOf(data);
  const r = editChart(blank, c, "dashboard", {
    third: "yes",
    "p2-0": "Hidden context",
  });
  assert.equal(charts(r, c).panels.length, 3);
  const d = charts(editChart(r, c, "dashboard", { third: "" }), c);
  assert.equal(d.panels.length, 2);
  assert.ok(!d.notes(["dashboard"]).includes("Hidden context"));
  assert.equal(d.get("dashboard", "p2-0"), "Hidden context");
});

test("High-impact or uncertain use requires escalation before review confirmation", () => {
  const c = keyOf(data);
  const answers = Object.fromEntries(
    limitsData(blank, c)
      .groups("fairness")
      .flatMap((g) =>
        g.items.map((x) => [x.key, x.options?.[0] || "Fictional example"]),
      ),
  );
  for (const f10 of ["Yes", "Uncertain"]) {
    const r = editLimit(blank, c, "fairness", { ...answers, f10 });
    assert.match(limitsData(r, c).validate("fairness"), /qualified/);
    assert.equal(
      limitsData(
        editLimit(r, c, "fairness", { f13: "Escalate or stop" }),
        c,
      ).validate("fairness"),
      "",
    );
  }
  assert.match(
    limitsData(
      editLimit(blank, c, "fairness", { ...answers, f9: "Yes" }),
      c,
    ).validate("fairness"),
    /title/,
  );
});
test("Omitted limitations stay out of the private export while retaining drafts", () => {
  const c = keyOf(data);
  const draft = editLimit(blank, c, "limits", {
    count: "2",
    "l2-1": "Excluded text",
    note0: "Trial.",
    note1: "Result.",
  });
  const d = limitsData(editLimit(draft, c, "limits", { count: "1" }), c);
  assert.equal(d.get("limits", "l2-1"), "Excluded text");
  assert.ok(!d.review(["limits"]).includes("Excluded text"));
  assert.equal(d.note(), "Trial. Result.");
});

test("Final submission requires the quiz, safe-data consistency and all six risk reviews", () => {
  const c = keyOf(data),
    state = {
      ...blank,
      passed: [
        c + ":m8-5:handover",
        ...stages.slice(0, 5).map((id) => key(c, id)),
      ],
    };
  const start = editCap(state, c, "package", {
    ...Object.fromEntries(
      groups("package").flatMap((g) => g.items.map((x) => [x.key, "Sample"])),
    ),
    3: "Synthetic",
    review: "yes",
  });
  start.entries[key(c, "charter") + ":9"] = "Synthetic";
  const issue = () => capData(start, c).issue("package");
  assert.match(issue(), /8 of 10/);
  start.passed.push(c + ":m9-6:gate");
  assert.match(issue(), /critical/);
  risks.forEach(
    (_, i) => (start.entries[key(c, "package") + ":risk" + i] = "Clear"),
  );
  assert.equal(issue(), "");
  start.entries[key(c, "package") + ":3"] = "Permitted public";
  assert.match(issue(), /README/);
  const revision = editCap(start, c, "package", { r0: "New reflection" });
  assert.equal(capData(revision, c).get("package", "risk0"), "");
  assert.equal(capData(revision, c).get("package", "review"), "");
});

test("Assembly requires checked evidence while the decision and reflection can still be drafts", () => {
  const c = keyOf(data);
  const state = editCap(
    { ...blank, passed: [c + ":m8-5:handover", key(c, "charter")] },
    c,
    "assembly",
    {
      ...Object.fromEntries(
        groups("assembly").flatMap((g, i) =>
          g.items.map((x) => [
            x.key,
            x.key.endsWith("-0")
              ? i >= 14
                ? "Drafted"
                : "Checked"
              : "Reference",
          ]),
        ),
      ),
      review: "yes",
    },
  );
  assert.equal(capData(state, c).issue("assembly"), "");
  state.entries[key(c, "assembly") + ":5-0"] = "Drafted";
  assert.match(capData(state, c).issue("assembly"), /Data-quality report/);
});
