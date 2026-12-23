import "server-only";
import type { NextResponse } from "next/server";
const prod = process.env.NODE_ENV === "production";
const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
export const configured = !!(
  url &&
  key &&
  (!prod || process.env.SITE_URL?.startsWith("https://")) &&
  (/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) ||
    (!prod && /^http:\/\/127\.0\.0\.1:\d+$/.test(url)))
);
export const preview =
  !prod && !configured && process.env.METTLE_LOCAL_PREVIEW === "1";
export const access = (prod ? "__Host-" : "") + "mettle-access",
  refresh = (prod ? "__Host-" : "") + "mettle-refresh";
export async function call(path: string, body: unknown = {}, jwt?: string) {
  if (!configured) throw Error("Accounts unavailable");
  return fetch(url + path, {
    method: "POST",
    headers: {
      apikey: key!,
      "Content-Type": "application/json",
      ...(jwt ? { Authorization: "Bearer " + jwt } : {}),
    },
    body: JSON.stringify(body),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(9000),
  });
}
export async function remaining() {
  try {
    const r = await call("/rest/v1/rpc/beta_remaining");
    const n = await r.json();
    return r.ok && Number.isInteger(n) && n >= 0 && n <= 10
      ? (n as number)
      : null;
  } catch {
    return null;
  }
}
export type Session = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
};
export function sessionCookies(res: NextResponse, s?: Session) {
  const options = {
    httpOnly: true,
    secure: prod,
    sameSite: "lax" as const,
    path: "/",
  };
  res.cookies.set(access, s?.access_token || "", {
    ...options,
    maxAge: s ? Math.max(1, s.expires_in - 90) : 0,
  });
  res.cookies.set(refresh, s?.refresh_token || "", {
    ...options,
    maxAge: s ? 60 * 60 * 24 * 7 : 0,
  });
}
