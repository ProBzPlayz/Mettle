import "server-only";
import raw from "@/content/courses.json";
import { catalog } from "./schema";
import { available } from "./progress";
import type { Course } from "./schema";
import { notFound } from "next/navigation";
export const courses = catalog.parse(raw).map((c) => ({
  ...c,
  modules: c.modules.map((m) => ({
    ...m,
    lessons: m.lessons.flatMap((l) => (l.state === "draft" ? [] : [l])),
  })),
}));
export const samplePath =
  courses.flatMap((c) =>
    available(c).map((l) => "/learn/" + c.id + "/" + l.id),
  )[0] || "/courses";
// Transfer only the current body. Keep activity IDs for completion rules on other lessons.
export function forNavigation(c: Course, current?: string): Course {
  return {
    ...c,
    modules: c.modules.map((m) => ({
      ...m,
      lessons: m.lessons.map((l) =>
        l.id === current
          ? l
          : {
              id: l.id,
              title: l.title,
              state: l.state,
              assessment: l.assessment,
              blocks: [],
              requirements: l.blocks
                .filter((b) => "id" in b && b.required)
                .map((b) => ("id" in b ? b.id : "")),
            },
      ),
    })),
  };
}
export function getCourse(id: string) {
  const course = courses.find((c) => c.id === id);
  if (!course) notFound();
  return course;
}
