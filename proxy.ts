import {
  access,
  refresh,
  call,
  sessionCookies,
  configured,
  type Session,
} from "./lib/supabase";
import { NextResponse, type NextRequest } from "next/server";
export async function proxy(req: NextRequest) {
  const dev = process.env.NODE_ENV === "development";
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = [
    "default-src 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "form-action 'self'",
    "script-src 'self' 'nonce-" +
      nonce +
      "' 'strict-dynamic'" +
      (dev ? " 'unsafe-eval'" : ""),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
    "font-src 'self'",
    "frame-src 'none'",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com" +
      (dev ? " ws:" : ""),
  ].join("; ");
  const token = req.cookies.get(refresh)?.value;
  let session: Session | undefined;
  if (configured && token && !req.cookies.has(access)) {
    try {
      const r = await call("/auth/v1/token?grant_type=refresh_token", {
        refresh_token: token,
      });
      if (r.ok) {
        session = (await r.json()) as Session;
        req.cookies.set(access, session.access_token);
      }
    } catch {
      /* Protected routes still require a verified member. */
    }
  }
  const headers = new Headers(req.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  if (session) sessionCookies(response, session);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|covers/|resources/|trail.webp).*)",
  ],
};
