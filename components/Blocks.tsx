"use client";
import { useState } from "react";
import { Download, ArrowRight } from "lucide-react";
import type { Block } from "@/lib/schema";
import { Reading, Plate } from "./Illustrated";
import { Choice, Series, Workbook } from "./Workshop";
import { Atlas, Sorting, Screen, Journal } from "./Foundations";
import { Opportunity } from "./Opportunity";
import { OpVisual } from "./OpportunityVisual";
import { Mapping } from "./Mapping";
import { MapVisual } from "./MapVisual";
import { Instruction } from "./Instruction";
import { InstructionVisual } from "./InstructionVisual";
import { PrototypeLab } from "./PrototypeLab";
import { PrototypeVisual } from "./PrototypeVisual";
import { Reliability } from "./Reliability";
import { ReliabilityVisual } from "./ReliabilityVisual";
import { Operation } from "./Operation";
import { OperationVisual } from "./OperationVisual";
import { ValueLab } from "./ValueLab";
import { ValueVisual } from "./ValueVisual";
import { Portfolio, PortfolioVisual } from "./Portfolio";
import { AnalysisLab, AnalysisVisual } from "./Analysis";
import { FrameLab, FrameVisual } from "./Framing";
import { InspectionLab, InspectionVisual } from "./Inspection";
import { PrepLab, PrepVisual } from "./Preparation";
import { FindingsLab, FindingsVisual } from "./Findings";
import { CompareLab, CompareVisual } from "./Comparison";
import { ChartLab, ChartVisual } from "./Charts";
import { LimitsLab, LimitsVisual } from "./Limits";
import { DecisionLab, DecisionVisual } from "./Decision";
import { CapLab, CapVisual } from "./Capstone";
import { CyberLab, CyberCycle } from "./Cyber";
import { DependencyLab, DependencyVisual } from "./Dependencies";
import { IdentityLab, IdentityVisual } from "./Identity";
import { DeviceLab, DeviceVisual } from "./Devices";
import {
  CommunicationLab,
  PaymentSequence,
  PauseVisual,
} from "./Communication";
import { PrivacyLab, LifecycleVisual } from "./Privacy";
import { CloudLab, CloudVisual } from "./Cloud";
import {IncidentLab,IncidentVisual} from "./Incident";
import { Practice } from "./Activity";
export function Resource({
  item,
}: {
  item: Extract<Block, { type: "resource" }>;
}) {
  const [state, set] = useState("");
  async function download() {
    set("busy");
    try {
      const res = await fetch(item.file);
      if (!res.ok) throw Error();
      const href = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = href;
      a.download = item.file.split("/").pop()!;
      a.click();
      setTimeout(() => URL.revokeObjectURL(href), 30000);
      set("");
    } catch {
      set("error");
    }
  }
  return (
    <div className="panel stack">
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      <span className="muted">
        {item.file.split(".").pop()?.toUpperCase()}{" "}
        {item.source && " · " + item.source}
      </span>
      <button
        className="textLink"
        disabled={state === "busy"}
        onClick={download}
      >
        <Download size={18} />
        {state === "busy" ? "Preparing file…" : "Download"}
      </button>
      {state === "error" && (
        <p role="alert">
          Download unavailable. Check your connection and try again.
        </p>
      )}
    </div>
  );
}
export function RenderBlock({ item: b, base }: { item: Block; base: string }) {
  const [active, select] = useState(0);
  if (b.type === "mapping") return <Mapping block={b} base={base} />;
  if (b.type === "mapVisual") return <MapVisual block={b} />;
  if (b.type === "instruction") return <Instruction block={b} base={base} />;
  if (b.type === "instructionVisual") return <InstructionVisual block={b} />;
  if (b.type === "prototypeLab") return <PrototypeLab block={b} base={base} />;
  if (b.type === "prototypeVisual") return <PrototypeVisual block={b} />;
  if (b.type === "reliability") return <Reliability block={b} base={base} />;
  if (b.type === "reliabilityVisual") return <ReliabilityVisual block={b} />;
  if (b.type === "operation") return <Operation block={b} base={base} />;
  if (b.type === "operationVisual") return <OperationVisual block={b} />;
  if (b.type === "valueLab") return <ValueLab block={b} base={base} />;
  if (b.type === "valueVisual") return <ValueVisual block={b} />;
  if (b.type === "portfolio") return <Portfolio block={b} base={base} />;
  if (b.type === "portfolioVisual")
    return <PortfolioVisual block={b} base={base} />;
  if (b.type === "capLab") return <CapLab block={b} base={base} />;
  if (b.type === "capVisual") return <CapVisual title={b.title} />;
  if (b.type === "decisionLab") return <DecisionLab block={b} base={base} />;
  if (b.type === "decisionVisual") return <DecisionVisual block={b} />;
  if (b.type === "limitsLab") return <LimitsLab block={b} base={base} />;
  if (b.type === "limitsVisual") return <LimitsVisual block={b} />;
  if (b.type === "chartLab") return <ChartLab block={b} base={base} />;
  if (b.type === "chartVisual") return <ChartVisual block={b} />;
  if (b.type === "compareLab") return <CompareLab block={b} base={base} />;
  if (b.type === "compareVisual") return <CompareVisual block={b} />;
  if (b.type === "findingsLab") return <FindingsLab block={b} base={base} />;
  if (b.type === "findingsVisual") return <FindingsVisual block={b} />;
  if (b.type === "prepLab") return <PrepLab block={b} base={base} />;
  if (b.type === "prepVisual") return <PrepVisual block={b} />;
  if (b.type === "inspectionLab")
    return <InspectionLab block={b} base={base} />;
  if (b.type === "inspectionVisual") return <InspectionVisual block={b} />;
  if (b.type === "frameLab") return <FrameLab block={b} base={base} />;
  if (b.type === "frameVisual") return <FrameVisual block={b} />;
  if(b.type==="incidentLab")return <IncidentLab block={b} base={base}/>;
if(b.type==="incidentVisual")return <IncidentVisual title={b.title}/>;
  if (b.type === "cloudLab") return <CloudLab block={b} base={base} />;
  if (b.type === "cloudVisual") return <CloudVisual title={b.title} />;
  if (b.type === "privacyLab") return <PrivacyLab block={b} base={base} />;
  if (b.type === "lifecycleVisual") return <LifecycleVisual title={b.title} />;
  if (b.type === "communicationLab")
    return <CommunicationLab block={b} base={base} />;
  if (b.type === "pauseVisual") return <PauseVisual title={b.title} />;
  if (b.type === "paymentSequence")
    return <PaymentSequence block={b} base={base} />;
  if (b.type === "deviceLab") return <DeviceLab block={b} base={base} />;
  if (b.type === "deviceVisual") return <DeviceVisual block={b} />;
  if (b.type === "identityLab") return <IdentityLab block={b} base={base} />;
  if (b.type === "identityVisual") return <IdentityVisual title={b.title} />;
  if (b.type === "dependencyLab")
    return <DependencyLab block={b} base={base} />;
  if (b.type === "dependencyVisual") return <DependencyVisual block={b} />;
  if (b.type === "cyberLab") return <CyberLab block={b} base={base} />;
  if (b.type === "cyberCycle") return <CyberCycle title={b.title} />;
  if (b.type === "analysisLab") return <AnalysisLab block={b} base={base} />;
  if (b.type === "analysisVisual") return <AnalysisVisual block={b} />;
  if (b.type === "opVisual") return <OpVisual block={b} />;
  if (b.type === "opportunity") return <Opportunity block={b} base={base} />;
  if (b.type === "atlas") return <Atlas block={b} />;
  if (b.type === "quote")
    return (
      <section className="caseNote stack">
        <span className="label">Scenario</span>
        <h2>{b.title}</h2>
        <blockquote>{b.text}</blockquote>
      </section>
    );
  if (b.type === "sorting") return <Sorting block={b} base={base} />;
  if (b.type === "screen") return <Screen block={b} base={base} />;
  if (b.type === "journal") return <Journal block={b} base={base} />;
  if (b.type === "reading") return <Reading block={b} />;
  if (b.type === "plate") return <Plate block={b} />;
  if (b.type === "choice") return <Choice block={b} base={base} />;
  if (b.type === "workbook") return <Workbook block={b} base={base} />;
  if (b.type === "series") return <Series block={b} base={base} />;
  if ("id" in b) return <Practice item={b} code={base + ":" + b.id} />;
  if ("steps" in b) {
    if (b.type === "comparison")
      return (
        <div className="stack">
          <h3>{b.title}</h3>
          <dl>
            {b.steps.map((x, i) => (
              <div key={i}>
                <dt className="font-bold">{x.label}</dt>
                <dd>{x.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      );
    return (
      <figure className="diagram stack">
        <figcaption>{b.title}</figcaption>
        <div className="steps">
          {b.steps.map((x, i) => (
            <div key={i}>
              {i > 0 && <ArrowRight size={17} />}
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => select(i)}
              >
                {x.label}
              </button>
            </div>
          ))}
        </div>
        <p aria-live="polite">{b.steps[active].text}</p>
      </figure>
    );
  }
  switch (b.type) {
    case "heading":
      return <h2>{b.text}</h2>;
    case "text":
      return <p>{b.text}</p>;
    case "code":
      return (
        <pre>
          <code>{b.text}</code>
        </pre>
      );
    case "resource":
      return <Resource item={b} />;
    case "source":
      return (
        <a className="underline" href={b.url} rel="noreferrer">
          {b.title}
        </a>
      );
    case "rubric":
      return (
        <section>
          <h3>{b.title}</h3>
          <ul className="list-disc pl-6">
            {b.criteria.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      );
    case "image":
    case "diagram":
      return (
        <figure>
          <img loading="lazy" src={b.file} alt={b.alt} />
          <figcaption>{b.title}</figcaption>
        </figure>
      );
    default:
      return (
        <aside className={"notice " + (b.type === "warning" ? "warn" : "")}>
          <strong className="block capitalize">{b.title || b.type}</strong>
          {b.text}
        </aside>
      );
  }
}
