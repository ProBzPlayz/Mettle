"use client";
import { useState, type FormEvent } from "react";
import { announceChange } from "./useCloud";
import Link from "next/link";
import { ArrowRight, MailCheck, LogOut, Settings2 } from "lucide-react";
import { useProgress } from "./Progress";
async function submit(body: object) {
  const response = await fetch("/api/account", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(16000),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.message);
}
function move(path: string) {
  announceChange();
  location.replace(path);
}
export function Access({
  signup,
  places,
  next,
}: {
  signup: boolean;
  places: number | null;
  next: string;
}) {
  const [email, change] = useState(""),
    [code, enter] = useState(""),
    [sent, show] = useState(false),
    [error, warn] = useState(""),
    [busy, wait] = useState(false),
    [note, tell] = useState("");
  const full = signup && places === 0;
  async function send(verify: boolean) {
    wait(true);
    warn("");
    tell("");
    try {
      if (verify) {
        await submit({ action: "verify", code, email });
        move(next);
        return;
      }
      await submit({ action: "send", signup, email });
      if (sent) tell("Check your inbox for the newest code.");
      enter("");
      show(true);
    } catch (e) {
      warn(
        e instanceof Error && e.name === "Error"
          ? e.message
          : "We couldn’t connect. Please try again.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="entryForm stack">
      <span className="label">
        {sent ? (
          <>
            <MailCheck size={20} /> Email verification
          </>
        ) : signup ? (
          "Free early access"
        ) : (
          "Mettle account"
        )}
      </span>
      <h1>
        {sent
          ? "Check your inbox"
          : signup
            ? full
              ? "Tester places filled"
              : "Join the beta"
            : "Welcome back"}
      </h1>
      {places === null ? (
        <p role="status">
          Account access is temporarily unavailable. Please try again later.
        </p>
      ) : (
        <>
          <p>
            {sent ? (
              <>
                {signup
                  ? "We sent a code to "
                  : "If you have an account, your code is on its way to "}
                <strong>{email}</strong>. Enter it here to continue.
              </>
            ) : signup ? (
              full ? (
                "All ten public places have been claimed. Existing members can log in below. The reserved owner can still register."
              ) : (
                "Get free access to all available lessons. Your place is confirmed when you verify your email."
              )
            ) : (
              "Enter your account email to receive a one-time sign-in code."
            )}
          </p>
          <form
            className="stack"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              void send(sent);
            }}
          >
            {sent ? (
              <label>
                Email code
                <input
                  key="code"
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6,10}"
                  maxLength={10}
                  value={code}
                  onChange={(e) => enter(e.target.value.replace(/\D/g, ""))}
                  autoFocus
                />
              </label>
            ) : (
              <label>
                {full ? "Owner email" : "Email address"}
                <input
                  key="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => change(e.target.value)}
                />
              </label>
            )}
            {error && <p role="alert">{error}</p>}
            {note && <p role="status">{note}</p>}
            <button disabled={busy} className="btn">
              {busy
                ? "Please wait…"
                : sent
                  ? "Verify and continue"
                  : signup
                    ? "Send verification code"
                    : "Send login code"}{" "}
              <ArrowRight size={18} />
            </button>
            {sent && (
              <div className="row">
                <button
                  disabled={busy}
                  type="button"
                  className="textLink"
                  onClick={() => {
                    show(false);
                    warn("");
                    tell("");
                  }}
                >
                  Change email
                </button>
                <button
                  disabled={busy}
                  type="button"
                  className="textLink"
                  onClick={() => void send(false)}
                >
                  Send again
                </button>
              </div>
            )}
          </form>
          {!sent && signup && (
            <small>
              Your drafts and progress sync to your account. Use fictional
              examples. Read our{" "}
              <Link className="underline" href="/policies/privacy">
                privacy policy
              </Link>{" "}
              and{" "}
              <Link className="underline" href="/policies/terms">
                terms
              </Link>
              .
            </small>
          )}
        </>
      )}
      <p>
        {signup ? "Already a member? " : "New to Mettle? "}
        <Link
          className="textLink"
          href={
            (signup ? "/login" : "/signup") +
            "?next=" +
            encodeURIComponent(next)
          }
        >
          {signup ? "Log in" : "Sign up"}
        </Link>
      </p>
    </div>
  );
}
export function Profile({ email, owner }: { email: string; owner: boolean }) {
  const { data, status, flush } = useProgress();
  const [busy, wait] = useState(false),
    [error, warn] = useState("");
  async function logout(force: boolean) {
    wait(true);
    try {
      if (!force && !(await flush())) {
        warn("You have unsaved changes.");
        return;
      }
      await submit({ action: "logout" });
      move("/login");
    } catch {
      warn("Sign-out failed. Try again.");
    } finally {
      wait(false);
    }
  }
  return (
    <section className="member stack">
      <div className="row">
        <span className="label">{owner ? "Owner" : "Member"} · Free beta</span>
        <Link href="/account" className="textLink">
          <Settings2 size={17} /> Account
        </Link>
      </div>
      <h1>{data.name ? "Welcome back, " + data.name : "My learning"}</h1>
      <div className="row">
        <span>
          {email} · <span role="status">{status}</span>
        </span>
        <button
          disabled={busy}
          className="textLink"
          onClick={() => void logout(false)}
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
      {error && (
        <p role="alert">
          {error}{" "}
          <button
            className="underline"
            disabled={busy}
            onClick={() => void logout(true)}
          >
            Sign out without saving
          </button>
        </p>
      )}
    </section>
  );
}
export function Preferences() {
  const { data, update, flush, status } = useProgress();
  const [name, set] = useState(data.name ?? ""),
    [message, tell] = useState("");
  return (
    <form
      className="panel entryForm stack"
      onSubmit={async (e) => {
        e.preventDefault();
        update((r) => ({ ...r, name: name.trim() }));
        tell((await flush()) ? "Profile saved." : "Please retry.");
      }}
    >
      <h2>Personal details</h2>
      <label>
        Preferred name
        <input
          autoComplete="nickname"
          maxLength={60}
          value={name}
          onChange={(e) => {
            set(e.target.value);
            tell("");
          }}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={data.large}
          onChange={() => update((r) => ({ ...r, large: !r.large }))}
        />{" "}
        Larger lesson text
      </label>
      <button className="btn small">Save profile</button>
      <span role="status">{message || status}</span>
      <Link className="textLink" href="/dashboard">
        Back to my learning <ArrowRight size={17} />
      </Link>
    </form>
  );
}
