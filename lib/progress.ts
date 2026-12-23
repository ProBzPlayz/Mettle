import type { Course, Lesson, Question, Activity } from "./schema";
export type RecordState = {
  name?: string;
  saved: string[];
  last: Record<string, string>;
  done: string[];
  attempts: Record<string, number>;
  passed: string[];
  prepared: string[];
  large: boolean;
  collapsed?: boolean;
  entries?: Record<string, string>;
};
export const blank: RecordState = {
  saved: [],
  last: {},
  done: [],
  attempts: {},
  passed: [],
  prepared: [],
  large: false,
};
export const keyOf = (course: Course) => course.id + ":" + course.version;
export const lessonKey = (course: Course, lesson: Lesson) =>
  keyOf(course) + ":" + lesson.id;
export function available(c: Course) {
  return c.modules
    .flatMap((m) => m.lessons)
    .filter(
      (l) =>
        c.status !== "Archived" &&
        (l.state === "demo" || l.state === "published"),
    );
}
export function activities(l: Lesson) {
  return l.blocks.filter((b): b is Activity => "id" in b);
}
export function correct(q: Question, selected: number[]) {
  return q.answers.every((a, i) => Boolean(a.correct) === selected.includes(i));
}
export function requiredIds(l: Lesson) {
  return (
    l.requirements ??
    activities(l)
      .filter((b) => b.required)
      .map((b) => b.id)
  );
}
export function passCount(total: number, percent = 100) {
  return Math.ceil((total * percent) / 100);
}
export function unmet(
  c: Course,
  l: Lesson,
  r: RecordState,
): Course["modules"][number] | undefined {
  const id = c.modules.find((m) =>
    m.lessons.some((x) => x.id === l.id),
  )?.prerequisite;
  const pre = c.modules.find((m) => m.id === id);
  if (!pre) return undefined;
  const earlier = pre.lessons[0] && unmet(c, pre.lessons[0], r);
  if (earlier) return earlier;
  return !pre.lessons.every(
    (x) => r.done.includes(lessonKey(c, x)) && meetsRequirements(c, x, r),
  )
    ? pre
    : undefined;
}
// Earlier modules have already been checked once by unmet.
function meetsRequirements(c: Course, l: Lesson, r: RecordState) {
  return (
    l.assessment !== "review" &&
    c.status !== "Archived" &&
    (l.state === "demo" || l.state === "published") &&
    requiredIds(l).every((id) => r.passed.includes(lessonKey(c, l) + ":" + id))
  );
}
export function ready(c: Course, l: Lesson, r: RecordState): boolean {
  return (
    meetsRequirements(c, l, r) &&
    !unmet(c, l, r) &&
    available(c).some((item) => item.id === l.id)
  );
}
export function summary(c: Course, r: RecordState) {
  const lessons = available(c);
  const finished = (l: Lesson) =>
    r.done.includes(lessonKey(c, l)) && ready(c, l, r);
  const count = lessons.filter(finished).length;
  const modules = c.modules.filter(
    (m) => m.lessons.length && m.lessons.every(finished),
  ).length;
  const last = lessons.find((l) => l.id === r.last[keyOf(c)]);
  const next =
    last && !finished(last) && !unmet(c, last, r)
      ? last
      : lessons.find((l) => !finished(l)) || last || lessons[0];
  const complete =
    !!modules &&
    modules === c.modules.length &&
    lessons.every((l) => l.state === "published") &&
    (c.capstone
      ? r.passed.includes(
          keyOf(c) +
            ":m9-6:" +
            (c.id === "data-analysis" ? "package" : "portfolio"),
        )
      : ["Updated", "Available"].includes(c.status));
  return { count, modules, lessons, last, next, complete, finished };
}
export function toggle(list: string[], key: string) {
  return list.includes(key) ? list.filter((x) => x !== key) : [...list, key];
}
