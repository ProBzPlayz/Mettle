import type { RecordState } from "./progress";
import { summaryFields } from "./reliability";
import { projectData, headers as comparisonHeaders } from "./opportunity";
import { instructionData } from "./instructions";
import { prototypeData, caseFields, setup, result, log } from "./prototype";
import { valueData, training, onboarding, headers, baseline } from "./value";
export const readiness = [
  "I am continuing the workflow selected and developed in earlier modules.",
  "The task has a clear purpose and defined completion state.",
  "I can use synthetic, public, or properly redacted practice data.",
  "The workflow has a human reviewer and escalation path.",
  "I have test evidence rather than only a demonstration example.",
  "I have completed the responsible-use review.",
  "I have a baseline and a measurement plan.",
  "I can recommend rejection or revision if the evidence requires it.",
];
export const opportunity = [
  "Workflow name",
  "Task being examined",
  "Who performs it",
  "What triggers it",
  "How often it occurs",
  "Current process steps",
  "Current output",
  "Current pain point",
  "Baseline observation",
  "Intended value",
  "People affected",
  "Information handled",
  "Alternative solutions considered",
  "Why this opportunity was selected",
  "Why other opportunities were not selected",
  "Initial suitability decision",
];
export const canvas = [
  "Trigger",
  "Actor",
  "Input",
  "Data minimisation",
  "AI-assisted step",
  "Other processing",
  "Output",
  "Human review",
  "Exception",
  "Escalation",
  "Storage and log",
  "Rollback or fallback",
  "Completion state",
  "Owner",
  "Maintainer",
  "Forbidden inputs",
  "Forbidden actions",
];
export const design = [
  "Is the trigger clear?",
  "Are permitted inputs defined?",
  "Are forbidden inputs defined?",
  "Is the AI role narrow and explicit?",
  "Is the output contract testable?",
  "Is a meaningful human review defined?",
  "Are exceptions and escalation defined?",
  "Is rollback or fallback practical?",
  "Are storage, access, and logging addressed?",
  "Is an owner named?",
];
export const tests = [
  "Normal",
  "Incomplete",
  "Ambiguous",
  "Boundary",
  "Out of scope",
];
export const review = [
  "Can I reproduce or understand the tested process?",
  "Can I tell what the AI did and what the person decided?",
  "Can I identify a failed case?",
  "Can I see what changed between versions?",
  "Can I tell when the workflow must stop?",
  "Can I see which data was used?",
];
export const controls = [
  "Data classification",
  "Data minimisation",
  "Access and accounts",
  "Retention and deletion",
  "Privacy and authority",
  "Copyright and sources",
  "Human accountability",
  "Fairness and affected people",
  "Prohibited-use review",
  "Fallback and stop conditions",
];
export const rehearsal = [
  "questions you answered with evidence;",
  "questions requiring a limitation or unresolved-issue statement;",
  "changes needed in the portfolio;",
  "whether the final decision remains the same.",
];
export const rules = [
  "Use synthetic, public, or properly redacted data.",
  "Remove credentials, secrets, private links, and unnecessary personal information.",
  "Label estimates and untested assumptions.",
  "Include failed and escalated cases where applicable.",
  "Do not claim results that the evidence does not support.",
  "Explain unresolved issues and the action needed.",
  "State the final decision and its scope.",
];
export const reflection = [
  "what changed in your understanding of AI-assisted workflows;",
  "which assumption was corrected by testing;",
  "which design choice most improved safety or reliability;",
  "what you would do differently in a second project;",
  "what you will not automate and why;",
  "what evidence would be needed before expanding the workflow.",
];
export const cues = [
  ["Problem", "What task was examined?"],
  ["Current process", "How is it done now, and what does the baseline show?"],
  [
    "Opportunity judgement",
    "Why was this task selected, and what alternatives were rejected?",
  ],
  ["Workflow", "What happens from trigger to completion?"],
  ["AI role", "What does the AI-assisted step do, and what can it not do?"],
  [
    "Controls",
    "Where are review, escalation, rollback, privacy, security, and source controls?",
  ],
  ["Evidence", "What happened in testing?"],
  [
    "Value",
    "What happened to time, quality, review effort, risk, and user experience?",
  ],
  ["Decision", "Adopt, revise, narrow, pause, escalate, or reject?"],
  ["Next action", "What must happen before any wider use?"],
];
export const chain = [
  "Opportunity case",
  "Workflow design",
  "Instructions",
  "Prototype",
  "Test evidence",
  "Responsible-use plan",
  "Measurement",
  "Decision memo",
  "Reflection",
];
export const sections = [
  "Project summary",
  "Problem and current process",
  "Opportunity screening and alternatives",
  "Baseline and intended value",
  "Workflow diagram",
  "Input and output specifications",
  "AI instructions or configuration",
  "Human-review and escalation design",
  "Practice dataset or data description",
  "Prototype evidence",
  "Test-case table",
  "Error and revision log",
  "Privacy, security, copyright, and values review",
  "Operating guide and fallback",
  "Measurement plan and baseline results",
  "Adoption decision memo",
  "Short learner reflection",
  "Source or reference notes where applicable",
];
export const groups = [
  "Defined",
  "Designed",
  "Built or simulated",
  "Tested",
  "Controlled",
  "Measured",
  "Decided",
  "Reflected",
];
export const indexes = [
  [0, 1, 2],
  [4, 5, 6, 7],
  [8, 9],
  [10, 11],
  [12, 13],
  [3, 14],
  [15],
  [16, 17],
];
export const names = {
  readiness: "readiness",
  opportunity: "opportunity case",
  design: "workflow design",
  evidence: "test evidence",
  controls: "control review",
  rehearsal: "rehearsal",
  portfolio: "portfolio",
};
export type Stage = keyof typeof names;
export const stages = Object.keys(names) as Stage[];
export const lesson = (id: Stage) =>
  "m9-" + Math.min(stages.indexOf(id) + 1, 6);
