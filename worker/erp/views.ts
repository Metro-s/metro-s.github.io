// The pages at /erp. They are made here, after signing in, so no figure is ever in the public site's files.
import { APPS, sourceName, type AppStatus } from "./apps.ts";
import { billCost, type YearTotals } from "./books.ts";
import type { Bill, Money, Owner, TaxDetails } from "./data.ts";
import { niceDate, niceTime, rm } from "./format.ts";
import { html, type Html } from "./html.ts";
import { RESET_MINUTES } from "./reset.ts";
import type { OwnerTax, TaxRules } from "./tax.ts";

const NAV = [["/erp", "Overview"], ["/erp/bills", "Bills"], ["/erp/money", "Money in"], ["/erp/me", "My details"]];

export function page(title: string, body: Html, options: { owner?: Owner; path?: string; notice?: string; error?: string } = {}): Html {
  const { owner, path, notice, error } = options;
  return html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title} · Metro's</title>
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="/erp-app.css">
<script src="/theme.js"></script>
<script src="/erp-app.js" defer></script>
</head>
<body>
<header class="top">
  <a class="logo" href="${owner ? "/erp" : "/"}"><img class="on-dark" src="/logo-dark.png" alt="Metro's" width="413" height="144"><img class="on-light" src="/logo-light.png" alt="Metro's" width="414" height="144"></a>
  ${owner && html`<form class="out" method="post" action="/erp/logout"><button class="quiet">Log out</button></form>
  <nav>${NAV.map(([href, label]) => html`<a href="${href}"${href === path ? html` aria-current="page"` : ""}>${label}</a>`)}</nav>`}
</header>
<main>
${error && html`<p class="flash flash--bad" role="alert">${error}</p>`}
${notice && html`<p class="flash" role="status">${notice}</p>`}
${body}
</main>
</body>
</html>`;
}

export const message = (title: string, text: string, owner?: Owner) =>
  page(title, html`<section class="card narrow"><h1>${title}</h1><p>${text}</p><p><a href="/erp">Back</a></p></section>`, { owner });

const yearLinks = (path: string, years: number[], year: number) =>
  years.length > 1 && html`<p class="years">${years.map((y) => html`<a href="${path}?year=${y}"${y === year ? html` aria-current="true"` : ""}>${y}</a>`)}</p>`;

export function loginPage(error?: string, email = "", notice?: string): Html {
  return page("Log in", html`<section class="card narrow">
  <h1>Log in</h1>
  <p class="muted">For Metro's owners.</p>
  <form class="stack" method="post" action="/erp/login" data-proof>
    <label>Email <input type="email" name="email" value="${email}" autocomplete="username" required></label>
    <label>Password <input type="password" data-secret="proof" autocomplete="current-password" required></label>
    <input type="hidden" name="proof">
    <button>Log in</button>
  </form>
  <p><a href="/erp/forgot">Forgot password?</a></p>
  <noscript><p class="flash flash--bad">Turn on JavaScript to log in.</p></noscript>
</section>`, { error, notice });
}

export function forgotPage({ sent = false, error = "" } = {}): Html {
  return page("Forgot password", html`<section class="card narrow">
  <h1>Forgot password</h1>
  ${sent
    ? html`<p role="status">If that email has an account, a link to set a new password is on its way. It works once, for ${RESET_MINUTES} minutes. Check the spam folder too.</p>`
    : html`<p class="muted">We email you a link to set a new one.</p>
  <form class="stack" method="post" action="/erp/forgot">
    <label>Email <input type="email" name="email" autocomplete="username" required></label>
    <button>Email me a link</button>
  </form>`}
  <p><a href="/erp/login">Back to log in</a></p>
</section>`, { error });
}

export function resetPage(token: string, email: string, error?: string): Html {
  return page("Set a new password", html`<section class="card narrow">
  <h1>Set a new password</h1>
  <p class="muted">Every device is signed out when you save.</p>
  <form class="stack" method="post" action="/erp/reset" data-proof data-email="${email}">
    <label>Email <input type="email" value="${email}" autocomplete="username" readonly></label>
    <label>New password (at least 10 characters) <input type="password" data-secret="proof" minlength="10" autocomplete="new-password" required></label>
    <label>The new password again <input type="password" data-repeat="proof" autocomplete="new-password" required></label>
    <input type="hidden" name="proof"><input type="hidden" name="token" value="${token}">
    <button>Save password</button>
  </form>
  <noscript><p class="flash flash--bad">Turn on JavaScript to set a password.</p></noscript>
