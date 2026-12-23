// Run only against a separate next dev using the loopback settings in BETA.md.
import { createServer } from "node:http";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
const member = {
  id: crypto.randomUUID(),
  email: "tester@example.org",
  revision: 0,
  state: null,
  seat: 1,
};
const origin = "http://127.0.0.1:3224";
let signed = false;
const service = createServer(async (req, res) => {
  let raw = "";
  for await (const part of req) raw += part;
  const p = JSON.parse(raw);
  const reply = (data, status = 200) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  };
  if (req.headers.apikey !== "test-only") return reply({}, 403);
  if (req.url.endsWith("beta_remaining")) return reply(9);
  if (
    req.url.startsWith("/auth/v1/token") &&
    p.refresh_token === "refresh" &&
    signed
  )
    return reply({
      access_token: "fixture",
      refresh_token: "refresh",
      expires_in: 3600,
    });
  if (req.url.endsWith("/otp")) return reply({});
  if (req.url.endsWith("/verify")) {
    if (p.token !== "123456" || p.email !== member.email) return reply({}, 400);
    signed = true;
    return reply({
      access_token: "fixture",
      refresh_token: "refresh",
      expires_in: 3600,
    });
  }
  if (!signed || req.headers.authorization !== "Bearer fixture")
    return reply({}, 401);
  if (req.url.endsWith("beta_learner")) return reply(member);
  if (req.url.endsWith("beta_save")) {
    if (p.member_id !== member.id || p.expected !== member.revision)
      return reply(null);
    member.state = p.payload;
    return reply(++member.revision);
  }
  if (req.url.startsWith("/auth/v1/logout")) {
    signed = false;
    return reply({});
  }
  reply({}, 404);
});
await new Promise((resolve) => service.listen(4235, "127.0.0.1", resolve));
const b = await chromium.launch(
  process.env.CHROME ? { channel: "chrome" } : {},
);
try {
  const ctx = await b.newContext({ baseURL: origin }),
    p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const button = (name) => p.getByRole("button", { name, exact: true });
  const visit = (path) =>
    p.goto(path, { waitUntil: "networkidle", timeout: 60000 });
  const audit = async () => {
    for (const width of [320, 390, 768, 1440]) {
      await p.setViewportSize({ width, height: 920 });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        "overflow " + p.url() + " " + width,
      );
    }
    if (process.env.BETA_SHOTS)
      await p.screenshot({
        path: process.env.BETA_SHOTS + new URL(p.url()).pathname + ".png",
      });
    const result = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      result.violations.map((v) => [v.id, v.nodes[0].target]),
      [],
    );
  };
  await visit("/learn/cyber-safety/m7-1");
  assert.match(p.url(), /login\?next=/);
  await visit("/dashboard");
  assert.match(p.url(), /login/);
  await visit("/signup");
  await audit();
  await p.getByLabel("Email address").fill(member.email);
  await button("Send verification code").click();
  await p.getByLabel("Email code").fill("000000");
  await button("Verify and continue").click();
  await p.getByText(/invalid or expired/).waitFor();
  await p.getByLabel("Email code").fill("123456");
  await button("Verify and continue").click();
  await p.waitForURL("**/dashboard");
  await audit();
  await p.getByRole("link", { name: "Account", exact: true }).click();
  await p.getByLabel("Preferred name").fill("Tess");
  await button("Save profile").click();
  await p.getByText("Profile saved.").waitFor();
  const cookies = await ctx.cookies();
  assert.ok(
    cookies.some(
      (c) => c.name === "mettle-access" && c.httpOnly && c.sameSite === "Lax",
    ),
  );
  await ctx.clearCookies({ name: "mettle-access" });
  await visit("/dashboard");
  await p.getByText("Welcome back, Tess").waitFor();
  await visit("/learn/cyber-safety/m7-1");
  await p.locator("#work-signals").waitFor();
  await p.waitForFunction(() =>
    document.body.innerText.includes("Account sync · Saved"),
  );
  await visit("/dashboard");
  assert.equal(member.state.last["cyber-safety:1"], "m7-1");
  await button("Sign out").click();
  await p.waitForURL("**/login");
  assert.equal(signed, false);
  await p.getByLabel("Email address").fill(member.email);
  await button("Send login code").click();
  await p.getByLabel("Email code").fill("123456");
  await button("Verify and continue").click();
  await p.waitForURL("**/dashboard");
  await p.getByText("Welcome back, Tess").waitFor();
  assert.equal(
    (
      await ctx.request.post("/api/account", {
        headers: { Origin: "https://example.org" },
        data: { action: "logout" },
      })
    ).status(),
    403,
  );
  assert.deepEqual(errors, []);
  console.log("Account flow passed");
} finally {
  await b.close();
  service.closeAllConnections();
  service.close();
}
