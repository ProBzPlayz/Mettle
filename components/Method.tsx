import {
  BookOpen,
  Waypoints,
  PencilRuler,
  Blocks,
  Presentation,
  ArrowRight,
} from "lucide-react";
import { samplePath } from "@/lib/content";
import Link from "next/link";
const steps = [
  [
    "Understand",
    "Read a short explanation and see a worked example.",
    BookOpen,
  ],
  ["Explore", "Follow a diagram to see how the parts fit together.", Waypoints],
  ["Practise", "Make a decision, get feedback and try again.", PencilRuler],
  ["Apply", "Use what you’ve learned to solve a practical problem.", Blocks],
  [
    "Demonstrate",
    "Bring your work together in a project and explain your choices.",
    Presentation,
  ],
] as const;
export function Method() {
  return (
    <section className="method">
      <div className="wrap">
        <h2>How learning works</h2>
        <ol>
          {steps.map(([name, text, Icon]) => (
            <li key={name}>
              <Icon />
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <Link className="textLink" href={samplePath}>
          Start the first lesson <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
