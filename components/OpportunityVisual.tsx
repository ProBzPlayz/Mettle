import {
  ArrowDown,
  ArrowRight,
  Check,
  RotateCcw,
  OctagonX,
} from "lucide-react";
import type { Block } from "@/lib/schema";

export function DataTable({
  columns,
  rows,
  title,
}: {
  columns: string[];
  rows: string[][];
  title: string;
}) {
  return (
    <div className="opTable" role="region" aria-label={title} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) =>
                j ? (
                  <td key={j}>{cell || "—"}</td>
                ) : (
                  <th key={j} scope="row">
                    {cell}
                  </th>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function OpVisual({
  block: b,
}: {
  block: Extract<Block, { type: "opVisual" }>;
}) {
  const rows = b.rows;
  return (
    <figure className={"opFigure " + b.layout + " plate"}>
      <figcaption>{b.title}</figcaption>
      {b.layout === "triangle" && (
        <>
          <svg
            className="venn"
            viewBox="0 0 500 365"
            role="img"
            aria-label="Only the overlap of value, feasibility and safety is worth examining."
          >
            <g fillOpacity=".61" strokeWidth="1.4">
              <circle
                cx="250"
                cy="129"
                r="122"
                fill="#f7d98b"
                stroke="#b68933"
              />
              <circle
                cx="175"
                cy="232"
                r="122"
                fill="#a7d5ed"
                stroke="#528eaa"
              />
              <circle
                cx="325"
                cy="232"
                r="122"
                fill="#9bd2a8"
                stroke="#438c5c"
              />
            </g>
            <path
              d="M250 60 L122 273 H378Z"
              fill="none"
              stroke="currentColor"
              strokeDasharray="3 6"
              opacity=".36"
            />
            <g
              textAnchor="middle"
              fill="currentColor"
              fontSize="21"
              fontWeight="650"
            >
              <text x="250" y="53">
                Value
              </text>
              <text x="133" y="300">
                Feasibility
              </text>
              <text x="367" y="300">
                Safety
              </text>
              <rect
                x="180"
                y="158"
                width="140"
                height="64"
                rx="20"
                fill="var(--action)"
              />
              <text x="250" y="184" fill="white" fontSize="18">
                Worth
                <tspan x="250" dy="21">
                  examining
                </tspan>
              </text>
            </g>
          </svg>
          <dl>
            {rows.map((row, i) => {
              const [term, note] = row
                .replaceAll("**", "")
                .split(i < 3 ? ": " : " → ");
              return (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{note}</dd>
                </div>
              );
            })}
          </dl>
        </>
      )}
      {b.layout === "narrow" && (
        <>
          <ol>
            {rows.map((r, i) => (
              <li key={r}>
                {i > 0 && <ArrowDown size={18} />}
                {r}
              </li>
            ))}
          </ol>
          <p>
            A narrower task is easier to understand, test, review, and stop.
          </p>
        </>
      )}
      {b.layout === "filters" && (
        <ol>
          {rows.map((row, i) => (
            <li key={row}>
              <small>Gate {i + 1}</small>
              <div>
                <strong>{row.split("|")[0]}</strong>
                <p>{row.split("|")[1]}</p>
                <div className="opOutcomes">
                  <span>
                    <Check />
                    Continue
                  </span>
                  <span>
                    <RotateCcw />
                    Redesign
                  </span>
                  <span>
                    <OctagonX />
                    Stop
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
      {b.layout === "tree" && (
        <>
          <p className="treeRoot">
            Is this proposed use acceptable as currently described?
          </p>
          <ol>
            {rows.map((r) => {
              const [q, a] = r.split(" → ");
              return (
                <li key={q}>
                  <span>{q}</span>
                  <ArrowRight size={16} />
                  <strong>{a}</strong>
                </li>
              );
            })}
          </ol>
        </>
      )}
      {b.layout === "matrix" && (
        <>
          <DataTable
            title={b.title}
            columns={rows}
            rows={[
              [
                "Internal summaries",
                "Moderate",
                "Strong",
                "Strong",
                "Strong",
                "Moderate",
                "Strong",
                "Moderate",
                "Review time",
                "Continue",
              ],
              [
                "Automatic eligibility",
                "Strong",
                "Unknown",
                "Weak",
                "Weak",
                "High",
                "Weak",
                "Moderate",
                "Qualified oversight",
                "Reject",
              ],
              [
                "Annual event details",
                "Weak",
                "Weak",
                "Strong",
                "Strong",
                "Low",
                "Strong",
                "Low",
                "Frequency",
                "Keep manual",
              ],
            ]}
          />
          <p>
            Illustrative ratings · Scroll across to compare the trade-offs.
            Unknown ratings show where evidence is missing.
          </p>
        </>
      )}
    </figure>
  );
}
