"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, CheckCircle2, Circle, Download } from "lucide-react";
import type { Block } from "@/lib/schema";
import { useProgress } from "./Progress";
import { DataTable } from "./OpportunityVisual";
import {
  readiness,
  opportunity,
  canvas,
  design,
  tests,
  review,
  controls,
  rehearsal,
  rules,
  reflection,
  cues,
  chain,
  sections,
  groups,
  indexes,
  names,
  stages,
  lesson,
  code,
  testHead,
  controlHead,
  formats,
  outcomes,
  controlStates,
  editPortfolio,
  portfolioData,
  portfolioHTML,
} from "@/lib/portfolio";
function Timer() {
  const [start, setStart] = useState(0),
    [elapsed, setElapsed] = useState(0),
    [cue, setCue] = useState(0);
  useEffect(() => {
    if (!start) return;
    const t = setInterval(
      () => setElapsed(Math.floor((Date.now() - start) / 1000)),
      300,
    );
    return () => clearInterval(t);
  }, [start]);
  return (
    <div className="capTimer stack">
      <span>
        Presentation · {cue + 1} of {cues.length}
      </span>
      <h4>{cues[cue][0]}</h4>
      <p>{cues[cue][1]}</p>
      <div className="row">
        <button
          className="textLink"
          disabled={!cue}
          onClick={() => setCue(cue - 1)}
        >
          Previous cue
        </button>
        <button
          className="textLink"
          disabled={cue === 9}
          onClick={() => setCue(cue + 1)}
        >
          Next cue →
        </button>
      </div>
      <div className="row">
        <strong>
          {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}
        </strong>
        <button
          className="btn small"
          onClick={() => setStart(start ? 0 : Date.now() - elapsed * 1000)}
        >
          {start ? "Pause timer" : elapsed ? "Resume timer" : "Start timer"}
        </button>
        <button
          className="textLink"
          onClick={() => {
            setStart(0);
            setElapsed(0);
            setCue(0);
          }}
        >
          Reset
        </button>
      </div>
      <p>
        {elapsed > 300
          ? "Over five minutes. Try trimming background detail."
          : elapsed >= 180
            ? "In the three-to-five-minute window."
            : "Aim for three to five minutes. No audio is recorded."}
      </p>
    </div>
  );
}
export function PortfolioVisual({
  block,
  base,
}: {
  block: Extract<Block, { type: "portfolioVisual" }>;
  base: string;
}) {
  const { data } = useProgress();
  if (block.layout === "chain")
    return (
      <figure className="plate capChain">
        <figcaption>{block.title}</figcaption>
        {chain.map((x, i) => (
          <div key={x}>
            <span>0{i + 1}</span>
            <b>{x}</b>
            {i < 8 && <ArrowDown size={17} />}
          </div>
        ))}
        <p>
          Every later decision should be traceable to an earlier definition,
          test, control, or measurement.
        </p>
      </figure>
    );
  const d = portfolioData(data, base.slice(0, base.lastIndexOf(":")));
  return (
    <section className="panel stack capDashboard">
      <h3>{block.title}</h3>
      <p>{d.evidence.filter(Boolean).length} of 18 sections have evidence.</p>
      <div className="mapGrid">
        {groups.map((name, i) => {
          const ids = indexes[i],
            done = ids.filter((n) => d.evidence[n]).length;
          return (
            <div key={name}>
              <strong>
                {done === ids.length ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <Circle size={18} />
                )}
                {name} · {done}/{ids.length}
              </strong>
              {ids.map((n) => (
                <a className="underline" key={n} href={"#section-" + n}>
                  {sections[n]}
                </a>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
export function Portfolio({
  block,
  base,
}: {
  block: Extract<Block, { type: "portfolio" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    course = base.slice(0, base.lastIndexOf(":")),
    id = block.id;
  const d = portfolioData(data, course),
    { get, passed } = d;
  const set = (changes: Record<string, string>) =>
    update((r) => editPortfolio(r, course, id, changes));
  function field(k: string, label: string, options?: string[]) {
    const props = {
      value: get(k),
      onChange: (
        e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>,
      ) => set({ [k]: e.target.value }),
    };
    return (
      <label key={k}>
        {label}
        {options ? (
          <select {...props}>
            <option value="">Choose…</option>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : (
          <textarea {...props} rows={2} maxLength={3000} />
        )}
      </label>
    );
  }
  function tick(k: string, label: string) {
    return (
      <label key={k} className="mapVerify">
        <input
          type="checkbox"
          checked={get(k) === "yes"}
          onChange={(e) => set({ [k]: e.target.checked ? "yes" : "" })}
        />
        {label}
      </label>
    );
  }
  function grid(labels: string[], key: string) {
    return (
      <div className="mapGrid">{labels.map((x, i) => field(key + i, x))}</div>
    );
  }
  function fill() {
    const changes: Record<string, string> = {};
    const seed = (key: string, value: string) => {
      if (!get(key).trim() && value) changes[key] = value;
    };
    if (id === "opportunity") d.initial.forEach((v, i) => seed("opp" + i, v));
    if (id === "design") d.blueprint.forEach((v, i) => seed("canvas" + i, v));
    if (id === "evidence")
      [0, 3, 4, 5].forEach((n, i) => {
        const prefix = "test" + i + "-",
          a = d.rel.cases[n],
          b = d.rel.runs[n];
        seed(prefix + "0", a[0]);
        seed(prefix + "2", a[3]);
        seed(prefix + "3", b[1]);
        seed(prefix + "4", b[3] === "Pass" ? "Pass" : "Fail");
      });
    set(changes);
  }
  function download(html: boolean) {
    const body = html
      ? portfolioHTML(d.bodies)
      : sections
          .map((x, i) => i + 1 + ". " + x + "\n" + d.bodies[i])
          .join("\n\n");
    const url = URL.createObjectURL(
      new Blob([body], {
        type: (html ? "text/html" : "text/plain") + ";charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "mettle-portfolio." + (html ? "html" : "txt");
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  const pending = stages.slice(0, stages.indexOf(id)).find((k) => !passed(k));
  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping relLab opLab capLab"
    >
      <span className="label">Capstone · Required</span>
      <h3>{block.title}</h3>
      <p className="muted">
        Use safe practice evidence only. Exclude credentials, private links and
        identifying information. Work is saved in this browser.
      </p>
      {!d.upstream ? (
        <Link className="textLink" href="/learn/ai-workflows/m8-5#work-memo">
          Confirm your decision memo →
        </Link>
      ) : (
        pending && (
          <Link
            className="textLink"
            href={"/learn/ai-workflows/" + lesson(pending) + "#work-" + pending}
          >
            First confirm {names[pending]} →
          </Link>
        )
      )}
      {id === "readiness" && (
        <>
          <p>
            Check the evidence behind each statement. Choose Not yet for
            anything you need to revisit.
          </p>
          {readiness.map((q, i) => (
            <div key={q} className="stack">
              {field("ready" + i, q, ["Yes", "Not yet"])}
              {get("ready" + i) === "Not yet" && (
                <Link
                  className="textLink"
                  href={
                    "/learn/ai-workflows/" +
                    [
                      "m2-5",
                      "m3-1",
                      "m5-2",
                      "m3-4",
                      "m6-6",
                      "m7-6",
                      "m8-2",
                      "m8-5",
                    ][i]
                  }
                >
                  Revisit this evidence →
                </Link>
              )}
            </div>
          ))}
        </>
      )}
      {["opportunity", "design", "evidence"].includes(id) && (
        <button className="textLink" onClick={fill}>
          Fill empty fields from earlier work
        </button>
      )}
      {id === "opportunity" && (
        <>
          <p>
            Check imported details against your selected scope. Keep observed
            problems separate from intended benefits.
          </p>
          {grid(opportunity, "opp")}
        </>
      )}
      {id === "design" && (
        <>
          <h4 className="part">Capstone workflow canvas</h4>
          <div className="capCanvas">
            {canvas.map((label, i) => (
              <div key={label} className={i > 14 ? "forbidden" : ""}>
                {field(
                  "canvas" + i,
                  (i > 14
                    ? "Stop · "
                    : String(i + 1).padStart(2, "0") + " · ") + label,
                )}
              </div>
            ))}
          </div>
          <p>
            For each No, explain the revision or unresolved risk. Return to your
            decision memo if a control gap affects adoption.
          </p>
          {design.map((q, i) => (
            <div key={q} className="mapPair">
              {field("check" + i, q, ["Yes", "No"])}
              {field("note" + i, "Evidence or revision")}
            </div>
          ))}
        </>
      )}

      {id === "evidence" && (
        <>
          <h4 className="part">Test-evidence table</h4>
          <p>
            Verify the suggested matches against Module 6. Supply a distinct
            out-of-scope case and document at least one pause, correction,
            refusal or escalation. Retain failures in the record.
          </p>
          {tests.map((name, i) => (
            <details key={name} className="relCase">
              <summary>
                T-0{i + 1} · {name} · {d.testRows[i][7] || "Pending"}
              </summary>
              <div className="mapGrid">
                {testHead.map((x, j) =>
                  j === 1
                    ? null
                    : field(
                        "test" + i + "-" + j,
                        x,
                        j === 4 ? formats : j === 7 ? outcomes : undefined,
                      ),
                )}
              </div>
            </details>
          ))}
          <DataTable
            columns={testHead}
            rows={d.testRows}
            title="Capstone test evidence"
          />
          {!d.unique && <p>Use a unique ID for each case.</p>}
          {!d.difficult && (
            <p>
              Identify at least one difficult outcome in the final status
              column.
            </p>
          )}
          {field("limits", "Implementation limits and what was simulated")}
          <h4 className="part">Reviewer challenge</h4>
          <p>
            Ask a reviewer to inspect a redacted copy or rehearse the reviewer
            role. Answer from the evidence and identify gaps.
          </p>
          {review.map((q, i) => field("answer" + i, q))}
          {field("questions", "Additional reviewer questions")}
          {field("responses", "Your responses and any follow-up actions")}
        </>
      )}
      {id === "controls" && (
        <>
          <p className="mapNote">
            Module 7 · {d.value.op.status}
            {"\n"}Module 8 · {d.value.get("decision")}
          </p>
          <details>
            <summary>Review the operating plan</summary>
            <div className="muted">{d.value.op.report}</div>
          </details>
          <p>
            Record where the evidence lives. Explain any unresolved issue or why
            a control does not apply. Enter “None” if no issue remains.
          </p>
          {controls.map((name, i) => (
            <details className="relCase" key={name}>
              <summary>
                {name} · {d.controlRows[i][2] || "Pending"}
              </summary>
              <div className="mapGrid">
                {controlHead
                  .slice(1)
                  .map((x, j) =>
                    field(
                      "control" + i + "-" + j,
                      x,
                      j === 1 ? controlStates : undefined,
                    ),
                  )}
              </div>
            </details>
          ))}
          {field(
            "incident",
            "Who stops the workflow and how will an incident be handled?",
          )}
        </>
      )}
      {id === "rehearsal" && (
        <>
          <p>
            Present the project using the ten cues. Then answer the reviewer
            questions above without opening private systems.
          </p>
          <Timer />
          {rehearsal.map((q, i) => field("talk" + i, q.replace(/[;.]$/, "")))}
          {tick(
            "spoken",
            "I rehearsed the presentation and defended my recommendation using the portfolio.",
          )}
        </>
      )}
      {id === "portfolio" && (
        <>
          <div className="mapNote">
            <strong>{d.value.get("decision") || "Decision pending"}</strong>
            <p>{d.value.get("why")}</p>
          </div>
          <Link className="textLink" href="/learn/ai-workflows/m8-5#work-memo">
            Review or change the decision memo →
          </Link>
          {d.conflict && (
            <p role="alert" className="notice warn">
              The adoption recommendation conflicts with open findings. Revisit
              the design, controls or test outcomes, or revise the Module 8
              decision.
            </p>
          )}
          {field(
            "summary",
            "Project summary · purpose, scope, evidence and recommendation",
          )}
          <h4 className="part">Short learner reflection</h4>
          {grid(
            reflection.map((q) => q.replace(/[;.]$/, "")),
            "reflect",
          )}
          {field(
            "sources",
            "Source and reference notes, or explain why none apply",
          )}
          <h4 className="part">Review your 18 sections</h4>
          <p>
            Expand each section and check the exact text before exporting. Edit
            earlier work at its source. Changes reopen dependent confirmations.
          </p>
          {sections.map((name, i) => (
            <div key={name} id={"section-" + i} className="capSection">
              <details>
                <summary>
                  {i + 1}. {name} · {d.evidence[i] ? "Present" : "Incomplete"}
                </summary>
                <div className="muted">
                  {d.bodies[i] || "Add evidence above."}
                </div>
              </details>
              <Link
                className="textLink"
                href={
                  "/learn/ai-workflows/" +
                  [
                    "m9-6#work-portfolio",
                    "m9-2",
                    "m9-2",
                    "m9-2",
                    "m9-3",
                    "m3-3",
                    "m4-5",
                    "m9-3",
                    "m5-2",
                    "m5-3",
                    "m9-4",
                    "m6-6",
                    "m9-5",
                    "m8-4",
                    "m8-2",
                    "m8-5",
                    "m9-6#work-portfolio",
                    "m9-6#work-portfolio",
                  ][i]
                }
              >
                Review source for section {i + 1} →
              </Link>
            </div>
          ))}
          <h4 className="part">Final submission checks</h4>
          {rules.map((q, i) => tick("rule" + i, q))}
          <p className="muted">
            Confirmation records your self-review locally. Nothing is uploaded
            or graded by an assessor.
          </p>
        </>
      )}
      <div className="row">
        <button
          className="btn small"
          disabled={passed(id) || !d.ready(id)}
          onClick={() =>
            update((r) => ({ ...r, passed: [...r.passed, code(course, id)] }))
          }
        >
          Confirm {names[id]}
        </button>
        <span role="status" className="muted">
          {passed(id)
            ? "Confirmed"
            : d.ready(id)
              ? "Ready to confirm"
              : "Complete all fields and required checks."}
        </span>
      </div>
      {id === "portfolio" && passed(id) && d.ready(id) && (
        <>
          <button className="btn" onClick={() => download(true)}>
            <Download size={18} />
            Download portfolio
          </button>
          <button className="textLink" onClick={() => download(false)}>
            Download plain text
          </button>
          <p className="muted">
            Open the offline HTML file in a browser to print or save as PDF.
          </p>
        </>
      )}
    </section>
  );
}
