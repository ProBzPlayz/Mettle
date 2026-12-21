import { existsSync } from "node:fs";
import raw from "../content/courses.json";
import { catalog } from "../lib/schema";
const courses = catalog.parse(raw);
function asset(file: string, image = true) {
  if (
    !existsSync("public" + file) ||
    (image && !/\.(png|webp|jpg)$/.test(file))
  )
    throw new Error("Invalid asset " + file);
}
for (const c of courses) {
  asset(c.cover);
  for (const m of c.modules)
    for (const l of m.lessons)
      for (const b of l.blocks)
        if ("file" in b) asset(b.file, b.type !== "resource");
}
console.log(
  "Validated",
  courses.length,
  "courses and",
  courses.flatMap((c) => c.modules.flatMap((m) => m.lessons)).length,
  "lessons.",
);
