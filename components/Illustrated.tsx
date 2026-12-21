import {
  Repeat2,
  Target,
  Workflow,
  UserCheck,
  ClipboardCheck,
  ChartNoAxesCombined,
  FileText,
  OctagonX,
  ArrowRight,
  TriangleAlert,
} from "lucide-react";
import { DataTable } from "./OpportunityVisual";
import type { Block } from "@/lib/schema";
function inline(s: string) {
  return s
    .split("**")
    .map((part, i) =>
      i % 2 ? (
        <strong key={i}>{part}</strong>
      ) : (
        part
          .split("\x60")
          .map((piece, j) => (j % 2 ? <code key={j}>{piece}</code> : piece))
      ),
    );
}
export function Reading({
  block: b,
}: {
  block: Extract<Block, { type: "reading" }>;
}) {
  const parts = b.text
    .split(/(\x60{3}[\s\S]*?\x60{3})/)
    .flatMap((section, i) =>
      i % 2 ? [section] : section.trim().split(/\n\n+/).filter(Boolean),
    );
  const title = {
    text: "",
    example: "Worked example",
    warning: "",
    recap: "Lesson recap",
    summary: "Module recap",
  }[b.style];
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i],
      match = p.match(/^(1\. |- )/);
    if (p.startsWith("\x60\x60\x60"))
      lines.push(
        <pre key={i}>
          <code>{p.slice(3, -3).trim()}</code>
        </pre>,
      );
    else if (match) {
      const Tag = match[1] === "- " ? "ul" : "ol";
      const items = [];
      do {
        items.push(<li key={i}>{inline(parts[i].slice(match[1].length))}</li>);
      } while (parts[i + 1]?.startsWith(match[1]) && ++i);
      lines.push(<Tag key={i}>{items}</Tag>);
    } else if (p.startsWith("> "))
      lines.push(<blockquote key={i}>{inline(p.slice(2))}</blockquote>);
    else if (p.startsWith("### "))
      lines.push(<h3 key={i}>{inline(p.slice(4))}</h3>);
    else if (p.startsWith("| ")) {
      const [columns, , ...rows] = p.split("\n").map((row) =>
        row
          .split("|")
          .slice(1, -1)
          .map((x) => x.trim()),
      );
      lines.push(
        <DataTable
          key={i}
          title={columns.join(" · ")}
          columns={columns}
          rows={rows}
        />,
      );
    } else if (p.startsWith("## ")) lines.push(<h2 key={i}>{p.slice(3)}</h2>);
    else if (b.style === "example" && i === 0)
      lines.push(<h3 key={i}>{inline(p)}</h3>);
    else lines.push(<p key={i}>{inline(p)}</p>);
  }
  return (
    <div className={"prose " + b.style}>
      {title && <span className="label">{title}</span>}
      {b.style === "warning" && <TriangleAlert />}
      {lines}
    </div>
  );
}
const symbols = [
  Repeat2,
  Target,
  Workflow,
  UserCheck,
  ClipboardCheck,
  ChartNoAxesCombined,
];
export function Plate({
  block: b,
}: {
  block: Extract<Block, { type: "plate" }>;
}) {
  const { items, layout } = b;
  return (
    <figure className={"plate " + layout}>
      <figcaption>{b.title}</figcaption>
      {layout === "compare" ? (
        <table>
          <thead>
            <tr>
              <th>Current process</th>
              <th>Proposed process</th>
            </tr>
          </thead>
          <tbody>
            {[9, 10, 11, 12, 15, 16, 17, 14, 18].map((end, i) => (
              <tr key={i}>
                <td>{items[i]}</td>
                <td>{items[end]}</td>
              </tr>
            ))}
            <tr>
              <td>Current steps</td>
              <td>{items[13]}</td>
            </tr>
          </tbody>
        </table>
      ) : layout === "ladder" ? (
        <>
          <ol>
            {items.map((row, i) => {
              const [name, text] = row.split(" — ");
              return (
                <li key={i}>
                  <b>0{i + 1}</b>
                  <div>
                    <strong>{inline(name)}</strong>
                    <p>{text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <p>
            The higher the consequence of an error, the stronger the required
            controls.
          </p>
        </>
      ) : (
        <>
          <ol>
            {items.map((x, i) => {
              const Icon =
                layout === "chain" ? FileText : symbols[i] || Workflow;
              return (
                <li key={x}>
                  <div>
                    <Icon aria-hidden />
                    {layout === "chain" && <small>0{i + 1}</small>}
                    <span>{x}</span>
                  </div>
                  {i < items.length - 1 && (
                    <ArrowRight className="connector" size={16} />
                  )}
                  {layout === "flow" && i === 2 && (
                    <aside>
                      <OctagonX size={18} />
                      <strong>Keep manual or reject</strong>
                      <span>Not every task should be automated.</span>
                    </aside>
                  )}
                </li>
              );
            })}
          </ol>
          {layout === "chain" && (
            <p>Each stage depends on the evidence collected before it.</p>
          )}
        </>
      )}
    </figure>
  );
}
