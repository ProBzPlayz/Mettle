import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  access,
  call,
  configured,
  remaining,
  sessionCookies,
} from "@/lib/supabase";
import { state, verified } from "@/lib/account";
const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const request = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("send"), email, signup: z.boolean() }),
  z.strictObject({
    action: z.literal("verify"),
    email,
    code: z.string().regex(/^\d{6,10}$/),
  }),
  z.strictObject({ action: z.literal("logout") }),
  z.strictObject({
    action: z.literal("save"),
    id: z.uuid(),
    revision: z.number().int().nonnegative(),
    data: state,
  }),
]);
const reply = (message: string, status = 200) =>
  NextResponse.json(
    { message },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
export async function POST(req: NextRequest) {
  // Next may normalise 127.0.0.1 to localhost in nextUrl. Match the actual
  // loopback host and port in development, even with a deployed SITE_URL.
  const host = req.headers.get("host") ?? "";
  const local =
    process.env.NODE_ENV === "development" &&
    /^(localhost|127\.0\.0\.1|\[::1\])(:[0-9]{1,5})?$/.test(host);
  const origin = local
    ? req.nextUrl.protocol + "//" + host
    : process.env.SITE_URL
      ? new URL(process.env.SITE_URL).origin
      : req.nextUrl.origin;
  if (
    req.headers.get("origin") !== origin ||
    req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
      "application/json"
  )
    return reply("Invalid request.", 403);
  if (Number(req.headers.get("content-length")) > 1600000)
    return reply("Workbook too large.", 413);
  const raw = await req.text().catch(() => "");
  if (raw.length > 1600000) return reply("Workbook too large.", 413);
  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return reply("Invalid request.", 400);
  }
  const parsed = request.safeParse(input);
  if (!parsed.success) return reply("Check the details and try again.", 400);
  const p = parsed.data,
    jwt = req.cookies.get(access)?.value;
  if (p.action === "logout") {
    const out = reply("Signed out.");
    sessionCookies(out);
    if (jwt)
      await call("/auth/v1/logout?scope=local", {}, jwt).catch(() => null);
    return out;
  }
  const outage = () =>
    reply("Account services are unavailable. Please try again later.", 503);
  if (!configured) return outage();
  try {
    if (p.action === "save") {
      if (!jwt) return reply("Sign in again to save.", 401);
      const r = await call(
        "/rest/v1/rpc/beta_save",
        { member_id: p.id, expected: p.revision, payload: p.data },
        jwt,
      );
      if (r.status === 401 || r.status === 403)
        return reply("Sign in again to save.", 401);
      if (!r.ok) return outage();
      return (await r.json()) === p.revision + 1
        ? reply("Saved")
        : reply(
            "Your account or progress changed. Reload before editing.",
            409,
          );
    }
    const r =
      p.action === "send"
        ? await call("/auth/v1/otp", { email: p.email, create_user: p.signup })
        : await call("/auth/v1/verify", {
            email: p.email,
            token: p.code,
            type: "email",
          });
    if (r.status === 429)
      return reply(
        "Too many attempts. Wait a few minutes before trying again.",
        429,
      );
    if (p.action === "send") {
      if (r.status >= 500 || r.status === 401) return outage();
      if (!r.ok && p.signup)
        return reply(
          "We could not send a code. Check your address or try later.",
          400,
        );
      return reply("Check your email.");
    }
    if (!r.ok) {
      if (r.status >= 500)
        return (await remaining()) === 0
          ? reply("The ten tester places have been filled.", 409)
          : outage();
      return reply(
        "That code is invalid or expired. Check the latest email or request a new code.",
        400,
      );
    }
    const session = await r.json();
    if (
      !session.access_token ||
      !session.refresh_token ||
      !(await verified(session.access_token))
    )
      return reply("This account has no beta place.", 403);
    const out = reply("Verified");
    sessionCookies(out, session);
    return out;
  } catch {
    return outage();
  }
}