</section>`, { error });
}

export const deadLinkPage = () =>
  page("This link does not work", html`<section class="card narrow"><h1>This link does not work</h1><p>It has been used, is too old, or a newer one was sent.</p><p><a href="/erp/forgot">Ask for a new link</a></p></section>`);

export function setupPage(key: string, existing: Owner[], reset: boolean, error?: string, values = { name: "", email: "" }): Html {
  const title = reset ? "Set a new password" : "Create your account";
  const about = reset
    ? "Use the email you signed up with. Your share and tax details are kept."
    : html`There are two owner accounts: ${existing.length ? html`${existing[0].name} has made theirs, this is the second.` : "this is the first."}`;
  return page(title, html`<section class="card narrow">
  <h1>${title}</h1>
  <p class="muted">${about}</p>
  <form class="stack" method="post" action="/erp/setup" data-proof>
    <label>Your name <input name="name" value="${values.name}" maxlength="60" autocomplete="name" required></label>
    <label>Email <input type="email" name="email" value="${values.email}" autocomplete="username" required></label>
    <label>Password (at least 10 characters) <input type="password" data-secret="proof" minlength="10" autocomplete="new-password" required></label>
    <label>The same password again <input type="password" data-repeat="proof" autocomplete="new-password" required></label>
    <input type="hidden" name="proof"><input type="hidden" name="key" value="${key}">
    <button>${reset ? "Save password" : "Create account"}</button>
  </form>
</section>`, { error });
}

export interface OwnerRow { id: number; name: string; sharePercent: number; tax: OwnerTax; hasDetails: boolean }

export interface Overview {
  owner: Owner;
  year: number;
  years: number[];
  today: string;
  totals: YearTotals;
  rules: TaxRules;
  rows: OwnerRow[];
  statuses: AppStatus[];
  connected: Set<string>;
}

function appState(id: string, connected: Set<string>, status?: AppStatus): Html {
  if (!connected.has(id)) return html`<span class="badge">Not connected yet</span>`;
  if (!status) return html`<span class="badge">Waiting</span>`;
  if (status.state === "test") return html`<span class="badge">Test money only, not counted</span>`;
  if (status.state === "error") return html`<span class="badge badge--bad">Could not collect</span><small>${status.message}</small>`;
  return html`<span class="badge badge--good">Connected</span>`;
}

export function overviewPage(data: Overview): Html {
  const { owner, year, years, today, totals, rules, rows, statuses, connected } = data;
  const current = String(year) === today.slice(0, 4);
  const me = rows.find((row) => row.id === owner.id)!;
  const others = rows.filter((row) => row.id !== owner.id);
  const checked = statuses.map((s) => s.checked_at).sort().at(-1);
  const sources = [...APPS.map((app) => ({ id: app.id as string, admin: app.admin as string | null })), { id: "other", admin: null }];

  return page("Overview", html`
<div class="title"><h1>${current ? `${year} so far` : String(year)}</h1>${yearLinks("/erp", years, year)}</div>

<section class="stats">
  <div class="card"><span class="muted">Money in</span><b>${rm(totals.moneyIn)}</b></div>
  <div class="card"><span class="muted">Bills</span><b>${rm(totals.bills)}</b></div>
  <div class="card"><span class="muted">${totals.profit < 0 ? "Loss" : "Profit"}</span><b>${rm(Math.abs(totals.profit))}</b></div>
</section>

