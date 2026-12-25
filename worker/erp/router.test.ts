import assert from "node:assert/strict";
import { test } from "node:test";
import type { Env } from "../env.ts";
import { handleErp } from "./router.ts";
import { testD1 } from "./test-d1.ts";

const NOW = new Date("2026-12-25T04:00:00Z");
const PROOF = "a".repeat(64);
const OTHER_PROOF = "b".repeat(64);

function system() {
  const env = { DB: testD1(), SETUP_KEY: "setup-key" } as Env;
  async function call(method: "GET" | "POST", path: string, options: { form?: Record<string, string>; cookie?: string; origin?: string } = {}) {
    const headers: Record<string, string> = {};
    if (options.cookie) headers.Cookie = options.cookie;
    if (method === "POST") {
      headers.Origin = options.origin ?? "https://metros.my";
      headers["Content-Type"] = "application/x-www-form-urlencoded";
    }
    const body = method === "POST" ? new URLSearchParams(options.form ?? {}).toString() : undefined;
    const reply = await handleErp(new Request(`https://metros.my${path}`, { method, headers, body }), env, NOW);
    return { status: reply.status, location: reply.headers.get("Location"), cookie: reply.headers.get("Set-Cookie")?.split(";")[0], body: await reply.text() };
  }
  const create = (name: string, email: string, key = "setup-key") => call("POST", "/erp/setup", { form: { key, name, email, proof: PROOF } });
  return { env, call, create };
}

test("someone not signed in is sent to log in, from every page", async () => {
  const { call } = system();
  for (const path of ["/erp", "/erp/", "/erp/bills", "/erp/money", "/erp/me", "/erp/anything"]) {
    const reply = await call("GET", path);
    assert.deepEqual([reply.status, reply.location], [303, "/erp/login"], path);
  }
});

test("the setup link makes two owners and no more", async () => {
  const { call, create } = system();
  assert.equal((await call("GET", "/erp/setup?key=wrong")).status, 404);
  assert.equal((await create("Ali", "ali@example.com", "wrong")).status, 404);
  assert.equal((await create("Ali", "ali@example.com")).status, 303);
  assert.match((await create("Ali again", "ALI@example.com")).body, /already has an account/);
  assert.equal((await create("Abu", "abu@example.com")).status, 303);
  assert.equal((await create("Third", "third@example.com")).status, 404);
  assert.equal((await call("GET", "/erp/setup?key=setup-key")).status, 404);
});

test("only the right password signs in", async () => {
  const { call, create } = system();
  await create("Ali", "ali@example.com");
  assert.equal((await call("POST", "/erp/login", { form: { email: "ali@example.com", proof: OTHER_PROOF } })).status, 401);
  assert.equal((await call("POST", "/erp/login", { form: { email: "nobody@example.com", proof: PROOF } })).status, 401);
  const reply = await call("POST", "/erp/login", { form: { email: "Ali@Example.com", proof: PROOF } });
  assert.deepEqual([reply.status, reply.location], [303, "/erp"]);
  assert.equal((await call("GET", "/erp", { cookie: reply.cookie })).status, 200);
});

test("a form sent from another website is refused", async () => {
  const { call, create } = system();
  const { cookie } = await create("Ali", "ali@example.com");
  const reply = await call("POST", "/erp/money", { cookie, origin: "https://evil.example", form: { note: "x", amount: "1", received_on: "2026-12-01" } });
  assert.equal(reply.status, 403);
  assert.match((await call("GET", "/erp/money", { cookie })).body, /Nothing yet/);
});

test("bills, other money and a salary reach the overview", async () => {
  const { call, create } = system();
  const { cookie } = await create("Ali", "ali@example.com");
  const bill = { name: "metros.my domain", amount: "50", repeats: "yearly", starts_on: "2026-12-14", source: "metros" };
  assert.equal((await call("POST", "/erp/bills", { cookie, form: bill })).status, 303);
  assert.equal((await call("POST", "/erp/money", { cookie, form: { note: "Client website", amount: "20,000", received_on: "2026-12-01" } })).status, 303);
  assert.equal((await call("POST", "/erp/me", { cookie, form: { year: "2026", salary: "60000", reliefs: "", zakat: "" } })).status, 303);

  const overview = (await call("GET", "/erp", { cookie })).body;
  for (const figure of ["RM 20,000.00", "RM 50.00", "RM 19,950.00", "RM 9,975.00", "RM 1,097.25"]) assert.ok(overview.includes(figure), figure);

  await call("POST", "/erp/money/count", { cookie, form: { id: "1", year: "2026" } });
  assert.match((await call("GET", "/erp", { cookie })).body, /Loss/);
});

test("a wrong amount or date adds nothing", async () => {
  const { call, create } = system();
  const { cookie } = await create("Ali", "ali@example.com");
  for (const form of [{ note: "x", amount: "abc", received_on: "2026-12-01" }, { note: "x", amount: "5", received_on: "2026-12-26" }, { note: "x", amount: "5", received_on: "2025-12-31" }]) {
    assert.equal((await call("POST", "/erp/money", { cookie, form })).status, 400);
  }
  assert.equal((await call("POST", "/erp/bills", { cookie, form: { name: "x", amount: "0", repeats: "once", starts_on: "2026-12-01", source: "metros" } })).status, 400);
  assert.match((await call("GET", "/erp/bills", { cookie })).body, /No bills yet/);
});

test("one owner does not see the other's salary", async () => {
  const { call, create } = system();
  const ali = await create("Ali", "ali@example.com");
  const abu = await create("Abu", "abu@example.com");
  await call("POST", "/erp/me", { cookie: ali.cookie, form: { year: "2026", salary: "61234", reliefs: "", zakat: "" } });
  assert.match((await call("GET", "/erp/me", { cookie: ali.cookie })).body, /61234\.00/);
  for (const path of ["/erp", "/erp/me"]) assert.doesNotMatch((await call("GET", path, { cookie: abu.cookie })).body, /61,?234/);
});

test("what someone types is shown as text, never run", async () => {
  const { call, create } = system();
  const { cookie } = await create("Ali", "ali@example.com");
  await call("POST", "/erp/bills", { cookie, form: { name: `<script>alert("x")</script>`, amount: "1", repeats: "once", starts_on: "2026-12-01", source: "metros" } });
  const page = (await call("GET", "/erp/bills", { cookie })).body;
  assert.ok(page.includes("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"));
  assert.ok(!page.includes("<script>alert"));
});

test("logging out ends the session", async () => {
  const { call, create } = system();
  const { cookie } = await create("Ali", "ali@example.com");
  await call("POST", "/erp/logout", { cookie });
  assert.equal((await call("GET", "/erp", { cookie })).location, "/erp/login");
});

test("a new password signs out other devices and replaces the old one", async () => {
  const { call, create } = system();
  const here = await create("Ali", "ali@example.com");
  const there = await call("POST", "/erp/login", { form: { email: "ali@example.com", proof: PROOF } });
  assert.equal((await call("POST", "/erp/me/password", { cookie: here.cookie, form: { proof: OTHER_PROOF, newProof: OTHER_PROOF } })).status, 400);
  assert.equal((await call("POST", "/erp/me/password", { cookie: here.cookie, form: { proof: PROOF, newProof: OTHER_PROOF } })).status, 303);
  assert.equal((await call("GET", "/erp", { cookie: here.cookie })).status, 200);
  assert.equal((await call("GET", "/erp", { cookie: there.cookie })).status, 303);
  assert.equal((await call("POST", "/erp/login", { form: { email: "ali@example.com", proof: PROOF } })).status, 401);
});
