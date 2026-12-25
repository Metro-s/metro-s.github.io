import assert from "node:assert/strict";
import { test } from "node:test";
import type { Env } from "./env.ts";
import worker from "./index.ts";
import { testD1 } from "./erp/test-d1.ts";

const env = { DB: testD1(), ASSETS: { fetch: async () => new Response("the public site") } } as unknown as Env;
const ask = (url: string, headers: Record<string, string> = {}) => worker.fetch(new Request(url, { headers }), env);

test("www and plain http are sent to https://metros.my, keeping the page asked for", async () => {
  for (const reply of [await ask("https://www.metros.my/anana?x=1"), await ask("http://metros.my/anana?x=1", { "CF-Visitor": '{"scheme":"http"}' })]) {
    assert.deepEqual([reply.status, reply.headers.get("Location")], [301, "https://metros.my/anana?x=1"]);
  }
});

test("pages come from the built site, and /erp from the owners' system", async () => {
  assert.equal(await (await ask("https://metros.my/products")).text(), "the public site");
  assert.equal(await (await ask("https://metros.my/erpx")).text(), "the public site");
  assert.equal((await ask("https://metros.my/erp")).headers.get("Location"), "/erp/login");
});
