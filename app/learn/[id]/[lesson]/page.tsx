import {requireLearner} from "@/lib/account";
import { getCourse, forNavigation } from "@/lib/content";
import { available } from "@/lib/progress";
import { notFound } from "next/navigation";
import Reader from "@/components/Reader";
type Props = { params: Promise<{ id: string; lesson: string }> };
async function resolve({ params }: Props) {
  const { id, lesson } = await params;
  const course = getCourse(id);
  const current = available(course).find((l) => l.id === lesson);
  if (!current) notFound();
  await requireLearner("/learn/"+course.id+"/"+current.id);
  return { course, current };
}
export async function generateMetadata(props: Props) {
  const { current } = await resolve(props);
  return { title: current.title, robots: { index: false } };
}
export default async function Page(props: Props) {
  const { course, current } = await resolve(props);
  return (
    <Reader
      key={current.id}
      course={forNavigation(course, current.id)}
      current={current.id}
    />
  );
}
