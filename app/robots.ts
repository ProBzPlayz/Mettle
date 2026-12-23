import { site } from "@/lib/site";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/account",
        "/login",
        "/signup",
        "/dashboard",
        "/learn/",
        "/policies/",
      ],
    },
    sitemap: new URL("/sitemap.xml", site.url).href,
  };
}
