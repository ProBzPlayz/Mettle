"use client";
import { useProgress } from "./Progress";
import {
  mapping,
  editMap,
  canvas,
  input,
  output,
  review,
  response,
  finish,
  stages,
  type Stage,
} from "@/lib/mapping";
import { projectData, decisions } from "@/lib/opportunity";
import type { Block } from "@/lib/schema";
import { DataTable } from "./OpportunityVisual";
import Link from "next/link";
const titles = {
  canvas: "canvas",
  contract: "contract",
  review: "review gate",
  exceptions: "exception table",
  map: "workflow map",
};
export function Mapping({
  block,
  base,
}: {
  block: Extract<Block, { type: "mapping" }>;
  base: string;
}) {
  const { data, update } = useProgress();
  const course = base.slice(0, base.lastIndexOf(":")),
    id = block.id;
  const d = projectData(data, course),
    m = mapping(data, course);
  const get = (key: string) => data.entries?.[course + ":mapping:" + key] || "";
  const set = (changes: Record<string, string>) =>
    update((r) => editMap(r, course, id, changes));
  const hasRecord = data.passed.includes(course + ":m2-5:record");
  const manual = d.choice !== decisions[0];
  function fill() {
    const changes: Record<string, string> = {};
    const seed = (key: string, value: string) => {
      if (!get(key).trim() && value) changes[key] = value;
    };
    if (id === "canvas") {
      seed("subject", manual ? d.written[1] : d.name(d.main));
      const a = d.description;
      [
        a[1],
        a[2],
        a[4],
        a[6],
        "",
        manual ? "" : d.prev[0],
        a[12],
        a[8],
        "",
        a[10],
        d.prev[7],
        "",
      ].forEach((value, i) => {
        if (!get("status" + i)) seed("c" + i, value);
      });
    }
    if (id === "contract") {
      seed("in0", get("c3"));
      seed("out0", get("c7"));
      seed("out1", get("c0"));
      seed("out8", d.description[12]);
    }
    if (id === "review") {
      seed("r1", get("out0"));
      seed("r2", get("in1"));
      seed("r4", get("out8"));
      seed("r5", get("out9"));
      seed("r3", d.description[13]);
    }
    set(changes);
  }
  function field(
    key: string,
    label: string,
    options?: string[],
    placeholder = "",
  ) {
    const props = {
      value: get(key),
      onChange: (
        e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>,
      ) => set({ [key]: e.target.value }),
    };
    return (
      <label key={key}>
        {label}
        {options ? (
          <select {...props}>
            <option value="">Choose…</option>
            {options.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        ) : (
          <textarea
            {...props}
            rows={2}
            maxLength={key === "out2" ? 500 : 1500}
            placeholder={placeholder}
          />
        )}
      </label>
    );
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([d.report, "\n\n", m.report], {
        type: "text/plain;charset=utf-8",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "mettle-workflow-map.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return (
    <section className="panel stack workbook mapping" id={"work-" + id}>
      <span className="label">
        {id === "map" ? "Project" : id === "contract" ? "Lab" : "Activity"} ·
        Required
      </span>
      <h3>{block.title}</h3>
      <p className="muted">
        Use fictional or anonymised information. Drafts stay in this browser.
      </p>
      {id === "canvas" && (
        <>
          <div className="mapNote">
            {hasRecord ? (
              <>
                <strong>
                  {d.name(d.main)} · {d.choice}
                </strong>
                <p>{d.note}</p>
                {manual && (
                  <p>
                    Map a safer alternative or a redesigned process. Review any
                    reused details before confirming. The original decision
                    still stands.
                  </p>
                )}
              </>
            ) : (
              <Link
                className="textLink"
                href="/learn/ai-workflows/m2-5#work-record"
              >
                Confirm your Module 2 decision record first →
              </Link>
            )}
          </div>
          {hasRecord && (
            <button className="textLink" onClick={fill}>
              Fill empty fields from my decision record
            </button>
          )}
          {field(
            "subject",
            manual
              ? "Safer alternative or redesigned process"
              : "Selected opportunity",
          )}
          <div className="mapAside">
            <p>
              If this box is empty, what would another person need to know
              before carrying out the process safely?
            </p>
            <p>
              Choose a status for every section. You can leave unknown or
              inapplicable answers blank.
            </p>
          </div>
          {canvas.map((name, i) => (
            <div className="mapPair" key={name}>
              {field("c" + i, i + 1 + ". " + name)}
              {field("status" + i, name + " status", [
                "Known",
                "Estimated",
                "Unknown",
                "Not applicable",
              ])}
            </div>
          ))}
        </>
      )}
      {(id === "contract" || id === "review") && (
        <>
          <p className="mapNote">
            {get("subject") || "Start with your canvas in lesson 3.1."} ·{" "}
            {get("c5") || get("status5") || "AI role pending"}
          </p>
          <button className="textLink" onClick={fill}>
            Reuse earlier details in empty fields
          </button>
        </>
      )}
      {id === "contract" && (
        <>
          <h4 className="part">Input specification</h4>
          <div className="mapGrid">
            {input.map((name, i) =>
              field(
                "in" + i,
                name,
                i === 2 ? ["Yes", "No", "Unclear"] : undefined,
              ),
            )}
          </div>
          {get("in2") && get("in2") !== "Yes" && (
            <p className="notice">
              Keep this as a design exercise. Stop before using this source
              until approval is clear.
            </p>
          )}
          <h4 className="part">Output contract</h4>
          <div className="mapGrid">
            {output.map((name, i) =>
              field(
                "out" + i,
                name,
                undefined,
                i === 2 ? "One field per line or separated by commas" : "",
              ),
            )}
          </div>
          <h4 className="part">Relationship check</h4>
          <p>
            Every required output field must have a source, a defined
            calculation or transformation, or an explicit “unknown” rule.
          </p>
          <p className="mapNote">
            Available inputs ·{" "}
            {get("in4") || "List required input fields above."}
          </p>
          {m.fields.map((name) => (
            <div className="mapPair" key={name}>
              {field("rule:" + name, name, [
                "Source",
                "Calculation or transformation",
                "Unknown rule",
              ])}
              {field("basis:" + name, "Source reference or rule for " + name)}
            </div>
          ))}
        </>
      )}
      {id === "review" && (
        <>
          <p>
            Specify a correction path, an escalation path and a stop condition.
            Describe who has authority at each step.
          </p>
          <div className="mapGrid">
            {review.map((name, i) => field("r" + i, name))}
          </div>
        </>
      )}

      {id === "exceptions" && (
        <>
          <p>
            Complete all five paths. Include the correction procedure if
            reversal is impossible.
          </p>
          {m.paths.map((name, i) => (
            <div className="stack" key={i}>
              <h4 className="part">
                <span>{i + 1}</span>
                {i < 5 ? name : "Additional exception"}
              </h4>
              {i >= 5 && field("name" + i, "Exception")}
              <div className="mapGrid">
                {response.map((title, j) => field("e" + i + "-" + j, title))}
              </div>
            </div>
          ))}
          <div className="row">
            {m.paths.length < 15 && (
              <button
                className="textLink"
                onClick={() => set({ extra: String(m.paths.length - 4) })}
              >
                Add exception
              </button>
            )}
            {m.paths.length > 5 && (
              <button
                className="textLink"
                onClick={() => set({ extra: String(m.paths.length - 6) })}
              >
                Exclude last extra path
              </button>
            )}
          </div>
          {m.ready.exceptions && (
            <DataTable
              columns={["Exception", ...response]}
              rows={m.sheet.paths}
              title="Exception table"
            />
          )}
        </>
      )}
      {id === "map" && (
        <>
          <p>
            Bring your canvas, contract, review gate and exception paths
            together. Check that the process still fits your Module 2 decision.
          </p>
          {(["canvas", "contract", "review", "exceptions"] as Stage[]).map(
            (k) => (
              <Link
                className="textLink"
                key={k}
                href={"/learn/ai-workflows/" + stages[k] + "#work-" + k}
              >
                {m.passed(k) ? "✓ Review" : "Confirm"} {titles[k]} →
              </Link>
            ),
          )}
          {finish.map((name, i) => field("final" + i, name))}
          <details>
            <summary>Preview project package · Modules 0–3</summary>
            <div className="muted">{d.report + "\n\n" + m.report}</div>
          </details>
          <label className="mapVerify">
            <input
              type="checkbox"
              checked={get("verified") === "yes"}
              onChange={(e) => set({ verified: e.target.checked ? "yes" : "" })}
            />
            Another person could follow my map and identify where information
            enters, where AI assists, where a human decides, what happens when
            the normal path fails, and how the process stops or is corrected.
          </label>
        </>
      )}
      <div className="row">
        <button
          className="btn small"
          disabled={!m.ready[id] || m.passed(id)}
          onClick={() =>
            update((r) => ({ ...r, passed: [...r.passed, m.code(id)] }))
          }
        >
          Confirm {titles[id]}
        </button>
        <span role="status" className="muted">
          {m.passed(id)
            ? "Confirmed"
            : m.ready[id]
              ? "Ready to confirm"
              : "Complete the remaining fields and requirements."}
        </span>
      </div>
      {id === "map" && m.passed(id) && (
        <button className="textLink" onClick={download}>
          Download workflow package
        </button>
      )}
    </section>
  );
}
