import { Method } from "@/components/Method";
import { meta } from "@/lib/site";
export const metadata = meta(
  "How it works",
  "/how-it-works",
  "Explore the five steps from reading a short explanation to applying your skills in a project.",
);
export default function Page() {
  return (
    <>
      <div className="wrap page narrow stack">
        <h1>How it works</h1>
        <p>
          Each course starts with a task you want to be able to do. Short
          readings, visual explanations and exercises give you a chance to
          practise each part before you put it all together.
        </p>
        <p>
          In Module 0, explore a diagram, make a decision and check the
          reasoning behind your choice. Complete required activities and mark a
          lesson complete when you’re ready to move on.
        </p>
      </div>
      <Method />
    </>
  );
}
