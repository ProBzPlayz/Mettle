import { meta } from "@/lib/site";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
export const metadata = meta(
  "About Mettle",
  "/about",
  "Why Mettle combines reading, visual explanations and practical work.",
);
export default function Page() {
  return (
    <>
      <section className="wrap narrow page stack">
        <h1>About Mettle</h1>
        <p>
          Mettle is a place to learn skills you can use in your work. The
          question behind each course is simple. What should you be able to do
          on your own by the end?
        </p>
        <h2>Time to think</h2>
        <p>
          Read at your own pace. Revisit a definition, follow a diagram or try a
          decision again after seeing the consequences.
        </p>
        <h2>Practice with a purpose</h2>
        <p>
          The first course in development asks you to examine a repetitive task,
          design an AI-assisted workflow and test it. Deciding against using AI
          can be a sound conclusion.
        </p>
        <h2>Responsible progress</h2>
        <p>
          Use fictional or redacted examples. Check your work, understand the
          limits of your tools and decide when a person needs to take
          responsibility.
        </p>
        <Link className="btn" href="/courses">
          Explore courses <ArrowRight size={18} />
        </Link>
      </section>
    </>
  );
}
