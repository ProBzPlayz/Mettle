import type { Metadata } from "next";
const productionHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
export const site = {
  name: "Mettle",
  tagline: ["Learn with purpose.", "Build real capability."],
  description:
    "Practical courses that bring together clear explanations, interactive exercises and real-world projects.",
  price: "Pricing to be announced",
  url: new URL(
    process.env.SITE_URL ||
      (productionHost ? "https://" + productionHost : "http://localhost:3000"),
  ),
};
export const policies = {
  privacy: [
    "Privacy policy",
    "Learning progress, project drafts, preferences and bookmarks are stored in this browser. Anyone using the same browser profile can access them. Clear them in My learning.",
  ],
  terms: [
    "Terms of service",
    "Courses are in development. Enrolment and payment are unavailable.",
  ],
  cookies: [
    "Cookie policy",
    "The learning preview uses local storage. No advertising or analytics tools are connected.",
  ],
  accessibility: [
    "Accessibility statement",
    "Use the skip link, keyboard navigation and reader text controls. More accessibility testing is planned.",
  ],
  disclaimer: [
    "Educational disclaimer",
    "Use fictional or redacted data for practice. Preview activities are illustrative and do not count towards a qualification.",
  ],
} as const;
export function meta(
  title: string,
  path: string,
  description = site.description,
  image = "/trail.webp",
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
