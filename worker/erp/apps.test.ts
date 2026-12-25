import assert from "node:assert/strict";
import { test } from "node:test";
import type { Env } from "../env.ts";
import { appStatuses, collect, collectIfStale } from "./apps.ts";
import { moneyInYear } from "./data.ts";
import { testD1 } from "./test-d1.ts";

const NOW = new Date("2027-02-01T00:00:00Z");
const payment = (ref: string, amountSen = 500) => ({ ref, date: "2027-01-15", amountSen });

function system(reply: () => Response) {
  const asked: { url: string; auth: string | null }[] = [];
  const env = { DB: testD1(), ANANA_FEED_URL: "https://anana.example/api/metros/income", ANANA_FEED_KEY: "secret" } as Env;
  const fetcher = (async (url: string, init: RequestInit) => {
    asked.push({ url, auth: new Headers(init.headers).get("Authorization") });
    return reply();
  }) as unknown as typeof fetch;
  return { env, fetcher, asked };
}

test("payments are collected once, and kept if the app later drops them", async () => {
  let payments = [payment("one"), payment("two", 1_500)];
  const { env, fetcher, asked } = system(() => Response.json({ live: true, payments }));
  await collect(env, NOW, fetcher);
  await collect(env, NOW, fetcher);
  payments = [];
  await collect(env, NOW, fetcher);
  const rows = await moneyInYear(env.DB, 2027);
  assert.deepEqual(rows.map((r) => [r.source, r.ref, r.amount_sen]).sort(), [["anana", "one", 500], ["anana", "two", 1_500]]);
  assert.deepEqual(asked[0], { url: "https://anana.example/api/metros/income", auth: "Bearer secret" });
});

test("a payment marked not to count stays that way when collected again", async () => {
  const { env, fetcher } = system(() => Response.json({ live: true, payments: [payment("one")] }));
  await collect(env, NOW, fetcher);
  await env.DB.prepare("UPDATE money_in SET counted = 0").run();
  await collect(env, NOW, fetcher);
  assert.equal((await moneyInYear(env.DB, 2027))[0].counted, 0);
});

test("test money is not collected", async () => {
  const { env, fetcher } = system(() => Response.json({ live: false, payments: [payment("sandbox")] }));
  await collect(env, NOW, fetcher);
  assert.equal((await moneyInYear(env.DB, 2027)).length, 0);
  assert.equal((await appStatuses(env.DB))[0].state, "test");
});

test("an error or an unreadable reply is reported and nothing is collected", async () => {
  for (const reply of [() => new Response("no", { status: 401 }), () => new Response("<html>"), () => Response.json({ live: true, payments: [{ ref: "x", date: "soon", amountSen: 5 }] })]) {
    const { env, fetcher } = system(reply);
    await collect(env, NOW, fetcher);
    assert.equal((await appStatuses(env.DB))[0].state, "error");
    assert.equal((await moneyInYear(env.DB, 2027)).length, 0);
  }
});

test("an app without a key is left alone", async () => {
  const { env, fetcher, asked } = system(() => Response.json({ live: true, payments: [] }));
  delete env.ANANA_FEED_KEY;
  await collect(env, NOW, fetcher);
  assert.equal(asked.length, 0);
});

test("opening the system asks the apps again only after an hour", async () => {
  const { env, fetcher, asked } = system(() => Response.json({ live: true, payments: [] }));
  await collectIfStale(env, NOW, fetcher);
  await collectIfStale(env, new Date(NOW.getTime() + 30 * 60_000), fetcher);
  assert.equal(asked.length, 1);
  await collectIfStale(env, new Date(NOW.getTime() + 61 * 60_000), fetcher);
  assert.equal(asked.length, 2);
});

test("after a part refund the amount kept replaces the old one", async () => {
  let amount = 500;
  const { env, fetcher } = system(() => Response.json({ live: true, payments: [payment("one", amount)] }));
  await collect(env, NOW, fetcher);
  amount = 200;
  await collect(env, NOW, fetcher);
  assert.deepEqual((await moneyInYear(env.DB, 2027)).map((r) => r.amount_sen), [200]);
});
