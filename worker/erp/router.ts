// Every request under /erp. All but signing in, a forgotten password and the first setup need a signed-in owner.
import type { Env } from "../env.ts";
import { APPS, appStatuses, collect, collectIfStale, feedOf } from "./apps.ts";
import { changePassword, isProof, passwordMatches, sameText, sha256, signedIn, signedOutCookie, signIn, signOut } from "./auth.ts";
import { yearTotals } from "./books.ts";
import {
  addBill, addOtherMoney, allBills, deleteOtherMoney, moneyInYear, owners, saveTaxDetails, stopBill, taxDetails, toggleBillCounted, toggleCounted,
} from "./data.ts";
import type { Bill } from "./data.ts";
import { isDate, malaysiaToday, parseAmount } from "./format.ts";
import type { Html } from "./html.ts";
import { isOwnerEmail, resetOwner, sendResetLink, useReset } from "./reset.ts";
import { ownerTax, taxRules } from "./tax.ts";
import { billsPage, deadLinkPage, forgotPage, loginPage, mePage, message, moneyPage, overviewPage, resetPage, setupPage } from "./views.ts";

const FIRST_YEAR = 2026;

const SECURITY = {
  "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  // "no-referrer" would make browsers send "Origin: null" with our own forms.
  "Referrer-Policy": "strict-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};

function respond(body: Html, status = 200): Response {
  return new Response(body.text, { status, headers: { ...SECURITY, "Content-Type": "text/html; charset=utf-8" } });
}

function redirect(location: string, setCookie?: string): Response {
  const headers = new Headers({ ...SECURITY, Location: location });
  if (setCookie) headers.set("Set-Cookie", setCookie);
  return new Response(null, { status: 303, headers });
}

type Field = (name: string) => string;

/** Slows down guessing: by address and by email. */
async function tooMany(env: Env, request: Request, email: string): Promise<boolean> {
  if (!env.LOGIN_LIMITER) return false;
  const ip = request.headers.get("CF-Connecting-IP") ?? "local";
  for (const key of [`ip:${ip}`, `email:${email}`]) {
    if (!(await env.LOGIN_LIMITER.limit({ key })).success) return true;
  }
  return false;
}

async function logIn(env: Env, request: Request, field: Field, now: Date): Promise<Response> {
  const email = field("email").toLowerCase();
  if (await tooMany(env, request, email)) return respond(loginPage("Too many tries. Wait a minute, then try again.", email), 429);
  const owner = await env.DB.prepare("SELECT id FROM partners WHERE email = ?").bind(email).first<{ id: number }>();
  if (!owner || !(await passwordMatches(env.DB, owner.id, field("proof")))) return respond(loginPage("Wrong email or password.", email), 401);
  return redirect("/erp", await signIn(env.DB, owner.id, now));
}

type Wait = (work: Promise<unknown>) => void;

/** The same answer for any address. The work is done after answering, so the time taken says nothing either. */
async function forgot(env: Env, request: Request, url: URL, field: Field, now: Date, wait?: Wait): Promise<Response> {
  const email = field("email").toLowerCase();
  if (await tooMany(env, request, email)) return respond(forgotPage({ error: "Too many tries. Wait a minute, then try again." }), 429);
  const work = sendResetLink(env, email, url.origin, now);
  if (wait) wait(work);
  else await work;
  return respond(forgotPage({ sent: true }));
}

/** The page the emailed link opens. */
async function reset(env: Env, request: Request, url: URL, field: Field, now: Date): Promise<Response> {
  const post = request.method === "POST";
  const token = post ? field("token") : (url.searchParams.get("token") ?? "");
  if (await tooMany(env, request, `reset:${await sha256(token)}`)) return respond(message("Too many tries", "Wait a minute, then try again."), 429);
  const dead = () => respond(deadLinkPage(), 404);
  const owner = await resetOwner(env, token, now);
  if (!owner) return dead();
  if (!post) return respond(resetPage(token, owner.email));
  if (!isProof(field("proof"))) return respond(resetPage(token, owner.email, "Type the new password in both boxes."), 400);
  if (!(await useReset(env.DB, token, field("proof"), now))) return dead();
  return redirect("/erp/login?reset=1", signedOutCookie);
}

/** Makes the two accounts, and sets a new password on one that was reset (its verifier emptied, see README). */
async function setUp(env: Env, request: Request, url: URL, field: Field, now: Date): Promise<Response> {
  const post = request.method === "POST";
  const key = post ? field("key") : (url.searchParams.get("key") ?? "");
  // Before the key is looked at, so that guessing it is slowed too.
  if (await tooMany(env, request, "setup")) return respond(message("Too many tries", "Wait a minute, then try again."), 429);
  const closed = () => respond(message("This link does not work", "The setup link is wrong or has been used up. Log in instead."), 404);
  if (!env.SETUP_KEY || !sameText(key, env.SETUP_KEY)) return closed();
  const keyHash = await sha256(key);
  if (await env.DB.prepare("SELECT 1 FROM spent_setup_keys WHERE key_hash = ?").bind(keyHash).first()) return closed();
  const existing = await owners(env.DB);
  const reset = !!(await env.DB.prepare("SELECT 1 FROM partners WHERE verifier = ''").first());
  if (existing.length >= 2 && !reset) return closed();
  if (!post) return respond(setupPage(key, existing, reset));

  const values = { name: field("name").slice(0, 60), email: field("email").toLowerCase() };
  const again = (error: string) => respond(setupPage(key, existing, reset, error, values), 400);
  if (!values.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email) || !isProof(field("proof"))) return again("Fill in every box.");
  const verifier = await sha256(field("proof"));

  if (!isOwnerEmail(env, values.email)) return again("That email is not one of the owners'.");

  // A reset account keeps its row, so its share and tax details stay.
  let made = await env.DB.prepare("UPDATE partners SET name = ?, verifier = ? WHERE email = ? AND verifier = '' RETURNING id")
    .bind(values.name, verifier, values.email).first<{ id: number }>();
  if (!made) {
    if (existing.some((owner) => owner.email === values.email)) return again("That email already has an account.");
    // The WHERE keeps it to two owners even if two forms arrive at the same moment.
    made = await env.DB.prepare(
      "INSERT INTO partners (name, email, verifier) SELECT ?, ?, ? WHERE (SELECT COUNT(*) FROM partners) < 2 RETURNING id",
    ).bind(values.name, values.email, verifier).first<{ id: number }>();
  }
  if (!made) return again("Use the email you signed up with.");
  // A link emailed before this stops working.
  await env.DB.prepare("DELETE FROM password_resets WHERE partner_id = ?").bind(made.id).run();
  await env.DB.prepare("INSERT OR IGNORE INTO spent_setup_keys (key_hash) SELECT ? WHERE (SELECT COUNT(*) FROM partners WHERE verifier != '') >= 2")
    .bind(keyHash).run();
  return redirect("/erp", await signIn(env.DB, made.id, now));
}