export const code = (c: string, id: Stage) => c + ":" + lesson(id) + ":" + id;
const prefix = (c: string) => c + ":capstone:";
export const testHead = [
  "Case ID",
  "Case type",
  "Expected result",
  "Actual result",
  "Pass/fail",
  "Defect",
  "Action",
  "Final status",
];
export const controlHead = [
  "Control area",
  "Evidence location",
  "Status",
  "Unresolved issue",
  "Owner or next action",
];
export const formats = ["Pass", "Fail"];
export const outcomes = [
  "Accepted",
  "Corrected",
  "Escalated",
  "Refused",
  "Paused",
  "Rejected",
];
export const controlStates = [
  "Confirmed",
  "Needs revision",
  "Escalate",
  "Not applicable",
];
export function editPortfolio(
  r: RecordState,
  c: string,
  id: Stage,
  changes: Record<string, string>,
) {
  const entries = { ...r.entries },
    p = prefix(c);
  if (Object.keys(changes).some((k) => !k.startsWith("rule")))
    rules.forEach((_, i) => (entries[p + "rule" + i] = ""));
  for (const [k, v] of Object.entries(changes)) entries[p + k] = v;
  const stale = stages.slice(stages.indexOf(id)).map((k) => code(c, k));
  return { ...r, entries, passed: r.passed.filter((k) => !stale.includes(k)) };
}
export function portfolioData(r: RecordState, c: string) {
  const d = projectData(r, c),
    ins = instructionData(r, c),
    proto = prototypeData(r, c),
    value = valueData(r, c),
    op = value.op,
    rel = op.rel;
  const get = (k: string) => r.entries?.[prefix(c) + k] || "";
  const map = (k: string) => r.entries?.[c + ":mapping:" + k] || "";
  const row = (labels: string[], prefix: string) =>
    labels.map((_, i) => get(prefix + i));
  const full = (a: string[]) => a.every((x) => !!x.trim());
  const passed = (id: Stage) => r.passed.includes(code(c, id));
  const upstream = value.passed("memo");
  const a = d.description;
  const initial = [
    map("subject"),
    a[0],
    a[4],
    a[2],
    a[5],
    a[7],
    a[8],
    d.starting[7],
    value.get("b1") + " · " + value.avg + " min/case",
    a[1],
    op.get("role5"),
    a[6],
    d.written[1],
    d.written[0],
    d.written[2],
    d.choice,
  ];
  const blueprint = [
    map("c1"),
    op.get("role1"),
    map("c3"),
    op.get("plan2"),
    map("c5"),
    map("c4"),
    map("c7"),
    map("c6"),
    map("c9"),
    map("r7"),
    map("c11"),
    map("final5"),
    map("final0"),
    op.get("role0"),
    op.get("role4"),
    map("in6"),
    ins.get("r14"),
  ];
  const checks = design.map((q, i) => [q, get("check" + i), get("note" + i)]);
  const testRows = tests.map((type, i) => {
    const line = row(testHead, "test" + i + "-");
    line[1] = type;
    return line;
  });
  const challenge = review.map((q, i) => [q, get("answer" + i)]);
  const controlRows = controls.map((name, i) => [
    name,
    ...row(controlHead.slice(1), "control" + i + "-"),
  ]);
  const difficult = testRows.some((x) => outcomes.slice(1).includes(x[7]));
  const unique =
    new Set(testRows.map((a) => a[0].trim().toLowerCase())).size ===
    testRows.length;
  const unresolved =
    checks.some((a) => a[1] === "No") ||
    controlRows.some((a) => ["Needs revision", "Escalate"].includes(a[2])) ||
    testRows.some((a) => a[4] === "Fail" && a[7] !== "Corrected");
  const conflict = unresolved && value.get("decision") === "Adopt within scope";
  const complete = {
    readiness: upstream && row(readiness, "ready").every((x) => x === "Yes"),
    opportunity: full(row(opportunity, "opp")),
    design: full(row(canvas, "canvas")) && checks.every(full),
    evidence:
      testRows.every(full) &&
      unique &&
      difficult &&
      challenge.every(full) &&
      full([get("questions"), get("responses"), get("limits")]),
    controls: controlRows.every(full) && !!get("incident").trim(),
    rehearsal: full(row(rehearsal, "talk")) && get("spoken") === "yes",
    portfolio:
      full(row(reflection, "reflect")) &&
      full([get("summary"), get("sources")]) &&
      row(rules, "rule").every((x) => x === "yes") &&
      !conflict,
  };
  const table = (head: string[], body: string[][]) =>
    [head, ...body].map((a) => a.join(" | ")).join("\n");
  const list = (labels: string[], values: string[]) =>
    labels.map((x, i) => x + " — " + values[i]).join("\n");
  const join = (...values: string[]) => values.filter(Boolean).join("\n\n");
  const opp = row(opportunity, "opp");
  const flow = row(canvas, "canvas");
  const bodies = [
    get("summary"),
    list(opportunity.slice(0, 8), opp),
    join(
      list(opportunity.slice(10), opp.slice(10)),
      d.gates.map((a) => a.join(" | ")).join("\n"),
      table(comparisonHeaders, d.rating),
    ),
    list(opportunity.slice(8, 10), opp.slice(8, 10)),
    canvas
      .map(
        (label, i) =>
          (i >= 15 ? "STOP" : String(i + 1).padStart(2, "0")) +
          " · " +
          label +
          " — " +
          flow[i],
      )
      .join("\n\n"),
    join(
      "Inputs",
      ins.m.sheet.input.map((x) => x.join(" — ")).join("\n"),
      "Outputs",
      ins.m.sheet.output.map((x) => x.join(" — ")).join("\n"),
    ),
    ins.report,
    join(
      ins.m.sheet.review.map((x) => x.join(" — ")).join("\n"),
      table(["Design check", "Response", "Evidence or revision"], checks),
    ),
    join(
      proto.get("label0") + " · " + proto.get("label1"),
      table(["Case ID", "Category", ...caseFields], proto.cases),
    ),
    join(
      "Implementation path — " + proto.get("p1"),
      "Environment assumptions — " + proto.get("p7"),
      list(
        setup,
        setup.map((_, i) => proto.get("s" + i)),
      ),
      list(
        result,
        result.map((_, i) => proto.get("r" + i)),
      ),
      table(log, proto.logs),
      "Limitations — " + get("limits"),
    ),
    join(
      rel.mode,
      rel.get("description"),
      table(testHead, testRows),
      "Full test set",
      table(
        ["Case", "Type", "Expected", "Observed", "Review", "Result"],
        rel.cases.map((a, i) => [a[0], a[1], a[3], ...rel.runs[i].slice(1)]),
      ),
    ),
    join(
      ...[3, 4, 5, 6, 7].map(
        (i) => summaryFields[i] + " — " + rel.get("summary" + i),
      ),
      table(["Reviewer challenge", "Response"], challenge),
      "Reviewer questions — " + get("questions"),
      "Responses — " + get("responses"),
    ),
    join(
      table(controlHead, controlRows),
      "Incident path — " + get("incident"),
      op.report,
    ),
    join(
      list(
        training,
        training.map((_, i) => value.get("t" + i)),
      ),
      list(
        onboarding,
        onboarding.map((_, i) => value.get("guide" + i)),
      ),
      "Maintainer — " + flow[14],
    ),
    join(
      table(headers, value.plan),
      list(
        baseline,
        baseline.map((_, i) =>
          i === 5
            ? value.avg + " min/case (calculated)"
            : value.get("b" + i) +
              " · " +
              value.get("source" + i) +
              (value.get("source" + i) === "Estimated"
                ? " · " + value.get("source" + i + "why")
                : ""),
        ),
      ),
      table(["Component", "Manual", "AI-assisted"], value.totals),
    ),
    join(
      value.brief,
      "Presentation rehearsal",
      list(rehearsal, row(rehearsal, "talk")),
    ),
    list(reflection, row(reflection, "reflect")),
    get("sources"),
  ];

  const evidence = [
    !!get("summary").trim(),
    passed("opportunity"),
    passed("opportunity") && !!d.choice,
    passed("opportunity") && !!value.avg,
    passed("design"),
    ins.m.passed("contract"),
    ins.passed("package"),
    passed("design"),
    proto.passed("dataset"),
    passed("evidence") && proto.passed("run"),
    passed("evidence"),
    passed("evidence") && rel.passed("report"),
    passed("controls") && op.passed("plan"),
    passed("controls") && value.passed("training"),
    value.passed("measures") && !!value.avg,
    passed("rehearsal") && !!value.get("decision"),
    full(row(reflection, "reflect")),
    !!get("sources").trim(),
  ].map((ok, i) => upstream && ok && !!bodies[i].trim());
  const ready = (id: Stage) =>
    complete[id] &&
    stages.slice(0, stages.indexOf(id)).every(passed) &&
    (id !== "portfolio" || evidence.every(Boolean));
  return {
    get,
    passed,
    upstream,
    initial,
    blueprint,
    checks,
    testRows,
    challenge,
    controlRows,
    difficult,
    unique,
    conflict,
    value,
    rel,
    bodies,
    evidence,
    ready,
  };
}
export function portfolioHTML(bodies: string[]) {
  const escape = (s: string) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';base-uri 'none';form-action 'none'"><title>Mettle · Workflow portfolio</title><style>
body{max-width:850px;margin:auto;padding:5%;font:16px/1.6 system-ui;color:#173c30;background:#fffcf6;overflow-wrap:anywhere}h1,h2{font:normal 2em/1.15 Georgia,serif;break-after:avoid}h1{font-size:2.7em}a{color:#17573e}nav{columns:2;column-width:260px}nav a{display:block;padding:6px;break-inside:avoid}section{padding:22px 0;border-top:1px solid #aec8b6;margin-top:22px}p{white-space:pre-wrap}small{font-weight:bold;letter-spacing:.1em}table{font-size:.82em;width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #adc3b4;padding:6px;text-align:left;vertical-align:top}th{background:#edf5eb}tr{break-inside:avoid}article{overflow:auto}#s4 p{border:1px solid #adc3b4;padding:12px;border-radius:10px;background:white;break-inside:avoid;margin:0}#s4 p+p:before{content:"↓ ";color:#276049}#s4 p:nth-last-of-type(-n+2){border:2px dashed #9a2922;color:#9a2922;margin-top:10px}#s4 p:nth-last-of-type(-n+2):before{content:""}#s4 p+p{margin-top:6px} @media print{body{background:white;padding:0;font-size:10pt}nav,section a{display:none}article{overflow:visible}}@media screen and (max-width:600px){table{min-width:700px}}</style></head><body><small id="top">METTLE · COURSE 01</small><h1>AI-assisted workflow portfolio</h1><nav>${sections.map((name, i) => '<a href="#s' + i + '">' + (i + 1) + ". " + escape(name) + "</a>").join("")}</nav>${sections
    .map((name, i) => {
      const content = bodies[i]
        .split("\n\n")
        .map((part) => {
          const lines = part.split("\n"),
            columns = lines[0].split(" | ").length;
          if (
            columns < 2 ||
            lines.length < 2 ||
            !lines.every((x) => x.split(" | ").length === columns) ||
            ![2, 7, 8, 9, 10, 11, 12, 14].includes(i) ||
            ![
              "Opportunity",
              "Design check",
              "Case ID",
              "Case",
              "Reviewer challenge",
              "Control area",
              "Measure",
              "Component",
            ].includes(lines[0].split(" | ")[0])
          )
            return "<p>" + escape(part) + "</p>";
          if (columns > 8)
            return lines
              .slice(1)
              .map(
                (line) =>
                  "<p>" +
                  line
                    .split(" | ")
                    .map(
                      (v, index) =>
                        "<b>" +
                        escape(lines[0].split(" | ")[index]) +
                        "</b> · " +
                        escape(v),
                    )
                    .join("<br>") +
                  "</p>",
              )
              .join("");
          return (
            "<article><table>" +
            lines
              .map((line, j) => {
                const cell = j ? "td" : "th";
                return (
                  "<tr>" +
                  line
                    .split(" | ")
                    .map(
                      (v) => "<" + cell + ">" + escape(v) + "</" + cell + ">",
                    )
                    .join("") +
                  "</tr>"
                );
              })
              .join("") +
            "</table></article>"
          );
        })
        .join("");
      return (
        '<section id="s' +
        i +
        '"><small>SECTION ' +
        String(i + 1).padStart(2, "0") +
        "</small><h2>" +
        escape(name) +
        "</h2>" +
        content +
        '<a href="#top">Contents ↑</a></section>'
      );
    })
    .join("")}</body></html>`;
}
