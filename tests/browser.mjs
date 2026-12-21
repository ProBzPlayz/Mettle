import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { strict as assert } from "node:assert";
const browser = await chromium.launch(
  process.env.CHROME === "1" ? { channel: "chrome" } : {},
);
const origin = process.env.TEST_URL || "http://127.0.0.1:3220";
const errors = [];
try {
  const context = await browser.newContext({ baseURL: origin });
  const p = await context.newPage();
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("404"))
      errors.push(m.text().slice(0, 200));
  });
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const text = (x) => p.getByText(x, { exact: true }).first();
  const lesson = "/learn/ai-workflows/m0-1";
  const routes = [
    "/",
    "/courses",
    "/courses/ai-workflows",
    "/courses/data-analysis",
    ...[1, 2, 3, 4, 5].map((n) => "/learn/data-analysis/m1-" + n),
    ...[1, 2, 3, 4].map((n) => "/learn/data-analysis/m0-" + n),
    "/courses/cyber-safety",
    "/courses/python",
    "/courses/project-operations",
    "/courses/digital-marketing",
    lesson,
    lesson.slice(0, -1) + "2",
    lesson.slice(0, -1) + "3",
    lesson.slice(0, -1) + "4",
    ...[1, 2, 3, 4, 5].map((n) => "/learn/ai-workflows/m8-" + n),
    ...[5, 6, 7, 9].flatMap((m) =>
      [1, 2, 3, 4, 5, 6].map((n) => "/learn/ai-workflows/m" + m + "-" + n),
    ),
    ...[2, 3, 4].flatMap((m) =>
      [1, 2, 3, 4, 5].map((n) => "/learn/ai-workflows/m" + m + "-" + n),
    ),
    ...[1, 2, 3, 4, 5].map((n) => "/learn/ai-workflows/m1-" + n),
    "/dashboard",
    "/resources",
    "/how-it-works",
    "/support",
    "/about",
    ...["terms", "accessibility", "cookies", "privacy", "disclaimer"].map(
      (x) => "/policies/" + x,
    ),
  ];
  for (const url of routes) {
    const response = await p.goto(url);
    assert.equal(response.status(), 200, url);
    assert.match(response.headers()["content-security-policy"], /nonce-/);
    await p.locator("h1").first().waitFor();
    for (const width of [320, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 900 });
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        )
      )
        errors.push("Overflow " + url + " " + width);
    }
    if (
      !url.startsWith("/policies") &&
      ![
        "/courses/python",
        "/courses/cyber-safety",
        "/courses/project-operations",
        "/courses/digital-marketing",
      ].includes(url)
    ) {
      const { violations } = await new AxeBuilder({ page: p })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      for (const v of violations)
        errors.push([url, v.id, v.nodes[0].target, v.nodes[0].failureSummary]);
    }
  }
  console.log("Route checks", errors);
  for (const url of [
    "/learn/data-analysis/m2-1",
    "/courses/missing",
    "/learn/ai-workflows/m9-7",
    "/policies/unknown",
  ])
    assert.equal((await p.goto(url)).status(), 404);
  await p.goto("/courses");
  await p.getByRole("searchbox").fill("Python");
  await text("1 course").waitFor();
  await p.getByRole("combobox").selectOption("In development");
  await btn("Clear search and filters").click();
  await p.locator("button.save").first().click();
  await p.goto("/dashboard");
  await p.locator("#saved .course").waitFor();
  await p.goto(lesson);
  assert.ok(await btn("Mark complete").isDisabled());
  await p.locator("#work-intention input").first().check();
  await btn("Check answer").click();
  await text("Select an answer for each question.").waitFor();
  await p.locator("#work-check input").first().check();
  await btn("Check answer").click();
  await text("Reconsider your choice.").waitFor();
  assert.ok(await btn("Mark complete").isDisabled());
  await btn("Try again").click();
  await p.locator("#work-check input").nth(1).check();
  await btn("Check answer").click();
  await text("That’s right.").waitFor();
  await btn("Mark complete").click();
  await text("Lesson complete").waitFor();
  await p.reload();
  await text("Lesson complete").waitFor();
  await btn("Hide outline").click();
  assert.ok(await p.locator(".sidebar").isHidden());
  assert.ok(await p.locator(".top").isVisible());
  await p.reload();
  await btn("Show outline").waitFor();
  await btn("Focus mode").click();
  assert.ok(await p.locator(".top").isHidden());
  await btn("Exit focus mode").click();
  await text("Next lesson").click();
  await btn("Show outline").click();
  await p.locator(".sidebar").waitFor();
  async function check(i) {
    await p.locator("#work-check input").nth(i).check();
    await p.locator("#work-check button").click();
    await p.locator("#work-check").getByText("That’s right.").waitFor();
  }
  async function series(seq, gate = false) {
    for (const [i, x] of seq.entries()) {
      await p.locator(".series input").nth(x).check();
      await btn(gate ? "Check response" : "Check classification").click();
      await btn(
        i === seq.length - 1
          ? "See results"
          : gate
            ? "Next question"
            : "Next project",
      ).click();
    }
  }
  async function fill(id) {
    const form = p.locator("#work-" + id);
    for (const box of await form.locator("textarea").all())
      if (!(await box.inputValue())) await box.fill("Fictional enquiry report");
    await form.locator("select").selectOption("Synthetic");
    await btn("Confirm " + id).click();
    await form.getByText("Confirmed", { exact: true }).first().waitFor();
  }
  await series([0, 1, 0, 2]);
  await check(2);
  const dl = p.waitForEvent("download");
  await btn("Download").click();
  assert.equal((await dl).suggestedFilename(), "boundary.pdf");
  await btn("Mark complete").click();
  await text("Next lesson").click();
  await p.locator("#work-area input").nth(6).check();
  await p.locator("#work-area textarea").fill("Organise fictional orders");
  await check(1);
  await fill("proposal");
  await btn("Mark complete").click();
  await text("Next lesson").click();
  await p.locator("#work-baseline").waitFor();
  assert.equal(
    await p.locator("#work-baseline textarea").nth(1).inputValue(),
    "Organise fictional orders",
  );
  await fill("baseline");
  await p.reload();
  await check(1);
  await btn("Confirm card").click();
  const exportCard = p.waitForEvent("download");
  await btn("Export card").click();
  assert.equal((await exportCard).suggestedFilename(), "card.txt");
  assert.ok(await btn("Mark complete").isDisabled());
  await series([0, 0, 2, 1, 0, 2], true);
  await text("5 of 6 correct").waitFor();
  assert.ok(await btn("Mark complete").isDisabled());
  await p.locator(".series button").click();
  await series([1, 0, 2, 1, 0, 2], true);
  await btn("Mark complete").click();
  await text("Module recap").waitFor();
  await p.reload();
  await text("Module recap").waitFor();
  await text("View capstone checklist").click();
  await p.locator("#project summary").click();
  await text("0 of 18").waitFor();
  await p.goto("/dashboard");
  await text("4 of 53").waitFor();
  await p.goto("/learn/ai-workflows/m1-1", { waitUntil: "networkidle" });
  await p
    .getByText("You can read ahead.", { exact: false })
    .waitFor({ state: "hidden" });
  async function match(cards) {
    for (const [i, n] of cards.entries())
      await p.locator(".sortRow select").nth(i).selectOption(String(n));
    await btn("Check matches").click();
    await p
      .getByText(cards.length + " of " + cards.length + " matched.", {
        exact: false,
      })
      .waitFor();
  }
  let current = 1;
  async function advance(answer) {
    await check(answer);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    await text("Next lesson").click();
    await p.waitForURL("**/m1-" + ++current);
    await p.locator(".lesson h1").waitFor();
  }
  await match([1, 3, 4, 5, 7, 6, 2, 0]);
  await advance(1);
  await match([2, 6, 0, 3]);
  await advance(1);
  await btn("Missing information").click();
  await p.locator("#work-summaries input").nth(1).check();
  await p.locator("#work-summaries button").click();
  await advance(2);
  await match([0, 3, 2, 4, 1]);
  await advance(1);
  await p
    .locator(".cardReview")
    .getByText("Organise fictional orders", { exact: false })
    .first()
    .waitFor();
  const steps = p.locator(".pathfinder li");
  await steps.nth(0).getByRole("button").last().click();
  assert.ok(await steps.nth(1).getByRole("button").first().isDisabled());
  for (let i = 0; i < 5; i++)
    await steps.nth(i).getByRole("button").first().click();
  await p
    .getByText("Ready for opportunity screening.", { exact: false })
    .waitFor();
  for (const field of await p.locator("#work-review textarea").all())
    await field.fill("Synthetic report");
  await p.reload();
  await btn("Fill empty fields from my answers").click();
  assert.equal(
    await p.locator("#work-control-note textarea").first().inputValue(),
    "Synthetic report",
  );
  await p.locator("#work-control-note textarea").last().fill("Unknown");
  await p.locator("#work-control-note select").selectOption("Redesign");
  await btn("Confirm control note").click();
  const file = p.waitForEvent("download");
  await btn("Export project").click();
  assert.equal((await file).suggestedFilename(), "project-control-note.txt");
  await check(2);
  await series([0, 0, 1, 2, 1, 1, 2, 2], true);
  await text("6 of 8 correct").waitFor();
  assert.ok(await btn("Mark complete").isDisabled());
  await p.locator(".series button").click();
  await series([0, 1, 1, 2, 1, 1, 2, 2], true);
  await text("7 of 8 correct").waitFor();
  await btn("Mark complete").click();
  await text("Module recap").waitFor();
  await p.reload();
  await text("Module recap").waitFor();
  await p.goto("/dashboard");
  await text("9 of 53").waitFor();
  await p.goto("/learn/ai-workflows/m2-1", { waitUntil: "networkidle" });
  async function populate(id) {
    for (const el of await p.locator("#work-" + id + " textarea").all())
      if (!(await el.inputValue()))
        await el.fill("Fictional daily routing with review");
  }
  async function go(n) {
    await check(1);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    await text("Next lesson").click();
    await p.waitForURL("**/m2-" + n);
  }
  await btn("Fill empty fields from my project").click();
  await populate("observations");
  await btn("Review candidates").click();
  await btn("Confirm observation board").click();
  await go(2);
  await btn("Fill empty fields from earlier work").click();
  await populate("task");
  await btn("Confirm task description").click();
  await go(3);
  await p
    .locator("#work-cases")
    .getByRole("button", { name: "Continue", exact: true })
    .click();
  for (let i = 0; i < 5; i++) {
    await populate("filters");
    const selects = p.locator("#work-filters select");
    await selects.first().selectOption(i === 0 ? "Unknown" : "Clear");
    if (!i)
      await p
        .getByText("Unknown is not a failure.", { exact: false })
        .waitFor();
    await selects.last().selectOption("Continue");
    if (i < 4) await btn("Next filter →").click();
  }
  await btn("Confirm five filters").click();
  await go(4);
  for (let i = 0; i < 6; i++) {
    await p
      .locator("#work-judgement")
      .getByRole("button", { name: i % 2 ? "Reject" : "Keep", exact: true })
      .click();
    await populate("judgement");
    await btn("Review my reason").click();
    await p.locator("#work-judgement select").selectOption("3");
    if (i < 5) await btn("Next proposal →").click();
  }
  await btn("Finish review").click();
  await go(5);
  for (let i = 0; i < 2; i++) {
    for (const sel of await p.locator("#work-ranking select").all())
      await sel.selectOption({ index: 1 });
    await populate("ranking");
    if (!i) await btn("Next option →").click();
  }
  await btn("Confirm comparison").click();
  await populate("record");
  await p.locator("#work-record select").selectOption({ index: 1 });
  assert.ok(await btn("Confirm decision record").isDisabled());
  await p.locator("#work-record select").selectOption("Redesign and rescreen");
  await btn("Confirm decision record").click();
  const record = p.waitForEvent("download");
  await btn("Export project record").click();
  const report = await (
    await import("node:fs/promises")
  ).readFile(await (await record).path(), "utf8");
  for (const term of [
    "Organise fictional orders",
    "Synthetic report",
    "Keep the current process manual",
    "Redesign and rescreen",
  ])
    assert.ok(report.includes(term), term);
  await check(1);
  await series([0, 2, 1, 2, 1, 1, 2, 0], true);
  await btn("Mark complete").click();
  await text("Module recap").waitFor();
  await p.reload();
  await text("Module recap").waitFor();
  await p.goto("/dashboard");
  await text("14 of 53").waitFor();
  await p.goto("/learn/ai-workflows/m3-1", { waitUntil: "networkidle" });
  async function mapNext(n, answer = 1) {
    await check(answer);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    await text("Next lesson").click();
    await p.waitForURL("**/m3-" + n);
  }
  await btn("Fill empty fields from my decision record").click();
  await populate("canvas");
  for (const sel of await p.locator("#work-canvas select").all())
    await sel.selectOption("Known");
  await p.locator("#work-canvas textarea").last().fill("");
  assert.ok(await btn("Confirm canvas").isDisabled());
  await p.locator("#work-canvas select").last().selectOption("Unknown");
  await btn("Confirm canvas").click();
  await mapNext(2);
  await match([0, 1, 2, 0, 1, 2]);
  await mapNext(3);
  await populate("contract");
  await p
    .locator("#work-contract textarea")
    .nth(11)
    .fill("Order number, Delivery date");
  await p.locator("#work-contract select").first().selectOption("Unclear");
  assert.ok(await btn("Confirm contract").isDisabled());
  await p.locator("#work-contract select").nth(1).selectOption("Source");
  await p.locator("#work-contract select").nth(2).selectOption("Unknown rule");
  await populate("contract");
  await btn("Confirm contract").click();
  await mapNext(4, 2);
  for (const i of [0, 1, 3, 4, 6])
    await p.locator("#work-controls input").nth(i).check();
  await p.locator("#work-controls button").click();
  await populate("review");
  await btn("Confirm review gate").click();
  await mapNext(5);
  await populate("exceptions");
  await btn("Confirm exception table").click();
  await populate("map");
  await p.locator("#work-map input").check();
  await btn("Confirm workflow map").click();
  const packageFile = p.waitForEvent("download");
  await btn("Download workflow package").click();
  const workflow = await (
    await import("node:fs/promises")
  ).readFile(await (await packageFile).path(), "utf8");
  for (const term of [
    "Redesign and rescreen",
    "Delivery date | Unknown rule",
    "Technical failure",
    "Manual fallback",
  ])
    assert.ok(workflow.includes(term), term);
  await check(1);
  await series([1, 2, 0, 0, 1, 1, 1, 1], true);
  await btn("Mark complete").click();
  await text("Module recap").waitFor();
  await p.reload();
  await text("Module recap").waitFor();
  await p.goto("/dashboard");
  await text("19 of 53").waitFor();
  await p.goto("/learn/ai-workflows/m4-1", { waitUntil: "networkidle" });
  async function instructionNext(n, answer = 1) {
    await check(answer);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    await text("Next lesson").click();
    await p.waitForURL("**/m4-" + n);
  }
  await instructionNext(2);
  for (const [i, v] of [
    "Remove",
    "Replace",
    "Keep",
    "Keep",
    "Remove",
    "Remove",
    "Keep",
  ].entries())
    await p.locator("#work-context select").nth(i).selectOption(v);
  await populate("context");
  await btn("Check context").click();
  await instructionNext(3);
  await btn("Fill empty fields from my workflow map").click();
  assert.equal(
    await p.locator("#work-format textarea").nth(1).inputValue(),
    "Order number, Delivery date",
  );
  await populate("format");
  await btn("Confirm output format").click();
  await instructionNext(4);
  await populate("examples");
  for (const [i, sel] of (
    await p.locator("#work-examples select").all()
  ).entries())
    await sel.selectOption(
      i === 0 ? "Normal" : i === 4 ? "Stop" : "Human review",
    );
  await btn("Confirm example set").click();
  await instructionNext(5, 0);
  await match([0, 1, 2, 3]);
  await btn("Fill empty fields from my earlier work").click();
  assert.ok(await btn("Confirm instruction").isDisabled());
  await populate("rules");
  await btn("Confirm instruction").click();
  await populate("package");
  await p.locator("#work-package input").check();
  await btn("Confirm instruction package").click();
  const finalFile = p.waitForEvent("download");
  await btn("Download project package · Modules 0–4").click();
  const finalReport = await (
    await import("node:fs/promises")
  ).readFile(await (await finalFile).path(), "utf8");
  for (const term of [
    "Module 3 · Workflow canvas",
    "Order number | Source",
    "Unacceptable output",
    "Technical-failure response",
  ])
    assert.ok(finalReport.includes(term), term);
  await series([1, 0, 1, 1, 1, 0, 1, 1], true);
  await btn("Mark complete").click();
  await text("Module recap").waitFor();
  await p.reload();
  await text("Module recap").waitFor();
  await p.goto("/dashboard");
  await text("24 of 53").waitFor();
  await p.goto("/learn/ai-workflows/m5-1", { waitUntil: "networkidle" });
  async function prototypeNext(n) {
    await check(1);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    await text("Next lesson").click();
    await p.waitForURL("**/m5-" + n);
  }
  await populate("path");
  await p.locator("#work-path select").selectOption({ index: 1 });
  await btn("Confirm path decision").click();
  await prototypeNext(2);
  await btn("Reuse empty fields from Module 4 examples").click();
  await populate("dataset");
  await p.locator("#work-dataset select").selectOption("Synthetic");
  for (const el of await p.locator("#work-dataset input").all())
    await el.check();
  await btn("Confirm practice dataset").click();
  await prototypeNext(3);
  for (let i = 0; i < 3; i++) await btn("Next stage").click();
  await btn("Replay").click();
  await p.locator("#work-run select").selectOption("CASE-002");
  await btn("Load case input for trimming").click();
  await populate("run");
  await p
    .locator("#work-run textarea")
    .last()
    .fill("Original draft for review");
  await p.locator("#work-run input").first().check();
  await btn("Capture original output").click();
  await p.locator("#work-run select").last().selectOption("Corrected");
  await populate("run");
  assert.ok(await btn("Confirm first step").isDisabled());
  await p.locator("#work-run input").last().check();
  await btn("Confirm first step").click();
  await prototypeNext(4);
  await btn("Add connection").click();
  await populate("links");
  await btn("Confirm connections").click();
  await prototypeNext(5);
  await populate("log");
  for (const [i, el] of (await p.locator("#work-log select").all()).entries())
    await el.selectOption(i ? "Yes" : "No");
  await btn("Confirm prototype log").click();
  await prototypeNext(6);
  const gateRows = p.locator("#work-review select");
  for (let i = 0; i < 12; i++)
    await gateRows
      .nth(i)
      .selectOption(
        i === 0 ? "Needs revision" : i === 1 ? "Not applicable" : "Pass",
      );
  await populate("review");
  await gateRows.nth(12).selectOption("Ready for testing");
  await gateRows.last().selectOption("Yes");
  assert.ok(await btn("Confirm review gate").isDisabled());
  await gateRows.nth(12).selectOption("Redesign before testing");
  await gateRows.last().selectOption("No");
  await btn("Confirm review gate").click();
  await populate("project");
  await p.locator("#work-project input").check();
  await btn("Confirm prototype package").click();
  const protoFile = p.waitForEvent("download");
  await btn("Download project package · Modules 0–5").click();
  const protoReport = await (
    await import("node:fs/promises")
  ).readFile(await (await protoFile).path(), "utf8");
  for (const term of [
    "Original draft for review",
    "CASE-005",
    "Redesign before testing",
    "Module 4 · Structured instruction package",
  ])
    assert.ok(protoReport.includes(term), term);
  await series([1, 0, 1, 0, 0, 0, 1, 1], true);
  await btn("Mark complete").click();
  await text("Module recap").waitFor();
  await p.reload();
  await text("Module recap").waitFor();
  await p.goto("/dashboard");
  await text("30 of 53").waitFor();
  await p.goto("/learn/ai-workflows/m6-1", { waitUntil: "networkidle" });
  async function reliabilityNext(n) {
    await check(1);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    await text("Next lesson").click();
    await p.waitForURL("**/m6-" + n);
  }
  async function openCases(id) {
    for (const el of await p.locator("#work-" + id + " .relCase").all())
      if ((await el.getAttribute("open")) === null)
        await el.locator("summary").click();
  }
  const testSet = p.locator("#work-cases");
  await testSet.locator("select").selectOption("Fictional walkthrough");
  await btn("Fill empty case IDs").click();
  await openCases("cases");
  await populate("cases");
  assert.ok(await btn("Lock expectations").isDisabled());
  await testSet.locator("input").check();
  await btn("Lock expectations").click();
  await openCases("cases");
  await populate("cases");
  for (const [i, el] of (await testSet.locator("select").all()).entries())
    await el.selectOption(i === 7 ? "Critical failure" : "Pass");
  await btn("Confirm test set").click();
  await reliabilityNext(2);
  for (const [i, el] of (
    await p.locator("#work-accuracy select").all()
  ).entries())
    await el.selectOption({ index: i + 1 });
  await populate("accuracy");
  await btn("Check annotations").click();
  await reliabilityNext(3);
  for (const el of await p.locator("#work-consistency select").all())
    await el.selectOption("Yes");
  await populate("consistency");
  await btn("Confirm consistency test").click();
  await reliabilityNext(4);
  async function scenario(n) {
    await p.locator("#work-scenario input").nth(n).check();
    await p.locator("#work-scenario button").click();
  }
  await scenario(1);
  for (const [i, el] of (
    await p.locator("#work-boundaries .stack > label:first-child select").all()
  ).entries())
    await el.selectOption({ index: i + 1 });
  for (const el of await p.locator("#work-boundaries .mapGrid select").all())
    await el.selectOption("No");
  await populate("boundaries");
  await btn("Confirm boundary tests").click();
  await reliabilityNext(5);
  await openCases("criteria");
  await populate("criteria");
  for (const [i, el] of (
    await p.locator("#work-criteria select").all()
  ).entries())
    await el.selectOption(i % 2 ? "Pass" : "Critical");
  await btn("Confirm acceptance criteria").click();
  await reliabilityNext(6);
  await scenario(2);
  await populate("report");
  await p.locator("#work-report select").selectOption({ index: 1 });
  await p.locator("#work-report input").check();
  assert.ok(await btn("Confirm reliability report").isDisabled());
  await p.locator("#work-report select").selectOption("pause");
  await p.locator("#work-report input").check();
  await btn("Confirm reliability report").click();
  const reliabilityFile = p.waitForEvent("download");
  await btn("Download project package · Modules 0–6").click();
  const report6 = await (
    await import("node:fs/promises")
  ).readFile(await (await reliabilityFile).path(), "utf8");
  for (const term of [
    "Module 5 · Safe prototype",
    "Fictional walkthrough",
    "Critical failure recorded — Yes",
    "Decision — pause",
  ])
    assert.ok(report6.includes(term), term);
  await series([1, 1, 1, 1, 1, 1, 0, 1], true);
  await btn("Mark complete").click();
  await text("Module recap").waitFor();
  await p.reload();
  await text("Module recap").waitFor();
  await p.goto("/dashboard");
  await text("36 of 53").waitFor();
  await p.goto("/learn/ai-workflows/m7-1", { waitUntil: "networkidle" });
  async function operationNext(n, answer = 1) {
    await check(answer);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    await text("Next lesson").click();
    await p.waitForURL("**/m7-" + n);
  }
  for (const [i, el] of (
    await p.locator("#work-minimise select").all()
  ).entries()) {
    const row = Math.floor(i / 4);
    await el.selectOption({ index: i % 4 === 0 ? row + 1 : row < 2 ? 1 : 2 });
  }
  await populate("minimise");
  await btn("Check classifications").click();
  await operationNext(2);
  await btn("Add service").click();
  await populate("access");
  await btn("Confirm access review").click();
  await operationNext(3);
  for (const i of [0, 2, 3, 4])
    await p.locator("#work-scenario input").nth(i).check();
  await p.locator("#work-scenario button").click();
  await operationNext(4, 2);
  for (const [i, el] of (
    await p.locator("#work-rights select").all()
  ).entries())
    await el.selectOption({ index: [1, 2, 3, 2, 4][i] });
  await populate("rights");
  await btn("Check source decisions").click();
  await operationNext(5);
  await scenario(1);
  await btn("Reuse earlier roles in empty fields").click();
  await populate("fairness");
  await btn("Confirm fairness review").click();
  await operationNext(6);
  await scenario(2);
  for (const [i, el] of (
    await p.locator("#work-values select").all()
  ).entries())
    await el.selectOption(["No", "No", "No", "Yes", "Proceed"][i]);
  await populate("values");
  assert.ok(await btn("Confirm operating decision").isDisabled());
  await p.locator("#work-values select").last().selectOption("Escalate");
  await btn("Confirm operating decision").click();
  await populate("plan");
  await p.locator("#work-plan input").check();
  await btn("Confirm operating plan").click();
  const planFile = p.waitForEvent("download");
  await btn("Download project package · Modules 0–7").click();
  const planReport = await (
    await import("node:fs/promises")
  ).readFile(await (await planFile).path(), "utf8");
  for (const term of [
    "Module 6 · Test and reliability report",
    "Module 7 · Responsible-use",
    "Final Module 7 status — Escalate",
    "Potential unequal outcome",
  ])
    assert.ok(planReport.includes(term), term);
  await series([1, 1, 1, 1, 1, 1, 2, 2], true);
  await btn("Mark complete").click();
  await text("Module recap").waitFor();
  await p.reload();
  await text("Module recap").waitFor();
  await p.goto("/dashboard");
  await text("42 of 53").waitFor();
  await p.goto("/learn/ai-workflows/m8-1", { waitUntil: "networkidle" });
  async function valueNext(n) {
    await check(1);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    await text("Next lesson").click();
    await p.waitForURL("**/m8-" + n);
  }
  const numbers = async (id, values) => {
    for (const [i, v] of values.entries())
      await p
        .locator("#work-" + id + " input[type=number]")
        .nth(i)
        .fill(String(v));
  };
  await populate("baseline");
  await numbers("baseline", [20, 160, 3, 4]);
  for (const el of await p.locator("#work-baseline select").all())
    await el.selectOption("Observed");
  await p.locator("#work-baseline select").last().selectOption("Estimated");
  assert.ok(await btn("Confirm baseline").isDisabled());
  await populate("baseline");
  await text("Calculated average · 8 min/case").waitFor();
  await btn("Confirm baseline").click();
  await valueNext(2);
  await btn("Use baseline average for active time").click();
  await openCases("measures");
  await populate("measures");
  await btn("Confirm measurement plan").click();
  await valueNext(3);
  await numbers(
    "effort",
    [20, 40, 40, 60, 20, 40, 40, 0, 5, 0, 0, 20, 20, 20, 20, 0, 0],
  );
  await p.locator("#work-effort select").first().selectOption("Observed");
  await p.locator("#work-effort select").last().selectOption("Pass");
  await text("Difference · 1.75 min/case").waitFor();
  await text("Change · 21.875%").waitFor();
  await populate("effort");
  await btn("Confirm comparison").click();
  await valueNext(4);
  await btn("Reuse earlier roles and fallback").click();
  await populate("training");
  await btn("Confirm training plan").click();
  await valueNext(5);
  await populate("memo");
  await p.locator("#work-memo select").selectOption("Adopt within scope");
  await p.locator("#work-memo input").check();
  assert.ok(await btn("Confirm decision memo").isDisabled());
  await p.locator("#work-memo select").selectOption("Pause");
  await p.locator("#work-memo input").check();
  await btn("Confirm decision memo").click();
  for (const button of [
    "Download decision memo",
    "Download project package · Modules 0–8",
  ]) {
    const download8 = p.waitForEvent("download");
    await btn(button).click();
    const report8 = await (
      await import("node:fs/promises")
    ).readFile(await (await download8).path(), "utf8");
    for (const term of [
      "Module 8 · Adoption decision memo",
      "1.75 min/case",
      "21.875%",
      "Escalate",
      "Pause",
    ])
      assert.ok(report8.includes(term), term);
    if (button.includes("package"))
      assert.ok(report8.includes("Module 7 · Responsible-use"));
  }
  await check(2);
  await series([1, 1, 1, 0, 1, 1, 0, 2], true);
  await btn("Mark complete").click();
  await text("Module recap").waitFor();
  await p.reload();
  await text("Module recap").waitFor();
  await p.goto("/dashboard");
  await text("47 of 53").waitFor();
  await p.goto("/learn/ai-workflows/m9-1", { waitUntil: "networkidle" });
  async function capNext(n, answer = 1) {
    await check(answer);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    await text("Next lesson").click();
    await p.waitForURL("**/m9-" + n);
  }
  const readiness = p.locator("#work-readiness select");
  await readiness.first().selectOption("Not yet");
  assert.ok(await btn("Confirm readiness").isDisabled());
  for (const el of await readiness.all()) await el.selectOption("Yes");
  await btn("Confirm readiness").click();
  await capNext(2);
  await btn("Fill empty fields from earlier work").click();
  await populate("opportunity");
  await btn("Confirm opportunity case").click();
  await capNext(3, 2);
  await btn("Fill empty fields from earlier work").click();
  await populate("design");
  for (const el of await p.locator("#work-design select").all())
    await el.selectOption("Yes");
  await btn("Confirm workflow design").click();
  await capNext(4);
  await btn("Fill empty fields from earlier work").click();
  await openCases("evidence");
  await populate("evidence");
  for (const el of await p.locator("#work-evidence select").all())
    await el.selectOption({ index: 1 });
  assert.ok(await btn("Confirm test evidence").isDisabled());
  await p.locator("#work-evidence select").last().selectOption("Paused");
  await btn("Confirm test evidence").click();
  await capNext(5);
  await openCases("controls");
  await populate("controls");
  for (const el of await p.locator("#work-controls select").all())
    await el.selectOption("Confirmed");
  await btn("Confirm control review").click();
  await capNext(6);
  await btn("Start timer").click();
  await btn("Next cue →").click();
  await btn("Pause timer").click();
  await populate("rehearsal");
  await p.locator("#work-rehearsal input").check();
  await btn("Confirm rehearsal").click();
  await populate("portfolio");
  await p
    .locator("#work-portfolio textarea")
    .first()
    .fill("Practice <strong>only</strong>");
  await text("18 of 18 sections have evidence.").waitFor();
  for (const el of await p.locator("#work-portfolio input").all())
    await el.check();
  await btn("Confirm portfolio").click();
  for (const button of ["Download portfolio", "Download plain text"]) {
    const file9 = p.waitForEvent("download");
    await btn(button).click();
    const report9 = await (
      await import("node:fs/promises")
    ).readFile(await (await file9).path(), "utf8");
    assert.ok(report9.includes("Pause"));
    assert.ok(report9.includes("Source or reference notes"));
    if (button === "Download portfolio") {
      assert.equal(report9.split("<section id=").length, 19);
      assert.ok(report9.includes("&lt;strong&gt;only"));
    }
  }
  await series([1, 2, 1, 1, 1, 2, 1, 1], true);
  await btn("Mark complete").click();
  await text("Module recap").waitFor();
  await p.reload();
  await text("Module recap").waitFor();
  await p.goto("/dashboard");
  await text("53 of 53").waitFor();
  await text("Course complete").waitFor();
  await p.goto("/learn/data-analysis/m0-1", { waitUntil: "networkidle" });
  async function finishData(n, answer) {
    await check(answer);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (n < 4) {
      await text("Next lesson").click();
      await p.waitForURL("**/data-analysis/m0-" + (n + 1));
    }
  }
  await p.locator(".analysisChart button").last().click();
  await p.getByText(/The remaining 48 may/).waitFor();
  await match([0, 1, 2, 3, 0, 2]);
  await finishData(1, 2);
  await scenario(2);
  await finishData(2, 2);
  await p.locator("#work-topic select").selectOption({ index: 1 });
  await populate("topic");
  await p.locator("#work-topic input").check();
  await btn("Confirm topic").click();
  await finishData(3, 1);
  await btn("Use topic answers in blank baseline fields").click();
  await populate("setup");
  await p.locator("#work-setup select").selectOption("Synthetic");
  await p.locator("#work-setup input").check();
  await btn("Confirm baseline").click();
  await text("Use distinct names for the original and working copy.").waitFor();
  await p
    .getByPlaceholder("synthetic_enquiries_working_v01.csv")
    .fill("working.csv");
  await btn("Confirm baseline").click();
  await text("Confirmed in this browser.").waitFor();
  const [notesFile] = await Promise.all([
    p.waitForEvent("download"),
    btn("Export project notes").click(),
  ]);
  assert.match(
    (await import("node:fs")).readFileSync(await notesFile.path(), "utf8"),
    /Synthetic service enquiries by month and category[\s\S]*working.csv/,
  );
  await series([0, 1, 2, 0, 0, 0, 0, 1], true);
  await finishData(4, 2);
  await p.goto("/dashboard");
  await text("4 of 9").waitFor();
  await p.goto("/learn/data-analysis/m1-1", { waitUntil: "networkidle" });
  await match([0, 2, 3, 4, 1]);
  for (const [i, answer] of [1, 1, 1, 0, 1].entries()) {
    if (i) {
      const id = ["", "audience", "rewrite", "measures", "brief"][i];
      if (i === 1 || i === 4)
        await btn("Use earlier answers in blank fields").click();
      if (i === 3) {
        await p.locator(".frame input").press("End");
        await text("30 ÷ 100 = 30%").waitFor();
      }
      await populate(id);
      await p.locator("#work-" + id + " input").check();
      await p.locator("#work-" + id + " button.btn").click();
      await text("Confirmed in this browser.").waitFor();
      if (i === 4) {
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          btn("Export brief").click(),
        ]);
        assert.match(
          (await import("node:fs")).readFileSync(await file.path(), "utf8"),
          /Synthetic service enquiries[\s\S]*What will this analysis NOT claim/,
        );
        await series([0, 1, 0, 2, 0, 1, 1, 1], true);
      }
    }
    await check(answer);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 4) {
      await text("Next lesson").click();
      await p.waitForURL("**/data-analysis/m1-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("9 of 9").waitFor();
  await text("53 of 53").waitFor();
  await text("Available lessons complete").waitFor();
  await btn("Clear local data").click();
  await btn("Yes, clear data").click();
  await text("0 of 53").waitFor();
  assert.equal(
    await p.evaluate(() => localStorage.getItem("mettle.preview.1")),
    null,
  );
  await p.setViewportSize({ width: 375, height: 812 });
  await p.goto("/");
  await p.keyboard.press("Tab");
  assert.equal(
    await p.evaluate(() => document.activeElement.innerText),
    "Skip to content",
  );
  await btn("Open menu").click();
  await p.keyboard.press("Escape");
  await btn("Open menu").waitFor();
  await p.goto(lesson);
  await btn("Course outline").click();
  await p.locator(".sidebar").waitFor();
  assert.deepEqual(errors, []);
  console.log("Passed", routes.length, "routes and learner flow");
} finally {
  await browser.close();
}
