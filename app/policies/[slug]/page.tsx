import { policies } from "@/lib/site";
import { notFound } from "next/navigation";
type Props = { params: Promise<{ slug: string }> };
async function policy({ params }: Props) {
  const { slug } = await params;
  if (!Object.hasOwn(policies, slug)) notFound();
  return policies[slug as keyof typeof policies];
}
export async function generateMetadata(p: Props) {
  return { title: (await policy(p))[0], robots: { index: false } };
}
export default async function Page(p: Props) {
  const [title, text] = await policy(p);
  return (
    <section className="wrap page narrow stack">
      <span className="label">Placeholder · Pending review</span>
      <h1>{title}</h1>
      <p>{text}</p>
      <p className="muted">
        This page describes the current preview. The full document is awaiting
        review and approval.
      </p>
    </section>
  );
}
