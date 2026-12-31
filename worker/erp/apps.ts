// Metro's apps, and collecting their payments so that nobody has to type them in.
//
// Each connected app answers GET <NAME>_FEED_URL, with "Authorization: Bearer <NAME>_FEED_KEY", with
//   { "live": true, "payments": [ { "ref": "abc", "date": "2027-01-31", "amountSen": 1500 } ] }
// "live": false means the app still takes test money only, and nothing is collected.
// Send Metro's own income only. Money held or passed on for someone else (a customer's funds, an expert's pay) is
// not income: send just Metro's fee. amountSen is always above 0.
// Refunds: after a part refund, send the same ref with the amount kept. A fully refunded payment is left out of the
// answer, but one already collected stays until an owner presses "Don't count" on the Money in page.
// What was collected stays here even if the app later deletes it: these are tax records.
import type { Env } from "../env.ts";
import { isDate } from "./format.ts";

export const APPS = [
  { id: "anana", name: "anana", admin: "https://anana.wedding-card-generator.workers.dev/admin" },
  { id: "jualtanah", name: "Jual Tanah", admin: null },
  { id: "phylla", name: "PHYLLA", admin: null },
  { id: "estro", name: "Estro", admin: null },
] as const;

export type AppId = (typeof APPS)[number]["id"];

export function sourceName(id: string): string {
  if (id === "metros") return "Metro's (general)";
  if (id === "client") return "Client receipts";
  if (id === "other") return "Other work";
  return APPS.find((app) => app.id === id)?.name ?? id;
}

export function feedOf(env: Env, id: AppId): { url: string; key: string } | null {
  const prefix = id.toUpperCase() as Uppercase<AppId>;
  const url = env[`${prefix}_FEED_URL`]?.trim();
  const key = env[`${prefix}_FEED_KEY`]?.trim();
  return url && key ? { url, key } : null;
}

export interface Feed {
  live: boolean;
  payments: { ref: string; date: string; amountSen: number }[];
}

export function readFeed(body: unknown): Feed {
  const { live, payments } = (body ?? {}) as { live?: unknown; payments?: unknown };
  if (typeof live !== "boolean" || !Array.isArray(payments)) throw new Error("The app sent something unexpected.");
  return {
    live,
    payments: payments.map((payment) => {
      const { ref, date, amountSen } = (payment ?? {}) as Record<string, unknown>;
      if (typeof ref !== "string" || !ref || ref.length > 100 || !isDate(date) || !Number.isInteger(amountSen) || (amountSen as number) <= 0) {
        throw new Error("The app sent a payment that cannot be read.");
      }
      return { ref, date, amountSen: amountSen as number };
    }),
  };
}

export interface AppStatus { source: string; checked_at: string; state: "connected" | "test" | "error"; message: string }

export async function appStatuses(db: D1Database): Promise<AppStatus[]> {
  return (await db.prepare("SELECT source, checked_at, state, message FROM app_status").all<AppStatus>()).results;
}

async function collectFrom(env: Env, id: AppId, now: Date, fetcher: typeof fetch): Promise<void> {
  const feed = feedOf(env, id);
  if (!feed) return;
  let state: AppStatus["state"] = "error";
  let message = "";
  try {
    const reply = await fetcher(feed.url, { headers: { Authorization: `Bearer ${feed.key}` }, signal: AbortSignal.timeout(8_000) });
    if (!reply.ok) throw new Error(`The app answered with error ${reply.status}.`);
    const { live, payments } = readFeed(await reply.json());
    if (live && payments.length) {
      // One statement for any number of payments (D1 limits statements and parameters).
      await env.DB.prepare(
        `INSERT INTO money_in (source, ref, received_on, amount_sen)
         SELECT ?, json_extract(value, '$.ref'), json_extract(value, '$.date'), json_extract(value, '$.amountSen') FROM json_each(?) WHERE true
         ON CONFLICT (source, ref) DO UPDATE SET received_on = excluded.received_on, amount_sen = excluded.amount_sen`,
      ).bind(id, JSON.stringify(payments)).run();
    }
    state = live ? "connected" : "test";
  } catch (error) {
    message = (error instanceof Error ? error.message : String(error)).slice(0, 200);
  }
  await env.DB.prepare(
    `INSERT INTO app_status (source, checked_at, state, message) VALUES (?, ?, ?, ?)
     ON CONFLICT (source) DO UPDATE SET checked_at = excluded.checked_at, state = excluded.state, message = excluded.message`,
  ).bind(id, now.toISOString(), state, message).run();
}

export async function collect(env: Env, now = new Date(), fetcher: typeof fetch = fetch): Promise<void> {
  await Promise.all(APPS.map((app) => collectFrom(env, app.id, now, fetcher)));
}

/** Collects again if a connected app has not been asked in the last hour. */
export async function collectIfStale(env: Env, now = new Date(), fetcher: typeof fetch = fetch): Promise<void> {
  const connected = APPS.filter((app) => feedOf(env, app.id));
  if (!connected.length) return;
  const checked = new Map((await appStatuses(env.DB)).map((s) => [s.source, Date.parse(s.checked_at)]));
  if (connected.some((app) => now.getTime() - (checked.get(app.id) ?? 0) > 3_600_000)) await collect(env, now, fetcher);
}
