import { courses } from "@/lib/content";
import { meta } from "@/lib/site";
import { Catalogue } from "@/components/Cards";
export const metadata = meta(
  "Courses",
  "/courses",
  "Browse Mettle’s practical courses, check availability and explore the planned curriculum.",
);
export default function Page() {
  return (
    <section className="wrap page">
      <h1>Courses</h1>
      <Catalogue
        courses={courses.map(({ id, title, category, cover, status }) => ({
          id,
          title,
          category,
          cover,
          status,
        }))}
      />
    </section>
  );
}
