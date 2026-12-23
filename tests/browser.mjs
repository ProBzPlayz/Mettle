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
    ...[1, 2, 3, 4, 5, 6].map((n) => "/learn/data-analysis/m9-" + n),
    ...[1, 2, 3, 4, 5].map((n) => "/learn/data-analysis/m8-" + n),
    ...[1, 2, 3, 4, 5].map((n) => "/learn/data-analysis/m7-" + n),
    ...[1, 2, 3, 4, 5].map((n) => "/learn/data-analysis/m6-" + n),
    ...[1, 2, 3, 4, 5, 6].map((n) => "/learn/data-analysis/m5-" + n),
    ...[1, 2, 3, 4, 5, 6].map((n) => "/learn/data-analysis/m4-" + n),
    ...[1, 2, 3, 4, 5, 6].map((n) => "/learn/data-analysis/m3-" + n),
    ...[1, 2, 3, 4, 5].map((n) => "/learn/data-analysis/m2-" + n),
    ...[1, 2, 3, 4, 5].map((n) => "/learn/data-analysis/m1-" + n),
    ...[1, 2, 3, 4].map((n) => "/learn/data-analysis/m0-" + n),
    "/courses/cyber-safety",
    ...[1, 2, 3, 4, 5].map((n) => "/learn/cyber-safety/m6-" + n),
    ...[1,2,3,4,5].map(n=>"/learn/cyber-safety/m7-"+n),
    ...[1, 2, 3, 4, 5, 6].map((n) => "/learn/cyber-safety/m5-" + n),
    ...[1, 2, 3, 4, 5].map((n) => "/learn/cyber-safety/m4-" + n),
    ...[1, 2, 3, 4, 5, 6].map((n) => "/learn/cyber-safety/m3-" + n),
    ...[1, 2, 3, 4, 5, 6].map((n) => "/learn/cyber-safety/m2-" + n),
    ...[1, 2, 3, 4, 5].map((n) => "/learn/cyber-safety/m1-" + n),
    ...[1, 2, 3, 4].map((n) => "/learn/cyber-safety/m0-" + n),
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
    "/learn/data-analysis/m9-7",
    "/learn/cyber-safety/m8-1",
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
  await text("4 of 53").waitFor();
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
  await text("9 of 53").waitFor();
  await p.goto("/learn/data-analysis/m2-1", { waitUntil: "networkidle" });
  await match([0, 3, 2, 4]);
  for (const [i, id] of [
    "structure",
    "source",
    "inspection",
    "coverage",
    "report",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (i === 2) {
      await p.locator(".inspect button").nth(1).click();
      assert.equal(await p.locator(".inspect tbody tr").count(), 2);
    }
    if (i === 3) await scenario(2);
    if (i === 4) {
      await panel.locator("select").selectOption("Unsuitable");
      await panel.getByLabel("Rows", { exact: true }).fill("120");
      await panel.getByLabel("Fields", { exact: true }).fill("6");
    }
    await populate(id);
    if (i === 2) {
      for (const [j, n] of ["120", "116", "3", "4"].entries())
        await panel
          .locator("textarea")
          .nth(j + 1)
          .fill(n);
      await btn("Confirm inspection").click();
      await panel.getByText(/must add up/).waitFor();
      await panel.locator("textarea").nth(3).fill("4");
    }
    await panel.locator("input").last().check();
    await btn("Confirm " + id).click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 4) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export inspection pack").click(),
      ]);
      assert.match(
        (await import("node:fs")).readFileSync(await file.path(), "utf8"),
        /Issue Q-01[\s\S]*This analysis covers[\s\S]*Unsuitable/,
      );
      await series([0, 1, 2, 1, 0, 1, 1, 1], true);
    }
    await check([1, 0, 2, 1, 1][i]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 4) {
      await text("Next lesson").click();
      await p.waitForURL("**/data-analysis/m2-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("14 of 53").waitFor();
  await p.goto("/learn/data-analysis/m3-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "files",
    "blanks",
    "standardise",
    "derive",
    "validate",
    "log",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (i === 0 || i === 4 || i === 5)
      await panel.getByText("Use earlier answers in blank fields").click();
    if (i === 1) {
      const tree = p.locator("figure.prepFig");
      for (const answer of ["Yes", "No", "Yes", "Yes"])
        await tree
          .getByRole("button", { name: answer, exact: true })
          .last()
          .click();
      await tree.getByText("Revise the question or stop.").waitFor();
    }
    if (i === 3)
      await p
        .locator("figure.prepFig")
        .getByText("Duration", { exact: true })
        .click();
    if (i === 4) {
      await btn("Simulate two lost rows").click();
      await p.getByText(/Trace the two missing/).waitFor();
    }
    await populate(id);
    if (i === 0)
      for (const [label, name] of Object.entries({
        "Original filename": "enquiries.csv",
        "Working-copy filename": "working.csv",
        "Preparation log filename": "changes.txt",
        "Analysis output filename": "summary.csv",
      }))
        await panel
          .getByRole("textbox", { name: label, exact: true })
          .fill(name);
    const selects = await panel.locator("select").all();
    for (const [n, el] of selects.entries())
      await el.selectOption({
        index: i === 1 ? [4, 2, 3, 4, 1, 1, 4, 2, 2, 3][n] : 1,
      });
    if (i === 4)
      for (const [n, v] of [
        "120",
        "120",
        "0",
        "Check",
        "119",
        "119",
        "0",
      ].entries())
        await panel.locator("textarea").nth(n).fill(v);
    if (i === 5) await panel.getByLabel("Number of records affected").fill("1");
    await panel.locator("input").last().check();
    await panel.locator("button.btn").click();
    if (i === 5) {
      await panel.getByText(/inspection found the source unsuitable/).waitFor();
      await panel
        .getByRole("combobox", { name: "Readiness", exact: true })
        .selectOption("Stop");
      await panel.locator("input").last().check();
      await btn("Confirm log").click();
    }
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 5) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export preparation pack").click(),
      ]);
      assert.match(
        (await import("node:fs")).readFileSync(await file.path(), "utf8"),
        /working.csv[\s\S]*Manual sample check 03[\s\S]*Change P-01[\s\S]*Stop/,
      );
      await series([1, 2, 0, 1, 1, 1, 0, 1], true);
    }
    await check([1, 2, 2, 0, 1, 1][i]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 5) {
      await text("Next lesson").click();
      await p.waitForURL("**/data-analysis/m3-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("20 of 53").waitFor();
  await p.goto("/learn/data-analysis/m4-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "categories",
    "numeric",
    "distribution",
    "periods",
    "selection",
    "findings",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if ([0, 2, 3].includes(i))
      await panel.getByText("Use example in blank fields").click();
    if (i === 0) await panel.getByText("55.6%", { exact: true }).waitFor();
    if (i === 1) await p.locator(".findingsFig input").press("End");
    if (i === 2)
      assert.equal(await panel.getByText("9.6", { exact: true }).count(), 3);
    if (i === 3) await btn("Per operating day").click();
    if (i >= 4)
      await panel.getByText("Use earlier answers in blank fields").click();
    await populate(id);
    for (const [j, el] of (await panel.locator("select").all()).entries())
      await el.selectOption({
        index:
          i === 1 ? [4, 2, 1, 6][j] : i === 3 ? [1, 6, 4, 2][j] : j ? 2 : 1,
      });
    await panel.locator("input").last().check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 5) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export findings pack").click(),
      ]);
      assert.match(
        (await import("node:fs")).readFileSync(await file.path(), "utf8"),
        /Simulated exercise[\s\S]*55.6%[\s\S]*9.6[\s\S]*Analysis date/,
      );
      await series([0, 0, 0, 0, 1, 0, 0, 0], true);
    }
    await check([1, 1, 1, 0, 2, 1][i]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 5) {
      await text("Next lesson").click();
      await p.waitForURL("**/data-analysis/m4-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("26 of 53").waitFor();
  await p.goto("/learn/data-analysis/m5-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "definition",
    "differences",
    "rates",
    "campaign",
    "claims",
    "comparison",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (i === 0 || i === 5)
      await panel.getByText("Use earlier answers in blank fields").click();
    if (i === 0) await panel.getByLabel("Group or period A").fill("January");
    if (i === 1) {
      await p.locator("figure.compareFig input").press("Home");
      await text("Undefined").waitFor();
      for (const [n, values] of [
        ["20", "25"],
        ["3", "60"],
        ["-6", "-20"],
        ["-300", "-25"],
      ].entries())
        for (const [j, v] of values.entries())
          await panel
            .locator("textarea")
            .nth(n * 3 + j)
            .fill(v);
    }
    if (i === 2) {
      await btn("Show proportions").click();
      await panel.getByText("Use example in blank fields").click();
      await panel.getByText("B · 24 / 300 = 8%").waitFor();
    }
    if (i === 3) await panel.locator("input").first().check();
    if (i === 5) {
      await panel.getByLabel("Value for A").fill("60");
      await panel.getByLabel("Value for B").fill("66");
    }
    await populate(id);
    for (const [j, el] of (await panel.locator("select").all()).entries())
      await el.selectOption({
        index: i === 1 ? [2, 1, 2, 2][j] : i === 4 ? [1, 3, 2, 3, 1][j] : 2,
      });
    await panel.locator("input").last().check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 5) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export comparison pack").click(),
      ]);
      assert.match(
        (await import("node:fs")).readFileSync(await file.path(), "utf8"),
        /24 \/ 300 = 8%[\s\S]*6 percentage points[\s\S]*10%/,
      );
      await series([2, 0, 3, 1, 1, 3, 0, 2], true);
    }
    await check([0, 0, 1, 0, 1, 1][i]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 5) {
      await text("Next lesson").click();
      await p.waitForURL("**/data-analysis/m5-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("32 of 53").waitFor();
  await p.goto("/learn/data-analysis/m6-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "match",
    "axes",
    "caption",
    "quality",
    "dashboard",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (i === 1) {
      await p.locator("figure.chartLesson input").press("Home");
      await p.getByText(/1.25 times as long/).waitFor();
    }
    if (i === 2) await btn("5 · Annotation").click();
    if (i === 4) {
      await panel.getByText("Use earlier answers in blank fields").click();
      await panel.locator("input").first().check();
      const rows = panel.getByRole("textbox", { name: "Labels and values" });
      await rows.nth(0).fill("A | 40\nB | 50");
      await rows.nth(1).fill("Jan | 40\nFeb | NA\nMar | 50");
      await rows.nth(2).fill("General | 30\nTechnical | 40");
    }
    for (const [j, el] of (await panel.locator("select").all()).entries())
      await el.selectOption({
        index: i === 0 ? [1, 3, 5, 6, 4][j] : i === 4 ? [1, 3, 2][j] : 1,
      });
    await populate(id);
    await panel.locator("input").last().check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 4) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export dashboard").click(),
      ]);
      const html = (await import("node:fs")).readFileSync(
        await file.path(),
        "utf8",
      );
      assert.match(html, /Feb[\s\S]*Missing[\s\S]*Quality review/);
      const offline = await context.newPage();
      await offline.setContent(html);
      assert.equal(await offline.locator("table").count(), 3);
      assert.equal(await offline.locator("svg circle").count(), 2);
      assert.equal(await offline.locator("svg line").count(), 3);
      assert.equal(await offline.locator("script").count(), 0);
      await offline.close();
      await series([1, 3, 2, 0, 2, 1, 0, 3], true);
    }
    await check([0, 0, 2, 1, 1][i]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 4) {
      await text("Next lesson").click();
      await p.waitForURL("**/data-analysis/m6-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("37 of 53").waitFor();
  await p.goto("/learn/data-analysis/m7-1", { waitUntil: "networkidle" });
  await p.locator(".strengthSteps button").last().click();
  await p.getByText(/Check case mix and recording rules/).waitFor();
  await match([4, 2, 5, 1, 3, 0]);
  for (const [i, id] of [
    "uncertainty",
    "scope",
    "language",
    "fairness",
    "limits",
  ].entries()) {
    if (i) {
      const panel = p.locator("#work-" + id);
      if (i !== 2)
        await panel.getByText("Use earlier answers in blank fields").click();
      if (i === 3) {
        await btn("Aggregate West and East").click();
        await text("Other areas").waitFor();
        await scenario(2);
      }
      if (i === 4) await btn("Add limitation").click();
      await populate(id);
      for (const [j, el] of (await panel.locator("select").all()).entries())
        await el.selectOption({ index: i === 3 && j === 1 ? 2 : 1 });
      await panel.locator("input").last().check();
      await panel.locator("button.btn").click();
      if (i === 3) {
        await panel.getByText(/Stop and seek qualified/).waitFor();
        await panel.locator("select").last().selectOption("Escalate or stop");
        await panel.locator("input").last().check();
        await panel.locator("button.btn").click();
      }
      await panel.getByText("Confirmed in this browser.").waitFor();
      if (i === 4) {
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          btn("Export private review pack").click(),
        ]);
        assert.match(
          (await import("node:fs")).readFileSync(await file.path(), "utf8"),
          /Escalate or stop[\s\S]*Scope and coverage[\s\S]*Limitation 2[\s\S]*Plain-language note/,
        );
        await series([2, 1, 3, 0, 2, 3, 1, 0], true);
      }
    }
    await check([1, 0, 1, 1, 1][i]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 4) {
      await text("Next lesson").click();
      await p.waitForURL("**/data-analysis/m7-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("42 of 53").waitFor();
  await p.goto("/learn/data-analysis/m8-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "choice",
    "evidence",
    "options",
    "proposal",
    "handover",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (i === 2) await scenario(2);
    if (i !== 2)
      await panel.getByText("Use earlier answers in blank fields").click();
    await populate(id);
    if (i === 1)
      for (const j of [0, 1, 2])
        await panel
          .locator("textarea")
          .nth(j * 7)
          .fill("Observed pattern " + j);
    if (i === 2) await panel.locator("textarea").first().fill("Monitor only");
    await panel.locator("input").last().check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 4) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export private decision brief").click(),
      ]);
      const brief = (await import("node:fs")).readFileSync(
        await file.path(),
        "utf8",
      );
      assert.match(
        brief,
        /Escalate or stop[\s\S]*Observed pattern 2[\s\S]*Monitor only/,
      );
      assert.doesNotMatch(brief, /Briefing rehearsal/);
      await series([2, 1, 3, 0, 2, 3, 1, 0], true);
    }
    await check(1);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 4) {
      await text("Next lesson").click();
      await p.waitForURL("**/data-analysis/m8-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("47 of 53").waitFor();
  await p.goto("/learn/data-analysis/m9-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "charter",
    "assembly",
    "audit",
    "signoff",
    "defence",
    "package",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (i === 3) await scenario(1);
    if (i === 5) await series([2, 1, 3, 0, 2, 3, 1, 0, 3, 2], true);
    if ([0, 1, 4, 5].includes(i))
      await panel
        .getByRole("button", {
          name:
            i === 1
              ? "Suggest locations and owners for blank fields"
              : "Use earlier answers in blank fields",
        })
        .click();
    if (i === 1) {
      for (const card of await panel.locator("details.mapTile").all()) {
        await card.locator("summary").click();
        await card.locator("select").selectOption("Checked");
        await card.locator("input").fill("2026-12-20");
      }
    }
    await populate(id);
    if (i === 0) await panel.locator("select").selectOption("Synthetic");
    if (i === 5)
      for (const el of await panel.locator("select").all())
        if (!(await el.inputValue())) await el.selectOption("Clear");
    await panel.locator("input").last().check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 5) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export private capstone").click(),
      ]);
      const copy = (await import("node:fs")).readFileSync(
        await file.path(),
        "utf8",
      );
      assert.match(
        copy,
        /Escalate or stop[\s\S]*README[\s\S]*Observed pattern 2[\s\S]*Decision record[\s\S]*Learner reflection/,
      );
    }
    await check([2, 1, 2, 2, 1, 1][i]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 5) {
      await text("Next lesson").click();
      await p.waitForURL("**/data-analysis/m9-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("Review analysis package").waitFor();
  await text("53 of 53").waitFor();
  assert.equal(
    await p.getByText("Course complete", { exact: true }).count(),
    2,
  );
  await p.goto("/learn/cyber-safety/m0-1", { waitUntil: "networkidle" });
  await btn("Next · Identify →").click();
  await p.locator("#work-confidence input").first().check();
  await p.reload({ waitUntil: "networkidle" });
  assert.ok(await p.locator("#work-confidence input").first().isChecked());
  async function advanceCyber(i) {
    await check([1, 2, 2, 2][i - 1]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 4) {
      await text("Next lesson").click();
      await p.waitForURL("**/cyber-safety/m0-" + (i + 1));
    }
  }
  await advanceCyber(1);
  await match([2, 1, 0, 3]);
  await scenario(2);
  await advanceCyber(2);
  for (const id of ["roles", "contacts", "baseline"]) {
    const panel = p.locator("#work-" + id);
    if (id === "baseline") await btn("Use scenario from card").click();
    for (const [j, el] of (await panel.locator("select").all()).entries())
      await el.selectOption({ index: id === "roles" ? 1 + (j % 2) : 1 });
    for (const [j, el] of (await panel.locator("textarea").all()).entries())
      if (!(await el.inputValue())) await el.fill("Fictional studio " + j);
    for (const [j, el] of (
      await panel.locator('input[type="date"]').all()
    ).entries())
      await el.fill("2027-02-0" + (j + 1));
    await panel.locator("input[type=checkbox]").check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (id !== "roles") {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        panel.getByRole("button", { name: /Export/ }).click(),
      ]);
      const saved = (await import("node:fs")).readFileSync(
        await file.path(),
        "utf8",
      );
      assert.match(saved, /Fictional studio 0/);
      if (id === "baseline")
        assert.match(
          saved,
          /Responsibilities[\s\S]*Baseline 5[\s\S]*Question 3/,
        );
    }
    if (id === "contacts") await advanceCyber(3);
  }
  await series([2, 1, 3, 0, 2, 3, 1, 0], true);
  await advanceCyber(4);
  await p.goto("/dashboard");
  await text("4 of 42").waitFor();
  await p.goto("/learn/cyber-safety/m1-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "services",
    "assets",
    "trust",
    "priorities",
    "targets",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (i === 3) await scenario(1);
    if (i === 1) {
      await btn("Add asset").click();
      await panel.getByText(/Exclude last row/).click();
    }
    for (const [j, row] of (
      await panel.locator("details.depRow").all()
    ).entries()) {
      if (j) await row.locator("summary").click();
      for (const [k, el] of (await row.locator("select").all()).entries()) {
        const index =
          i === 1 && k === 0
            ? 1 + (j % 5)
            : i === 2 && j === 1
              ? 2
              : i === 3 && k === 0
                ? 1 + j
                : 1;
        await el.selectOption({ index });
      }
      if (i === 2 && j === 1) await row.locator("input").first().check();
      if (i === 3 && j === 3)
        await row
          .getByRole("button", { name: "Use asset details in blank fields" })
          .click();
      for (const [k, el] of (await row.locator("textarea").all()).entries())
        if (!(await el.inputValue()))
          await el.fill("Studio " + id + " " + j + "." + k);
      for (const el of await row.locator("input[type=date]").all())
        await el.fill("2027-03-02");
    }
    await panel.locator("input[type=checkbox]").last().check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 4) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export private map").click(),
      ]);
      assert.match(
        (await import("node:fs")).readFileSync(await file.path(), "utf8"),
        /S-003[\s\S]*A-012[\s\S]*Unknown ownership[\s\S]*R-008[\s\S]*Improvement targets/,
      );
      await series([2, 1, 3, 0, 2, 3, 1, 0], true);
    }
    await check(1);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 4) {
      await text("Next lesson").click();
      await p.waitForURL("**/cyber-safety/m1-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("9 of 42").waitFor();
  await p.goto("/learn/cyber-safety/m2-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "ranking",
    "practice",
    "mfa",
    "matrix",
    "recovery",
    "access",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (!i) {
      await p.locator(".accessOrbit button").nth(5).click();
      await p
        .locator(".identityFig")
        .getByText("6 · Sign-in and change alerts")
        .first()
        .waitFor();
      await btn("Move B up").click();
    }
    if (i === 2 || i === 4) await scenario(i === 2 ? 1 : 2);
    if ([2, 4, 5].includes(i))
      await panel.getByText("Use earlier answers in blank fields").click();
    for (const [j, row] of (await panel.locator(".depRow").all()).entries()) {
      if (i && j) await row.locator("summary").click();
      for (const [k, el] of (await row.locator("select").all()).entries())
        if (!(await el.inputValue()))
          await el.selectOption({
            index:
              i === 3 && j === 2 && k === 1
                ? 5
                : i === 1 && j === 1 && k === 0
                  ? 2
                  : 1,
          });
      for (const [k, el] of (await row.locator("textarea").all()).entries())
        if (!(await el.inputValue()))
          await el.fill("Fictional " + id + " " + j + "." + k);
      for (const el of await row.locator("input[type=date]").all())
        await el.fill("2027-04-02");
    }
    await panel.locator("input[type=checkbox]").check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 5) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export private account plan").click(),
      ]);
      assert.match(
        (await import("node:fs")).readFileSync(await file.path(), "utf8"),
        /1 · B\.[\s\S]*Time-limited[\s\S]*A-001[\s\S]*AC-003[\s\S]*Open items/,
      );
      await series([2, 1, 3, 0, 2, 3, 1, 0, 3, 2], true);
    }
    await check(i === 4 ? 0 : 1);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 5) {
      await text("Next lesson").click();
      await p.waitForURL("**/cyber-safety/m2-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("15 of 42").waitFor();
  await p.goto("/learn/cyber-safety/m3-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "maintenance",
    "devices",
    "wireless",
    "extensions",
    "physical",
    "controls",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (i === 0) {
      await p.locator(".devicePath button").nth(1).click();
      await text("Device · Verify").waitFor();
      await btn("Add item").click();
      await panel.getByText(/Exclude last entry/).click();
    }
    if (i === 2) {
      await p.locator(".zoneRoutes button").nth(2).click();
      await text("Support dependency · Verify").waitFor();
    }
    if (i === 3) await scenario(2);
    if ([0, 2, 4, 5].includes(i))
      await panel.getByText("Use earlier answers in blank fields").click();
    for (const [j, row] of (
      await panel.locator("details.depRow").all()
    ).entries()) {
      if (j) await row.locator("summary").click();
      for (const el of await row.locator("select").all())
        if (!(await el.inputValue())) await el.selectOption({ index: 1 });
      for (const [k, el] of (await row.locator("textarea").all()).entries())
        if (!(await el.inputValue()))
          await el.fill("Fictional " + id + " " + j + "." + k);
      for (const el of await row.locator("input[type=date]").all())
        await el.fill("2027-04-02");
    }
    await panel.locator("input[type=checkbox]").check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 5) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export private device plan").click(),
      ]);
      assert.match(
        (await import("node:fs")).readFileSync(await file.path(), "utf8"),
        /Maintenance inventory[\s\S]*Main laptop[\s\S]*Remote tool C[\s\S]*DV-003[\s\S]*Incident routes/,
      );
      await series([2, 1, 3, 0, 2, 3, 1, 0, 3, 2], true);
    }
    await check([2, 0, 1, 1, 0, 1][i]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 5) {
      await text("Next lesson").click();
      await p.waitForURL("**/cyber-safety/m3-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("21 of 42").waitFor();
  await p.goto("/learn/cyber-safety/m4-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "pressure",
    "messages",
    "verification",
    "reporting",
    "culture",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (!i) {
      await p.locator(".pauseSteps button").nth(2).click();
      await text(
        "Use an established contact from your records or an approved support route.",
      ).waitFor();
    }
    if (i === 2) {
      const steps = [
        "Pause the payment.",
        "Use a known supplier contact route from existing records.",
        "Confirm the change with an authorised supplier contact.",
        "Use the organisation’s approval process.",
        "Record the verification and any unresolved concern.",
      ];
      await btn(steps[2]).click();
      await text("First, prevent money from moving.").waitFor();
      for (const step of steps) await btn(step).click();
    }
    if ([1, 3, 4].includes(i))
      await panel.getByText("Use earlier answers in blank fields").click();
    for (const [j, row] of (
      await panel.locator("details.depRow").all()
    ).entries()) {
      if (j) await row.locator("summary").click();
      for (const el of await row.locator("select").all())
        await el.selectOption("Unexpected");
      for (const [k, el] of (await row.locator("textarea").all()).entries())
        if (!(await el.inputValue()))
          await el.fill("Fictional " + id + " " + j + "." + k);
      for (const el of await row.locator("input[type=date]").all())
        await el.fill("2027-04-02");
    }
    await panel.locator("input[type=checkbox]").check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i >= 3) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn(
          i === 3
            ? "Download printable card"
            : "Export private communication plan",
        ).click(),
      ]);
      const saved = (await import("node:fs")).readFileSync(
        await file.path(),
        "utf8",
      );
      if (i === 3)
        assert.match(
          saved,
          /Pause and report[\s\S]*Fictional reporting[\s\S]*2027-04-02/,
        );
      else {
        assert.match(
          saved,
          /M-03[\s\S]*Remote-support request[\s\S]*Fictional reporting[\s\S]*Near misses[\s\S]*Supplier payment verification/,
        );
        await series([2, 1, 3, 0, 2, 3, 1, 0, 3, 2], true);
      }
    }
    await check([2, 2, 1, 1, 1][i]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 4) {
      await text("Next lesson").click();
      await p.waitForURL("**/cyber-safety/m4-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("26 of 42").waitFor();
  await p.goto("/learn/cyber-safety/m5-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "information",
    "minimise",
    "sharing",
    "retention",
    "backups",
    "dataflow",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (!i) {
      await p.locator(".lifeSteps button").nth(4).click();
      await text(
        "The recovery owner checks coverage and records an authorised restore test with a synthetic copy.",
      ).waitFor();
      await btn("Add information set").click();
      await panel.getByText(/Exclude last set/).click();
    }
    if (i === 2 || i === 4) await scenario(i === 2 ? 1 : 2);
    if (i === 0 || i === 3)
      await panel.getByText("Use earlier answers in blank fields").click();
    for (const [j, row] of (
      await panel.locator("details.depRow").all()
    ).entries()) {
      if (j) await row.locator("summary").click();
      for (const [k, el] of (await row.locator("select").all()).entries())
        await el.selectOption({ index: i === 1 && k === 8 ? 2 : 1 });
      if (i === 5 && j === 0)
        await panel.getByText("Use this set in blank fields").click();
      for (const [k, el] of (await row.locator("textarea").all()).entries())
        if (!(await el.inputValue()))
          await el.fill("Fictional " + id + " " + j + "." + k);
      for (const el of await row.locator("input[type=date]").all())
        await el.fill("2027-04-02");
    }
    await panel.locator("input[type=checkbox]").check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 5) {
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export private data plan").click(),
      ]);
      assert.match(
        (await import("node:fs")).readFileSync(await file.path(), "utf8"),
        /D-008[\s\S]*Resolution category · Aggregate[\s\S]*Hold exception[\s\S]*Restore tested[\s\S]*AI and online-tool handling rule/,
      );
      await series([2, 1, 3, 0, 2, 3, 1, 0, 3, 2], true);
    }
    await check([1, 1, 1, 2, 1, 1][i]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 5) {
      await text("Next lesson").click();
      await p.waitForURL("**/cyber-safety/m5-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("32 of 42").waitFor();
  await p.goto("/learn/cyber-safety/m6-1", { waitUntil: "networkidle" });
  for (const [i, id] of [
    "boundary",
    "settings",
    "suppliers",
    "remote",
    "continuity",
  ].entries()) {
    const panel = p.locator("#work-" + id);
    if (!i) {
      await p.locator(".cloudSplit button").nth(1).click();
      await text(
        "Does the service agreement cover restoration of a deleted customer file?",
      ).waitFor();
    }
    if (i === 2 || i === 4) await scenario(i === 2 ? 2 : 1);
    if (i) await panel.getByText("Use earlier answers in blank fields").click();
    for (const [j, row] of (
      await panel.locator("details.depRow").all()
    ).entries()) {
      if (j) await row.locator("summary").click();
      for (const [k, el] of (await row.locator("select").all()).entries())
        await el.selectOption({ index: 1 + (k % 4) });
      for (const [k, el] of (await row.locator("textarea").all()).entries())
        if (!(await el.inputValue()))
          await el.fill("Fictional " + id + " " + j + "." + k);
      for (const el of await row.locator("input[type=date]").all())
        await el.fill("2027-04-02");
    }
    await panel.locator("input[type=checkbox]").check();
    await panel.locator("button.btn").click();
    await panel.getByText("Confirmed in this browser.").waitFor();
    if (i === 4) {
      for (const n of [1, 2, 3]) {
        await panel
          .getByRole("button", { name: "Card " + n, exact: true })
          .click();
        const [card] = await Promise.all([
          p.waitForEvent("download"),
          btn("Download card " + n).click(),
        ]);
        const body = (await import("node:fs")).readFileSync(
          await card.path(),
          "utf8",
        );
        assert.ok(body.startsWith("Failure card " + n));
        assert.equal(body.match(/Failure card /g).length, 1);
      }
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        btn("Export private cloud review").click(),
      ]);
      assert.match(
        (await import("node:fs")).readFileSync(await file.path(), "utf8"),
        /Email service[\s\S]*Contractor access plan[\s\S]*AI or connected tool[\s\S]*Failure card 3[\s\S]*Transition and review/,
      );
      await series([2, 1, 3, 0, 2, 3, 1, 0, 3, 2], true);
    }
    await check([2, 1, 1, 1, 1][i]);
    await btn("Mark complete").click();
    await text("Lesson complete").waitFor();
    if (i < 4) {
      await text("Next lesson").click();
      await p.waitForURL("**/cyber-safety/m6-" + (i + 2));
    }
  }
  await p.goto("/dashboard");
  await text("37 of 42").waitFor();
