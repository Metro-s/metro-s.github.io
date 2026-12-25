import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { Env } from "../env.ts";
import { handleErp } from "./router.ts";
import { testD1 } from "./test-d1.ts";

const NOW = new Date("2026-12-25T04:00:00Z");
const PROOF = "a".repeat(64);
const OTHER_PROOF = "b".repeat(64);

function system() {
  const mail: { to: string; from: string; text: string }[] = [];
  const env = {
    DB: testD1(),
    SETUP_KEY: "setup-key",
    OWNER_EMAILS: "ali@example.com, Abu@example.com",
    EMAIL: { send: async (email: (typeof mail)[number]) => { mail.push(email); return { messageId: "1" }; } },
  } as unknown as Env;
  let now = NOW;
  /** Moves the clock on. */
  const later = (minutes: number) => { now = new Date(now.getTime() + minutes * 60_000); };
  async function call(method: "GET" | "POST", path: string, options: { form?: Record<string, string>; cookie?: string; origin?: string } = {}) {
    const headers: Record<string, string> = {};
    if (options.cookie) headers.Cookie = options.cookie;
    if (method === "POST") {
      headers.Origin = options.origin ?? "https://metros.my";
      headers["Content-Type"] = "application/x-www-form-urlencoded";
    }
    const body = method === "POST" ? new URLSearchParams(options.form ?? {}).toString() : undefined;
    const reply = await handleErp(new Request(`https://metros.my${path}`, { method, headers, body }), env, now);
    return { status: reply.status, location: reply.headers.get("Location"), cookie: reply.headers.get("Set-Cookie")?.split(";")[0], body: await reply.text() };
  }
  const create = (name: string, email: string, key = "setup-key") => call("POST", "/erp/setup", { form: { key, name, email, proof: PROOF } });
  return { env, call, create, mail, later };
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

test("the setup key is used up once both accounts exist", async () => {
  const { env, call, create } = system();
  await create("Ali", "ali@example.com");
  await create("Abu", "abu@example.com");
  // Even with an account gone or emptied, the old key does nothing.
  await env.DB.prepare("UPDATE partners SET verifier = '' WHERE email = 'ali@example.com'").run();
  assert.equal((await call("GET", "/erp/setup?key=setup-key")).status, 404);
  assert.equal((await create("Ali", "ali@example.com")).status, 404);
});

test("a reset with the README's command and a new key keeps the share and tax details", async () => {
  const { env, call, create } = system();
  const ali = await create("Ali", "ali@example.com");
  await create("Abu", "abu@example.com");
  await env.DB.prepare("UPDATE partners SET share_percent = 60 WHERE email = 'ali@example.com'").run();
  await call("POST", "/erp/me", { cookie: ali.cookie, form: { year: "2026", salary: "61234", reliefs: "", zakat: "" } });

  const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");
  const command = readme.match(/--command "(UPDATE partners[^"]*)"/)![1].replaceAll("you@example.com", "ali@example.com");
  for (const sql of command.split(";").filter((part) => part.trim())) await env.DB.prepare(sql).run();
  assert.equal((await call("GET", "/erp", { cookie: ali.cookie })).status, 303);

  env.SETUP_KEY = "new-key";
  assert.match((await call("GET", "/erp/setup?key=new-key")).body, /Set a new password/);
  const stranger = await call("POST", "/erp/setup", { form: { key: "new-key", name: "X", email: "x@example.com", proof: OTHER_PROOF } });
  assert.match(stranger.body, /not one of the owners/);
  const back = await call("POST", "/erp/setup", { form: { key: "new-key", name: "Ali", email: "ali@example.com", proof: OTHER_PROOF } });
  assert.equal(back.status, 303);
  const me = (await call("GET", "/erp/me", { cookie: back.cookie })).body;
  assert.match(me, /61234\.00/);
  assert.match(me, /share of the profit is 60%/);
  assert.equal((await call("GET", "/erp/setup?key=new-key")).status, 404);
});

test("guessing the setup key or the current password is slowed", async () => {
  const { env, call, create } = system();
  const { cookie } = await create("Ali", "ali@example.com");
  env.LOGIN_LIMITER = { limit: async () => ({ success: false }) } as RateLimit;
  assert.equal((await call("GET", "/erp/setup?key=wrong")).status, 429);
  assert.equal((await call("POST", "/erp/setup", { form: { key: "wrong" } })).status, 429);
  assert.equal((await call("POST", "/erp/me/password", { cookie, form: { proof: PROOF, newProof: OTHER_PROOF } })).status, 429);
  delete env.LOGIN_LIMITER;
  assert.equal((await call("POST", "/erp/login", { form: { email: "ali@example.com", proof: PROOF } })).status, 303);
});

test("a bill cannot be deleted, only left out of the sums", async () => {
  const { call, create } = system();
  const { cookie } = await create("Ali", "ali@example.com");
  await call("POST", "/erp/bills", { cookie, form: { name: "Domain", amount: "50", repeats: "once", starts_on: "2026-12-01", source: "metros" } });
  assert.equal((await call("POST", "/erp/bills/delete", { cookie, form: { id: "1" } })).status, 404);
  await call("POST", "/erp/bills/count", { cookie, form: { id: "1" } });
  assert.match((await call("GET", "/erp/bills", { cookie })).body, /Domain[\s\S]*not counted/);
  assert.doesNotMatch((await call("GET", "/erp", { cookie })).body, /RM 50\.00/);
  await call("POST", "/erp/bills/count", { cookie, form: { id: "1" } });
  assert.match((await call("GET", "/erp", { cookie })).body, /RM 50\.00/);
});