<section class="card">
  <h2>Set aside for your tax</h2>
  <p class="big">${rm(me.tax.fromMetros)}</p>
  <p class="muted">${totals.profit < 0 ? `Your ${me.sharePercent}% of the loss is ${rm(-me.tax.share)}.` : `Your ${me.sharePercent}% of the profit is ${rm(me.tax.share)}.`}
  ${me.tax.total !== me.tax.fromMetros && html` All your income tax for ${year}, with your other income, is about ${rm(me.tax.total)}.`}</p>
  ${!me.hasDetails && html`<p class="hint">Do you have a salary or other income in ${year}? <a href="/erp/me?year=${year}">Add it</a>, or this figure may be too low.</p>`}
  ${totals.profit < 0 && html`<p class="hint">Metro's has spent more than it received, so it adds no tax. A loss may lower the tax on your other income: ask LHDN or an accountant.</p>`}
  <ul class="rows">
    ${others.map((row) => html`<li><div>${row.name}<small>${row.sharePercent}% share${!row.hasDetails && " · other income not added yet"}</small></div><span class="amount">${rm(row.tax.fromMetros)}</span></li>`)}
    ${!others.length && html`<li><div class="muted">Your partner has not made their account yet.</div></li>`}
  </ul>
</section>

<section class="card">
  <div class="title"><h2>Money in, by app</h2>${connected.size > 0 && html`<form method="post" action="/erp/refresh"><input type="hidden" name="year" value="${year}"><button class="quiet">Update now</button></form>`}</div>
  <ul class="rows">
    ${sources.map(({ id, admin }) => html`<li><div>${sourceName(id)}
      ${id !== "other" && appState(id, connected, statuses.find((s) => s.source === id))}
      ${admin && html`<small><a href="${admin}" target="_blank" rel="noopener">Open its ERP</a></small>`}</div>
      <span class="amount">${rm(totals.bySource[id] ?? 0)}</span></li>`)}
  </ul>
  ${checked && html`<p class="muted small">Last checked ${niceTime(checked)}.</p>`}
</section>

<section class="notes muted small">
  <p>This is an estimate to help you save for tax. It is not your tax return, and LHDN may not allow every bill as a cost.</p>
  <p>After the year ends, the partnership files Form P, and each owner files Form B by 30 June (15 July online). Keep your bills and receipts for 7 years.</p>
  ${!rules.confirmed && html`<p>The ${year} rates used here are not confirmed. Check them with LHDN before you file.</p>`}
</section>`, { owner, path: "/erp" });
}

const REPEATS = { once: "one time", monthly: "every month", yearly: "every year" };

export function billsPage(data: { owner: Owner; bills: Bill[]; year: number; years: number[]; today: string; error?: string }): Html {
  const { owner, bills, year, years, today, error } = data;
  return page("Bills", html`
<section class="card">
  <h1>Add a bill</h1>
  <form class="fields" method="post" action="/erp/bills">
    <label>What is it for <input name="name" maxlength="80" placeholder="metros.my domain" required></label>
    <label>Amount (RM) <input name="amount" inputmode="decimal" placeholder="50.00" required></label>
    <label>How often <select name="repeats"><option value="once">One time</option><option value="monthly">Every month</option><option value="yearly">Every year</option></select></label>
    <label>First paid on <input type="date" name="starts_on" value="${today}" min="2020-01-01" required></label>
    <label>For <select name="source"><option value="metros">${sourceName("metros")}</option>${APPS.map((app) => html`<option value="${app.id}">${app.name}</option>`)}</select></label>
    <button>Add bill</button>
  </form>
</section>

<section class="card">
  <div class="title"><h2>Your bills</h2>${yearLinks("/erp/bills", years, year)}</div>
  <ul class="rows">
    ${bills.map((bill) => html`<li${!bill.counted && html` class="off"`}>
      <div>${bill.name}
        <small>${rm(bill.amount_sen)} ${REPEATS[bill.repeats]} · ${sourceName(bill.source)} · from ${niceDate(bill.starts_on)}${bill.ends_on && ` · stopped ${niceDate(bill.ends_on)}`}${!bill.counted && " · not counted"}</small>
        <div class="actions">
          ${bill.repeats !== "once" && !bill.ends_on && html`<form method="post" action="/erp/bills/stop" data-confirm="Stop this bill from today? What was already paid stays."><input type="hidden" name="id" value="${bill.id}"><button class="quiet">Stop</button></form>`}
          <form method="post" action="/erp/bills/count"${bill.counted && html` data-confirm="Leave this bill out of the sums, in every year?"`}><input type="hidden" name="id" value="${bill.id}"><button class="quiet">${bill.counted ? "Don't count" : "Count it"}</button></form>
        </div>
      </div>
      <span class="amount">${rm(billCost(bill, year, today))}<small>in ${year}</small></span>
    </li>`)}
    ${!bills.length && html`<li><div class="muted">No bills yet.</div></li>`}
  </ul>
