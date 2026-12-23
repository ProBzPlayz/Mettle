import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { access, call, preview } from "./supabase";
import { z } from "zod";
import { blank } from "./progress";
const list = z.array(z.string().max(500));
export const state = z.strictObject({
  saved: list,
  last: z.record(z.string(), z.string()),
  done: list,
  attempts: z.record(z.string(), z.number()),
  passed: list,
  prepared: list,
  large: z.boolean(),
  collapsed: z.boolean().optional(),
  entries: z.record(z.string(), z.string()).optional(),
  name: z.string().trim().max(60).optional(),
});
const member = z.object({
  id: z.uuid(),
  email: z.string(),
  seat: z.number().int().min(0).max(10),
  revision: z.number().int(),
  state: state.nullable(),
});
export async function verified(jwt: string) {
  const r = await call("/rest/v1/rpc/beta_learner", {}, jwt);
  if (!r.ok) return null;
  const m = member.nullable().parse(await r.json());
  return m ? { ...m, state: m.state ?? blank } : null;
}
export const learner = cache(async () => {
  if (preview)
    return {
      id: "preview",
      state: blank,
      revision: 0,
      seat: -1,
      email: "Local preview",
    };
  const jwt = (await cookies()).get(access)?.value;
  return jwt ? verified(jwt) : null;
});
export async function requireLearner(path: string) {
  const user = await learner();
  if (!user) redirect("/login?next=" + encodeURIComponent(path));
  return user;
}
