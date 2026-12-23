"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Menu, X, Bookmark } from "lucide-react";
import { useState } from "react";
const links = [
  ["Home", "/"],
  ["Courses", "/courses"],
  ["How it works", "/how-it-works"],
  ["About", "/about"],
];
export default function Header({ signedIn }: { signedIn: boolean }) {
  const path = usePathname();
  const [open, set] = useState(false);
  return (
    <header
      className="top"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          set(false);
          document.getElementById("menu")?.focus();
        }
      }}
    >
      <div className="wrap bar">
        <Link className="wordmark" href="/" onClick={() => set(false)}>
          Mettle
        </Link>
        <nav id="primary" aria-label="Main" className={open ? "open" : ""}>
          {links.map(([name, href]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              onClick={() => set(false)}
            >
              {name}
            </Link>
          ))}
        </nav>
        <div className="actions">
          {!signedIn ? (
            <>
              <Link
                href="/login"
                className="textLink"
                onClick={() => set(false)}
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="btn small"
                onClick={() => set(false)}
              >
                Sign up
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/dashboard#saved"
                className="icon saved"
                aria-label="Saved courses"
                title="Saved courses"
                onClick={() => set(false)}
              >
                <Bookmark size={21} />
              </Link>
              <Link
                href="/dashboard"
                className="btn small"
                onClick={() => set(false)}
              >
                <BookOpen size={18} />
                My learning
              </Link>
            </>
          )}
          <button
            id="menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="icon"
            aria-controls="primary"
            aria-expanded={open}
            onClick={() => {
              set(!open);
              if (!open)
                requestAnimationFrame(() =>
                  document
                    .querySelector<HTMLAnchorElement>("#primary a")
                    ?.focus(),
                );
            }}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