export async function handleErp(request: Request, env: Env, now = new Date(), wait?: Wait): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const post = request.method === "POST";
  if (!post && request.method !== "GET" && request.method !== "HEAD") return respond(message("Not allowed", "That is not allowed."), 405);
  // A form sent from another website is refused.
  if (post && request.headers.get("Origin") !== url.origin) return respond(message("Not allowed", "That did not come from this website."), 403);

  const form = post ? await request.formData().catch(() => new FormData()) : new FormData();
  const field: Field = (name) => String(form.get(name) ?? "").trim();

  if (path === "/erp/login") {
    return post ? logIn(env, request, field, now) : respond(loginPage(undefined, "", url.searchParams.has("reset") ? "Password changed. Log in with the new one." : undefined));
  }
  if (path === "/erp/forgot") return post ? forgot(env, request, url, field, now, wait) : respond(forgotPage());
  if (path === "/erp/reset") return reset(env, request, url, field, now);
  if (path === "/erp/setup") return setUp(env, request, url, field, now);

  const owner = await signedIn(env.DB, request, now);
  if (!owner) return redirect("/erp/login");

  const today = malaysiaToday(now);
  const years = Array.from({ length: Math.max(1, Number(today.slice(0, 4)) - FIRST_YEAR + 1) }, (_, i) => FIRST_YEAR + i);
  const asked = Number(url.searchParams.get("year") ?? field("year"));
  const year = years.includes(asked) ? asked : years[years.length - 1];
  const id = Number(field("id"));

  switch (`${post ? "POST" : "GET"} ${path}`) {
    case "GET /erp": {
      await collectIfStale(env, now);
      const [everyone, money, bills, statuses] = await Promise.all([owners(env.DB), moneyInYear(env.DB, year), allBills(env.DB), appStatuses(env.DB)]);
      const totals = yearTotals(money, bills, year, today);
      const rules = taxRules(year);
      const rows = await Promise.all(everyone.map(async (person) => {
        const details = await taxDetails(env.DB, person.id, year);
        const figures = { sharePercent: person.share_percent, salary: details?.salary_sen ?? 0, reliefs: details?.relief_sen ?? 0, zakat: details?.zakat_sen ?? 0 };
        return { id: person.id, name: person.name, sharePercent: person.share_percent, tax: ownerTax(totals.profit, figures, rules), hasDetails: !!details };
      }));
      const connected = new Set<string>(APPS.filter((app) => feedOf(env, app.id)).map((app) => app.id));
      return respond(overviewPage({ owner, year, years, today, totals, rules, rows, statuses, connected }));
    }

    case "POST /erp/refresh":
      await collect(env, now);
      return redirect(`/erp?year=${year}`);

    case "GET /erp/bills":
      return respond(billsPage({ owner, bills: await allBills(env.DB), year, years, today }));

    case "POST /erp/bills": {
      const bill = { name: field("name").slice(0, 80), source: field("source"), amount_sen: parseAmount(field("amount")) ?? 0, repeats: field("repeats") as Bill["repeats"], starts_on: field("starts_on") };
      const sources: string[] = ["metros", ...APPS.map((app) => app.id)];
      if (!bill.name || !bill.amount_sen || !["once", "monthly", "yearly"].includes(bill.repeats) || !isDate(bill.starts_on) || bill.starts_on < "2020-01-01" || !sources.includes(bill.source)) {
        return respond(billsPage({ owner, bills: await allBills(env.DB), year, years, today, error: "The bill was not added. Check the name, the amount (for example 45.90) and the date." }), 400);
      }
      await addBill(env.DB, bill);
      return redirect("/erp/bills");
    }

    case "POST /erp/bills/stop":
      await stopBill(env.DB, id, today);
      return redirect("/erp/bills");

    case "POST /erp/bills/count":
      await toggleBillCounted(env.DB, id);
      return redirect("/erp/bills");

    case "GET /erp/money":
      return respond(moneyPage({ owner, money: await moneyInYear(env.DB, year), year, years, today }));

    case "POST /erp/money": {
      const note = field("note").slice(0, 120);
      const amount = parseAmount(field("amount"));
      const date = field("received_on");
      if (!note || !amount || !isDate(date) || date < `${FIRST_YEAR}-01-01` || date > today) {
        return respond(moneyPage({ owner, money: await moneyInYear(env.DB, year), year, years, today, error: "The money was not added. Check what it is, the amount (for example 500) and the date." }), 400);
      }
      await addOtherMoney(env.DB, note, amount, date);
      return redirect(`/erp/money?year=${date.slice(0, 4)}`);
    }

    case "POST /erp/money/count":
      await toggleCounted(env.DB, id);
      return redirect(`/erp/money?year=${year}`);

    case "POST /erp/money/delete":
      await deleteOtherMoney(env.DB, id);
      return redirect(`/erp/money?year=${year}`);

    case "GET /erp/me": {
      const notice = url.searchParams.has("saved") ? "Saved." : url.searchParams.has("changed") ? "Password changed." : undefined;
      return respond(mePage({ owner, details: await taxDetails(env.DB, owner.id, year), year, years, notice }));
    }

    case "POST /erp/me": {
      const amounts = ["salary", "reliefs", "zakat"].map((name) => (field(name) ? parseAmount(field(name)) : 0));
      const [salary_sen, relief_sen, zakat_sen] = amounts;
      if (salary_sen === null || relief_sen === null || zakat_sen === null) {
        return respond(mePage({ owner, details: await taxDetails(env.DB, owner.id, year), year, years, error: "Not saved. Write amounts like 36000 or 36000.50." }), 400);
      }
      await saveTaxDetails(env.DB, owner.id, year, { salary_sen, relief_sen, zakat_sen });
      return redirect(`/erp/me?year=${year}&saved=1`);
    }

    case "POST /erp/me/password": {
      if (await tooMany(env, request, owner.email)) {
        return respond(mePage({ owner, details: await taxDetails(env.DB, owner.id, year), year, years, error: "Too many tries. Wait a minute, then try again." }), 429);
      }
      if (!isProof(field("newProof")) || !(await passwordMatches(env.DB, owner.id, field("proof")))) {
        return respond(mePage({ owner, details: await taxDetails(env.DB, owner.id, year), year, years, error: "Password not changed: the current password is wrong." }), 400);
      }
      await changePassword(env.DB, owner.id, field("newProof"), request);
      return redirect("/erp/me?changed=1");
    }

    case "POST /erp/logout":
      await signOut(env.DB, request);
      return redirect("/erp/login", signedOutCookie);

    default:
      return respond(message("Not found", "There is no such page.", owner), 404);
  }
}
