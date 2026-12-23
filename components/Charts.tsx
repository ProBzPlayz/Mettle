"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, Download } from "lucide-react";
import type { Block } from "@/lib/schema";
import {
  charts,
  chartKey,
  editChart,
  guide,
  hints,
  steps,
  type Point,
} from "@/lib/charts";
import { comparisonData } from "@/lib/comparison";
import { findingsData } from "@/lib/findings";
import { useProgress } from "./Progress";

const path = [
  "Analysis question",
  "Finding and measure",
  "Appropriate visual form",
  "Labels and context",
  "Review for distortion",
  "Audience-ready visual",
];
const points = (labels: string[], values: (number | null)[]) =>
  labels.map((label, i) => ({
    label,
    value: values[i],
    raw: String(values[i]),
  }));
const sample = points(["General", "Billing", "Technical"], [40, 30, 50]);
function Chart({
  rows,
  unit,
  type = "Bar chart",
  floor = 0,
  limit,
  focus = false,
}: {
  rows: Point[];
  unit: string;
  type?: string;
  floor?: number;
  limit?: number;
  focus?: boolean;
}) {
  if (rows.length < 2 || rows.some((x) => x.value !== null && x.value < floor))
    return (
      <p>Check the labels and values or use a table for negative numbers.</p>
    );
  const top = limit || Math.max(...rows.map((r) => r.value ?? 0)) || 1;
  const fraction = (x: number) => (x - floor) / (top - floor);
  if (type === "Line chart") {
    const x = (i: number) => 15 + (i * 330) / (rows.length - 1),
      y = (v: number) => 145 - 125 * fraction(v);
    return (
      <div className="linePlot">
        <b>
          {unit} · 0 to {top}
        </b>
        <svg viewBox="0 0 360 180" aria-hidden="true">
          {[20, 82.5, 145].map((v) => (
            <line
              key={v}
              x1="15"
              x2="345"
              y1={v}
              y2={v}
              stroke="currentColor"
              opacity=".35"
            />
          ))}
          {rows.map(({ value: v, label }, i) => {
            const prev = rows[i - 1]?.value;
            return (
              <g key={label}>
                {v === null ? (
                  <path
                    d={"M" + x(i) + " 20v125"}
                    stroke="currentColor"
                    strokeDasharray="4 5"
                  />
                ) : (
                  <>
                    {prev != null && (
                      <line
                        x1={x(i - 1)}
                        y1={y(prev)}
                        x2={x(i)}
                        y2={y(v)}
                        stroke="currentColor"
                        strokeWidth="3"
                      />
                    )}
                    <circle cx={x(i)} cy={y(v)} r="5" fill="currentColor" />
                  </>
                )}
                {(rows.length <= 10 || i === 0 || i === rows.length - 1) && (
                  <text
                    x={x(i)}
                    y="168"
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize={13}
                  >
                    {i + 1}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <p>
          Period numbers follow the table below. Gaps mark missing observations.
        </p>
      </div>
    );
  }
  return (
    <div className="honestBars">
      <b>{unit}</b>
      {rows.map(({ label, value, raw }) => (
        <div className="barRow" key={label}>
          <div>
            <span>{label}</span>
            <b>{value === null ? "Missing" : raw}</b>
          </div>
          <div className="barTrack" aria-hidden="true">
            {value !== null && (
              <i
                className={
                  type === "Dot plot" ? "plotDot" : focus ? "focusBar" : ""
                }
                style={
                  type === "Dot plot"
                    ? { left: fraction(value) * 100 + "%" }
                    : { width: fraction(value) * 100 + "%" }
                }
              />
            )}
          </div>
        </div>
      ))}
      <div className="barTicks">
        <span>{floor}</span>
        <span>{Number(((floor + top) / 2).toPrecision(6))}</span>
        <span>{top}</span>
      </div>
    </div>
  );
}
export function ChartVisual({
  block: { title, layout },
}: {
  block: Extract<Block, { type: "chartVisual" }>;
}) {
  const [idx, pick] = useState(0),
    [floor, set] = useState(38);
  const labels = [
    "Title",
    "Unit",
    "Labels",
    "Scale",
    "Annotation",
    "Source",
    "Limit",
  ];
  const notes = [
    "Name the measure, period and population.",
    "Requests are counts of enquiry records.",
    "Months are printed directly instead of using a colour key.",
    "The scale starts at zero with equal increments.",
    "February has no extract. A missing period is different from zero requests.",
    "Identify the synthetic source and its version.",
    "A full-quarter total cannot be inferred from two months.",
  ];
  return (
    <figure className="panel stack analysisChart chartLesson">
      <figcaption>
        <span className="label">Visual guide</span>
        <h3>{title}</h3>
      </figcaption>
      {layout === "path" ? (
        <ol>
          {path.map((x, i) => (
            <li key={x}>
              <b>
                0{i + 1} · {x}
              </b>
              {i === 4 && (
                <p>
                  If the chart changes the apparent meaning, revise the scale,
                  context or chart type.
                </p>
              )}
              {i < 5 && <ArrowDown size={16} />}
            </li>
          ))}
        </ol>
      ) : layout === "guide" ? (
        <>
          {guide.map(([q, form, risk], i) => (
            <button
              className="choiceGuide"
              key={q}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {q}
              <strong>{form}</strong>
            </button>
          ))}
          <p className="mapTile" role="status">
            Watch for · {guide[idx][2]}
          </p>
        </>
      ) : layout === "scale" ? (
        <>
          <div className="mapGrid">
            {[0, floor].map((v, i) => (
              <div className="mapTile stack" key={i}>
                <b>{i ? "B · Adjustable" : "A · Full scale"}</b>
                <Chart
                  rows={points(["Group A", "Group B"], [40, 50])}
                  floor={v}
                  limit={60}
                  focus={!!i}
                  unit="Cases"
                />
              </div>
            ))}
          </div>
          <label>
            Chart B baseline · {floor}
            <input
              type="range"
              min="0"
              max="39"
              value={floor}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <p role="status">
            The difference stays at 10 cases. The longer bar appears{" "}
            {Number(((50 - floor) / (40 - floor)).toFixed(2))} times as long in
            B.
          </p>
          <b>The values are unchanged, but the visual impression is not.</b>
          <p>
            A focused axis can help with other chart types when the scale is
            explicit. For bars, preserve the zero baseline so lengths represent
            the values.
          </p>
        </>
      ) : layout === "anatomy" ? (
        <>
          <div className="mapTile stack">
            <b>Recorded synthetic service requests · January–March 2026</b>
            <Chart
              rows={points(["January", "February", "March"], [40, null, 50])}
              unit="Requests"
              limit={60}
            />
            <b>February · extract unavailable</b>
            <p>Source · Synthetic service register v02</p>
            <p>Only two complete months are available.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {labels.map((label, i) => (
              <button
                key={label}
                aria-pressed={idx === i}
                onClick={() => pick(i)}
              >
                {i + 1} · {label}
              </button>
            ))}
          </div>
          <p role="status">{notes[idx]}</p>
        </>
      ) : (
        <>
          <div className="mapGrid">
            <div className="mapTile stack">
              <b>Before · Monthly results</b>
              <div className="noisyBars">
                {sample.map((r, i) => (
                  <div key={r.label}>
                    {r.label} service enquiry department
                    <div
                      style={{
                        width: (r.value ?? 0) * 1.7 + "%",
                        background: ["#734687", "#aa4230", "#17648a"][i],
                      }}
                    >
                      {r.value?.toFixed(5)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mapTile stack">
              <b>After · Which category received the most requests?</b>
              <Chart unit="Requests" rows={[sample[2], sample[0], sample[1]]} />
              <p>
                Technical led with 50 requests, ahead of General (40) and
                Billing (30).
              </p>
              <small>Source · Fictional April register, 120 records.</small>
            </div>
          </div>
          <b>Remove decoration, not evidence.</b>
        </>
      )}
    </figure>
  );
}

const help = {
  match: "Choose a useful first visual for each question and explain one risk.",
  axes: "Inspect a safe chart, such as the scale example above. Explain what you would keep or revise.",
  caption:
    "Replace the vague title with a description a reader can interpret without seeing the chart.",
  quality:
    "Check one practice visual. Record evidence for each pass and describe any needed revisions.",
  dashboard:
    "Build two or three panels from safe summary values. Explain why each visual fits. Exact values appear in a table with every panel.",
};
const exportStyle =
  "body{font:17px/1.5 system-ui;color:#183d33;margin:auto;padding:5%;max-width:740px;overflow-wrap:anywhere}section{border:1px solid #b5cdc0;padding:20px;margin:22px 0;border-radius:15px;break-inside:avoid}table{border-collapse:collapse;width:100%}td,th{padding:8px;border:1px solid #b5cdc0;text-align:left}.barRow>div:first-child,.barTicks{display:flex;justify-content:space-between;gap:8px}.barTrack{position:relative;background:#e3efe9;height:14px;margin:5px 0 10px}.barTrack i{display:block;height:100%;background:#145740}.barTrack .plotDot{position:absolute;width:14px;transform:translateX(-50%);border-radius:50%}svg{width:100%}pre{white-space:pre-wrap;font:inherit}";
function download(name: string, content: string, mime = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], { type: mime + ";charset=utf-8" }),
  );
  a.download = "mettle-" + name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function ChartLab({
  block: { id, title },
  base,
}: {
  block: Extract<Block, { type: "chartLab" }>;
  base: string;
}) {
  const { data, update } = useProgress(),
    [show, review] = useState(false),
    preview = useRef<HTMLDivElement>(null);
  const c = base.slice(0, base.lastIndexOf(":")),
    d = charts(data, c),
    prior = comparisonData(data, c),
    findings = findingsData(data, c);
  const get = (k: string) => d.get(id, k),
    final = id === "dashboard",
    groups = d.groups(id),
    fields = groups.flatMap((g) => g.items);
  const change = (patch: Record<string, string>) =>
    update((r) => editChart(r, c, id, patch));
  const issue = d.validate(id);
  const def = (k: string) => prior.get("definition", k),
    v = (k: string) => prior.get("comparison", k);
  const series = [
    def("d1") + " | " + v("v0").replace("%", ""),
    def("d2") + " | " + v("v1").replace("%", ""),
  ].join("\n");
  const fill: Record<string, string> = {
    d0: findings.get("findings", "s3"),
    d1: data.entries?.[c + ":analysis:brief2"] || "",
    d2: v("v4"),
    d3: v("n0"),
    e0: v("v5"),
    e1: findings.source(),
    e2: v("n1"),
    e3: v("r4"),
    e5: v("n3"),
    "p0-0": def("d0"),
    "p0-2": [def("d4"), v("v3")].filter(Boolean).join(" · "),
    "p0-4": v("v0") && v("v1") ? series : "",
  };
  const blanks = Object.fromEntries(
    Object.entries(fill).filter(([k, x]) => x && !get(k).trim()),
  );
  function exportBoard() {
    if (!preview.current) return;
    const doc = document.implementation.createHTMLDocument(
      "Mettle · Evidence dashboard",
    );
    doc.documentElement.lang = "en";
    const style = doc.createElement("style");
    style.textContent = exportStyle;
    const meta = doc.createElement("meta");
    meta.setAttribute("charset", "utf-8");
    const screen = doc.createElement("meta");
    screen.name = "viewport";
    screen.content = "width=device-width, initial-scale=1";
    const policy = doc.createElement("meta");
    policy.httpEquiv = "Content-Security-Policy";
    policy.content = "default-src 'none'; style-src 'unsafe-inline'";
    doc.head.prepend(meta, screen, policy, style);
    doc.body.append(preview.current.cloneNode(true));
    const pre = doc.createElement("pre");
    pre.textContent = d.notes(steps.slice(0, 4));
    doc.body.append(pre);
    download(
      "evidence-dashboard.html",
      "<!doctype html>" + doc.documentElement.outerHTML,
      "text/html",
    );
  }
  return (
    <section
      id={"work-" + id}
      className="panel stack workbook mapping analysisLab chartLab"
    >
      <span className="label">
        Required · {fields.filter((x) => get(x.key).trim()).length} of{" "}
        {fields.length} fields
      </span>
      <h3>{title}</h3>
      <p>{help[id]}</p>
      <p className="muted">
        Use safe examples only.
      </p>
      {final && (
        <>
          <div className="mapTile stack">
            <Link
              className="textLink"
              href="/learn/data-analysis/m5-6#work-comparison"
            >
              Comparison analysis · 5.6 →
            </Link>
            <details>
              <summary>Review findings and comparison</summary>
              <div className="whitespace-pre-wrap">
                {findings.notes(["findings"])}
                {"\n\n"}
                {prior.result()}
              </div>
            </details>
            {Object.keys(blanks).length > 0 && (
              <button className="textLink" onClick={() => change(blanks)}>
                Use earlier answers in blank fields
              </button>
            )}
            {d.revisions.length > 0 && (
              <p>Review before export · {d.revisions.join(" · ")}</p>
            )}
          </div>
          <label className="mapVerify">
            <input
              type="checkbox"
              checked={get("third") === "yes"}
              onChange={(e) => change({ third: e.target.checked ? "yes" : "" })}
            />
            Include a third panel
          </label>
          <p>
            Enter one row per line, for example <code>January | 40</code>. Use{" "}
            <code>NA</code> for a missing observation. Enter percentages as
            numbers and put % in the unit. Use lines only for equally spaced
            periods in chronological order. Include missing periods explicitly.
          </p>
        </>
      )}
      {groups.map(({ title, items }, i) => (
        <div key={title} className="stack">
          <h4>{title}</h4>
          <div className="mapGrid">
            {items.map(({ key: k, label, options }, j) => (
              <label
                key={k}
                className={
                  k.endsWith("-4") ||
                  (items.length % 2 && j === items.length - 1)
                    ? "col-span-full"
                    : ""
                }
              >
                {label}
                {options ? (
                  <select
                    value={get(k)}
                    onChange={(e) => change({ [k]: e.target.value })}
                  >
                    <option value="">Choose…</option>
                    {options.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                ) : (
                  <textarea
                    rows={k.endsWith("-4") ? 4 : 2}
                    maxLength={2000}
                    value={get(k)}
                    onChange={(e) => change({ [k]: e.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
          {id === "match" && get(items[0].key) && (
            <p className="mapTile" role="status">
              {d.match(i) ? "Suitable choice. " : "Try another form. "}
              {hints[i]}
            </p>
          )}
        </div>
      ))}
      {id === "caption" && <p className="mapTile">{d.caption()}</p>}

      {final && (
        <div ref={preview} className="boardPreview stack">
          <span className="label">
            {findings.simulation ? "Simulated exercise" : "Project"} ·{" "}
            {d.passed(id) ? "Self-reviewed" : "Draft"}
          </span>
          <h3>{get("d0") || "Evidence dashboard"}</h3>
          <p>
            {get("d1")} · {get("d2")}
          </p>
          <b>{get("d3")}</b>
          {d.panels.map((p, i) => {
            const limit =
              Math.max(
                ...d.panels
                  .filter(
                    (x) =>
                      x.unit.trim().toLowerCase() ===
                      p.unit.trim().toLowerCase(),
                  )
                  .flatMap((x) => x.points.map((r) => r.value ?? 0)),
                0,
              ) || 1;
            return (
              <section className="mapTile stack" key={i}>
                <h4>{p.title || "Panel " + (i + 1)}</h4>
                <p>{p.question}</p>
                {p.type && p.type !== "Table" && (
                  <Chart
                    rows={p.points}
                    unit={p.unit}
                    type={p.type}
                    limit={limit}
                  />
                )}
                <p>{p.alt}</p>
                {p.points.length > 0 && (
                  <table>
                    <caption>Exact values · {p.unit}</caption>
                    <thead>
                      <tr>
                        <th scope="col">Label</th>
                        <th scope="col">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {p.points.map((r, j) => (
                        <tr key={r.label}>
                          <th scope="row">
                            {p.type === "Line chart" ? j + 1 + " · " : ""}
                            {r.label}
                          </th>
                          <td>{r.value === null ? "Missing" : r.raw}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                <p>Why this form · {p.why}</p>
              </section>
            );
          })}
          {[
            "Definitions",
            "Source",
            "Limits",
            "Missing or unusual values",
            "Text summary",
            "Next step",
            "Review notes",
          ].map((label, i) => (
            <p key={label}>
              <b>{label}</b> · {get("e" + i)}
            </p>
          ))}
        </div>
      )}
      <label className="mapVerify">
        <input
          type="checkbox"
          checked={get("review") === "yes"}
          onChange={(e) => change({ review: e.target.checked ? "yes" : "" })}
        />
        {final
          ? "I verified the exact values, scales, source notes, text alternatives and revisions against my findings."
          : "I reviewed my answers against the evidence."}
      </label>
      <p role="status">
        {d.passed(id)
          ? "Confirmed in this browser."
          : show
            ? issue ||
              (!get("review")
                ? "Review your work and tick the confirmation."
                : "Ready to confirm.")
            : "Written responses use self-review."}
      </p>
      <div className="flex flex-wrap gap-4">
        <button
          className="btn small"
          disabled={d.passed(id)}
          onClick={() => {
            review(true);
            if (!issue && get("review") === "yes")
              update((r) => ({
                ...r,
                passed: [...new Set([...r.passed, chartKey(c, id)])],
              }));
          }}
        >
          Confirm{" "}
          {
            [
              "chart choices",
              "axes",
              "description",
              "quality review",
              "dashboard",
            ][steps.indexOf(id)]
          }
        </button>
        {final ? (
          <button
            className="textLink"
            disabled={!d.passed(id) || !!issue}
            onClick={exportBoard}
          >
            <Download size={16} />
            Export dashboard
          </button>
        ) : (
          <button
            className="textLink"
            onClick={() => download(id + ".txt", d.notes([id]))}
          >
            <Download size={16} />
            Export notes
          </button>
        )}
      </div>
    </section>
  );
}
