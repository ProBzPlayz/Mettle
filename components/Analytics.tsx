"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const key = "mettle.analytics.v1";
const id = "GTM-MPQ6KD43";
let previous: string | undefined;
let track: ((...args: unknown[]) => void) | undefined;
function loadTag() {
  if (document.getElementById(id)) return;
  const w = window as Window & {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  };
  const layer = (w.dataLayer ??= []);
  w.gtag = function () {
    layer.push(arguments);
  };
  w.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  layer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  w.gtag("js", new Date());
  previous = location.origin + location.pathname;
  track = w.gtag;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtm.js?id=" + id;
  document.head.appendChild(script);
}

export function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    const page = location.origin + pathname;
    if (!track || previous === page) return;
    track("event", "page_view", {
      page_location: page,
      page_referrer: previous,
      page_title: document.title,
    });
    previous = page;
  }, [pathname]);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try {
      const choice = localStorage.getItem(key);
      if (choice === "yes") loadTag();
      else if (choice !== "no") setOpen(true);
    } catch {
      setOpen(true);
    }
    const change = (e: StorageEvent) => {
      if (e.key === key && e.newValue === "yes") loadTag();
      else if ((e.key === key || !e.key) && document.getElementById(id))
        location.reload();
    };
    window.addEventListener("storage", change);
    return () => window.removeEventListener("storage", change);
  }, []);
  function choose(allow: boolean) {
    try {
      localStorage.setItem(key, allow ? "yes" : "no");
    } catch {
      /* Use the current visit only. */
    }
    setOpen(false);
    if (allow) loadTag();
    else if (document.getElementById(id)) location.reload();
  }
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        className="textLink"
        onClick={() => setOpen(!open)}
      >
        Analytics settings
      </button>
      {open && (
        <aside
          className="analyticsChoice panel"
          aria-label="Optional analytics"
        >
          <strong>Help improve Mettle</strong>
          <p>
            Allow Google Analytics cookies to measure visits and see which
            lessons get used? Your choice won’t affect course access.{" "}
            <Link className="underline" href="/policies/cookies">
              Cookie policy
            </Link>
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn small"
              onClick={() => choose(true)}
            >
              Allow analytics
            </button>
            <button
              type="button"
              className="btn small outline"
              onClick={() => choose(false)}
            >
              Decline
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
