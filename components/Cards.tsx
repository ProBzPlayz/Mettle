"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Bookmark, Search, BookmarkCheck } from "lucide-react";
import { useState } from "react";
import type { Course } from "@/lib/schema";
import { useProgress } from "./Progress";
import { toggle } from "@/lib/progress";
export type CardData = Pick<
  Course,
  "id" | "cover" | "title" | "category" | "status" | "description"
>;
export function Save({
  course: c,
  full = false,
}: {
  course: CardData;
  full?: boolean;
}) {
  const { data, update, signedIn } = useProgress();
  const saved = data.saved.includes(c.id);
  const text = saved ? "Remove from saved" : "Save course";
  return (
    <button
      className={full ? "btn outline" : "icon save"}
      title={text}
      aria-label={text + " • " + c.title}
      aria-pressed={saved}
      onClick={() =>
        !signedIn
          ? window.location.assign(
              "/login?next=" + encodeURIComponent("/courses/" + c.id),
            )
          : update((r) => ({ ...r, saved: toggle(r.saved, c.id) }))
      }
    >
      {saved ? <BookmarkCheck size={20} /> : <Bookmark size={19} />}
      {full && (saved ? "Saved" : "Save course")}
    </button>
  );
}
export function Status({ value }: { value: Course["status"] }) {
  return (
    <span className={"status " + (value === "Planned" ? "planned" : "")}>
      <span />
      {value}
    </span>
  );
}
export function Cards({ courses }: { courses: CardData[] }) {
  return (
    <div className="cards">
      {courses.map((c) => (
        <article className="course" key={c.id}>
          <div className="cover">
            <Image src={c.cover} width={720} height={356} alt="" />

            <Status value={c.status} />
          </div>
          <div className="cardBody">
            <div className="row">
              <span className="label">{c.category}</span>
              <Save course={c} />
            </div>
            <h3>
              <Link href={"/courses/" + c.id}>
                {c.title}
                <ArrowUpRight aria-hidden size={21} />
              </Link>
            </h3>
          </div>
        </article>
      ))}
    </div>
  );
}
export function Catalogue({ courses }: { courses: CardData[] }) {
  const [query, set] = useState(""),
    [filter, select] = useState("");
  const result = courses.filter(
    (c) =>
      (!filter || filter === c.status) &&
      (c.title + " " + c.category)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="filters">
        <label>
          <Search size={20} />
          <input
            aria-label="Search courses"
            type="search"
            placeholder="Search by course or subject"
            value={query}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <select
          aria-label="Availability"
          value={filter}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">All statuses</option>
          {Array.from(new Set(courses.map((c) => c.status))).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <p role="status" className="muted mb-5">
        {result.length} {result.length === 1 ? "course" : "courses"}
      </p>
      {result.length ? (
        <Cards courses={result} />
      ) : (
        <div className="panel stack">
          <h2>No courses found</h2>
          <button
            className="textLink"
            onClick={() => {
              set("");
              select("");
            }}
          >
            Clear search and filters
          </button>
        </div>
      )}
    </>
  );
}
