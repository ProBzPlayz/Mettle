import { courses } from "@/lib/content";
import { site } from "@/lib/site";
export default function sitemap() {
  return [
    "/",
    "/about",
    "/how-it-works",
    "/courses",
    "/resources",
    "/support",
    ...courses.map((c) => "/courses/" + c.id),
  ].map((p) => ({ url: new URL(p, site.url).href }));
}