await p.goto("/learn/cyber-safety/m7-1",{waitUntil:"networkidle"});for(const [i,id] of ["signals","reporting","eventRecord","triage","nearMiss"].entries()){const panel=p.locator("#work-"+id);if(i===1||i===3)await scenario(i===1?1:2);
if(i===1)await panel.getByText("Use earlier answers in blank fields").click();
for(const [j,row] of (await panel.locator("details.depRow").all()).entries()){if(j)await row.locator("summary").click();for(const [n,el] of (await row.locator("select").all()).entries())await el.selectOption({index:i===0?[1,2,3,1,2][n]:1});for(const [k,el]of(await row.locator("textarea").all()).entries())if(!(await el.inputValue()))await el.fill("Fictional "+id+" "+j+"."+k);for(const [n,el] of (await row.locator("input[type=date]").all()).entries())await el.fill(n?"2027-05-02":"2027-04-02")}await panel.locator("input[type=checkbox]").check();await panel.locator("button.btn").click();await panel.getByText("Confirmed in this browser.").waitFor();if(i===4){const [file]=await Promise.all([p.waitForEvent("download"),btn("Export private escalation plan").click()]);assert.match((await import("node:fs")).readFileSync(await file.path(),"utf8"),/Fictional eventRecord/);await series([2,1,3,0,2,3,1,0,3,2],true)}await check([0,0,1,1,1][i]);await btn("Mark complete").click();await text("Lesson complete").waitFor();if(i<4){await text("Next lesson").click();await p.waitForURL("**/cyber-safety/m7-"+(i+2))}}await p.goto("/dashboard");await text("42 of 42").waitFor();
  await p.goto("/learn/cyber-safety/m0-3", { waitUntil: "networkidle" });
  await p
    .locator("#work-roles textarea")
    .first()
    .fill("Revised responsibility");
  await p.goto("/learn/cyber-safety/m0-4", { waitUntil: "networkidle" });
  assert.ok(await btn("Export baseline").isDisabled());
  assert.ok(await btn("Mark complete").isDisabled());
  assert.equal(
    await p.locator("#work-baseline textarea").first().inputValue(),
    "Fictional studio 0",
  );
  await p.goto("/dashboard");
  await p.goto("/learn/cyber-safety/m1-5", { waitUntil: "networkidle" });
  assert.ok(await btn("Export private map").isDisabled());
  assert.ok(await p.locator("#work-targets textarea").first().inputValue());
  await p.goto("/dashboard");
  await p.goto("/learn/cyber-safety/m2-6", { waitUntil: "networkidle" });
  assert.ok(await btn("Export private account plan").isDisabled());
  assert.ok(await p.locator("#work-access textarea").first().inputValue());
  await p.goto("/dashboard");
  await p.goto("/learn/cyber-safety/m3-6", { waitUntil: "networkidle" });
  assert.ok(await btn("Export private device plan").isDisabled());
  assert.ok(await p.locator("#work-controls textarea").first().inputValue());
  await p.goto("/dashboard");
  await p.goto("/learn/cyber-safety/m4-5", { waitUntil: "networkidle" });
  assert.ok(await btn("Export private communication plan").isDisabled());
  assert.ok(await p.locator("#work-culture textarea").first().inputValue());
  await p.goto("/dashboard");
  await p.goto("/learn/cyber-safety/m5-6", { waitUntil: "networkidle" });
  assert.ok(await btn("Export private data plan").isDisabled());
  assert.ok(await p.locator("#work-dataflow textarea").first().inputValue());
  await p.goto("/dashboard");
  await p.goto("/learn/cyber-safety/m6-5", { waitUntil: "networkidle" });
  assert.ok(await btn("Export private cloud review").isDisabled());
  assert.ok(await p.locator("#work-continuity textarea").first().inputValue());
await p.goto("/learn/cyber-safety/m7-5",{waitUntil:"networkidle"});assert.ok(await btn("Export private escalation plan").isDisabled());
  assert.ok(await p.locator("#work-nearMiss textarea").first().inputValue());
  await p.goto("/dashboard");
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