test("an email that is not an owner's cannot have an account", async () => {
  const { env, call, create } = system();
  await create("Ali", "ali@example.com");
  const third = await create("Third", "third@example.com");
  assert.equal(third.status, 400);
  assert.match(third.body, /not one of the owners/);
  // With the secret missing, nobody can.
  delete env.OWNER_EMAILS;
  assert.equal((await create("Abu", "abu@example.com")).status, 400);
  assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM partners").first<{ n: number }>())!.n, 1);
  assert.equal((await call("GET", "/erp/login")).status, 200);
});

/** Ali with an account, and the way to ask for a link and read its token from the email. */
async function forgetful() {
  const base = system();
  const { cookie } = await base.create("Ali", "ali@example.com");
  const ask = (email = "ali@example.com") => base.call("POST", "/erp/forgot", { form: { email } });
  const token = () => base.mail.at(-1)!.text.match(/https:\/\/metros\.my\/erp\/reset\?token=([0-9a-f]{64})/)![1];
  const save = (t: string) => base.call("POST", "/erp/reset", { form: { token: t, proof: OTHER_PROOF } });
  const logIn = (proof: string) => base.call("POST", "/erp/login", { form: { email: "ali@example.com", proof } });
  return { ...base, cookie, ask, token, save, logIn };
}

test("a reset link sets a new password once and signs every device out", async () => {
  const { env, call, mail, cookie, ask, token, save, logIn } = await forgetful();
  assert.match((await call("GET", "/erp/login")).body, /href="\/erp\/forgot"/);
  await ask("Ali@Example.com");
  assert.deepEqual([mail.length, mail[0].to, mail[0].from], [1, "ali@example.com", "noreply@metros.my"]);
  const link = token();
  const stored = await env.DB.prepare("SELECT token_hash FROM password_resets").first<{ token_hash: string }>();
  assert.notEqual(stored!.token_hash, link);
  // Opening the link does not use it up.
  for (let i = 0; i < 2; i++) assert.match((await call("GET", `/erp/reset?token=${link}`)).body, /data-email="ali@example.com"/);

  const done = await save(link);
  assert.deepEqual([done.status, done.location], [303, "/erp/login?reset=1"]);
  assert.equal((await call("GET", "/erp", { cookie })).status, 303);
  assert.equal((await logIn(PROOF)).status, 401);
  assert.equal((await logIn(OTHER_PROOF)).status, 303);
  // Used.
  assert.equal((await save(link)).status, 404);
  assert.equal((await call("GET", `/erp/reset?token=${link}`)).status, 404);
});

test("a reset link stops working after 30 minutes, or when a newer one is sent", async () => {
  const { call, ask, token, save, later, logIn } = await forgetful();
  await ask();
  const first = token();
  later(6);
  await ask();
  const second = token();
  assert.equal((await save(first)).status, 404);
  later(30);
  assert.equal((await call("GET", `/erp/reset?token=${second}`)).status, 404);
  assert.equal((await save(second)).status, 404);
  assert.equal((await logIn(PROOF)).status, 303);
});

test("changing the password while signed in ends a link already sent", async () => {
  const { call, cookie, ask, token, save } = await forgetful();
  await ask();
  await call("POST", "/erp/me/password", { cookie, form: { proof: PROOF, newProof: OTHER_PROOF } });
  assert.equal((await save(token())).status, 404);
});

test("a new password set with the setup key ends a link already sent", async () => {
  const { env, call, create, ask, token, save } = await forgetful();
  await ask();
  await env.DB.prepare("UPDATE partners SET verifier = ''").run();
  env.SETUP_KEY = "new-key";
  assert.equal((await create("Ali", "ali@example.com", "new-key")).status, 303);
  assert.equal((await save(token())).status, 404);
  assert.equal((await call("GET", `/erp/reset?token=${token()}`)).status, 404);
});

test("asking for a link answers the same for any address, and emails only an owner with an account", async () => {
  const { env, mail, ask } = await forgetful();
  const known = await ask();
  const unknown = await ask("nobody@example.com");
  const noAccountYet = await ask("abu@example.com");
  assert.match(known.body, /If that email has an account/);
  for (const reply of [unknown, noAccountYet]) assert.deepEqual([reply.status, reply.body], [known.status, known.body]);
  // Even a row that got in another way is sent nothing.
  await env.DB.prepare("INSERT INTO partners (name, email, verifier) VALUES ('X', 'third@example.com', 'x')").run();
  assert.equal((await ask("third@example.com")).body, known.body);
  assert.equal(mail.length, 1);
});

test("asking is limited: one email in 5 minutes, and too many tries are refused", async () => {
  const { env, mail, ask, later } = await forgetful();
  await ask();
  later(4);
  await ask();
  assert.equal(mail.length, 1);
  later(1);
  await ask();
  assert.equal(mail.length, 2);
  env.LOGIN_LIMITER = { limit: async () => ({ success: false }) } as RateLimit;
  later(10);
  assert.equal((await ask()).status, 429);
  assert.equal(mail.length, 2);
});

test("an email that fails to send gives the same answer and can be asked for again at once", async () => {
  const { env, mail, ask } = await forgetful();
  const working = env.EMAIL;
  env.EMAIL = { send: async () => { throw new Error("down"); } } as unknown as SendEmail;
  assert.match((await ask()).body, /If that email has an account/);
  env.EMAIL = working;
  await ask();
  assert.equal(mail.length, 1);
});