</section>`, { owner, path: "/erp/bills", error });
}

export function moneyPage(data: { owner: Owner; money: Money[]; year: number; years: number[]; today: string; error?: string }): Html {
  const { owner, money, year, years, today, error } = data;
  return page("Money in", html`
<section class="card">
  <h1>Add other money</h1>
  <p class="muted">Money from your apps is collected by itself. Add here only what no app knows about, such as client work.</p>
  <form class="fields" method="post" action="/erp/money">
    <label>What is it <input name="note" maxlength="120" placeholder="Website for a client" required></label>
    <label>Amount (RM) <input name="amount" inputmode="decimal" placeholder="500.00" required></label>
    <label>Received on <input type="date" name="received_on" value="${today}" min="2026-01-01" max="${today}" required></label>
    <button>Add money</button>
  </form>
</section>

<section class="card">
  <div class="title"><h2>Money in, ${year}</h2>${yearLinks("/erp/money", years, year)}</div>
  <ul class="rows">
    ${money.map((row) => html`<li${!row.counted && html` class="off"`}>
      <div>${row.note ?? `Payment from ${sourceName(row.source)}`}
        <small>${niceDate(row.received_on)} · ${row.ref ? `no. ${row.ref}` : sourceName(row.source)}${!row.counted && " · not counted"}</small>
        <div class="actions">
          <form method="post" action="/erp/money/count"><input type="hidden" name="id" value="${row.id}"><input type="hidden" name="year" value="${year}"><button class="quiet">${row.counted ? "Don't count" : "Count it"}</button></form>
          ${row.source === "other" && html`<form method="post" action="/erp/money/delete" data-confirm="Delete this entry?"><input type="hidden" name="id" value="${row.id}"><input type="hidden" name="year" value="${year}"><button class="quiet">Delete</button></form>`}
        </div>
      </div>
      <span class="amount">${rm(row.amount_sen)}</span>
    </li>`)}
    ${!money.length && html`<li><div class="muted">Nothing yet.</div></li>`}
  </ul>
  <p class="muted small">Use "Don't count" for a test payment or one you refunded.</p>
</section>`, { owner, path: "/erp/money", error });
}

export function mePage(data: { owner: Owner; details: TaxDetails | null; year: number; years: number[]; notice?: string; error?: string }): Html {
  const { owner, details, year, years, notice, error } = data;
  const value = (sen?: number) => (sen ? (sen / 100).toFixed(2) : "");
  return page("My details", html`
<section class="card">
  <div class="title"><h1>My details, ${year}</h1>${yearLinks("/erp/me", years, year)}</div>
  <p class="muted">Used to work out your tax. Your partner does not see these amounts, only the tax to set aside for Metro's. Your share of the profit is ${owner.share_percent}%.</p>
  <form class="stack" method="post" action="/erp/me">
    <label>Your other income in ${year}, before tax (salary and other work), RM <input name="salary" inputmode="decimal" value="${value(details?.salary_sen)}" placeholder="0"></label>
    <label>Reliefs you claim, not counting your own personal one (EPF, insurance and so on), RM <input name="reliefs" inputmode="decimal" value="${value(details?.relief_sen)}" placeholder="0"></label>
    <label>Zakat paid in ${year}, RM <input name="zakat" inputmode="decimal" value="${value(details?.zakat_sen)}" placeholder="0"></label>
    <input type="hidden" name="year" value="${year}">
    <button>Save</button>
  </form>
</section>

<section class="card">
  <h2>Change password</h2>
  <form class="stack" method="post" action="/erp/me/password" data-proof data-email="${owner.email}">
    <label>Current password <input type="password" data-secret="proof" autocomplete="current-password" required></label>
    <label>New password (at least 10 characters) <input type="password" data-secret="newProof" minlength="10" autocomplete="new-password" required></label>
    <label>The new password again <input type="password" data-repeat="newProof" autocomplete="new-password" required></label>
    <input type="hidden" name="proof"><input type="hidden" name="newProof">
    <button>Change password</button>
  </form>
</section>`, { owner, path: "/erp/me", notice, error });
}
