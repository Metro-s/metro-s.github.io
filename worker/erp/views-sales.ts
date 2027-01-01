// The pages for clients, invoices and receipts, and the company details.
import { kindOf, METHODS, numberOf, replacedWords } from "./charges.ts";
import type { Charge, Client, ClientRow, Company, Line, Sent } from "./charges.ts";
import type { Owner } from "./data.ts";
import { addMonths, isMonth, niceDate, niceMonth, niceTime, rm } from "./format.ts";
import { html, type Html } from "./html.ts";
import { FIRST_MONTH, LAST_MONTH, monthByMonth, owed, paidUpTo } from "./monthly.ts";
import type { MonthRow } from "./monthly.ts";
import { chargeTable, page, statusTag } from "./views.ts";

const newDocument = (clientId?: number) =>
  html`<a class="button" href="/erp/receipts/new${clientId ? html`?client=${clientId}` : ""}">New invoice or receipt</a>`;

/** The months that can be picked: from when the books start to some years ahead. */
function monthOptions(today: string, chosen?: string) {
  const ahead = addMonths(today.slice(0, 7), 36);
  const last = isMonth(chosen) && chosen > ahead && chosen <= LAST_MONTH ? chosen : ahead;
  const months: string[] = [];
  for (let month = FIRST_MONTH; month <= last; month = addMonths(month, 1)) months.push(month);
  return months.map((month) => html`<option value="${month}"${month === chosen && html` selected`}>${niceMonth(month)}</option>`);
}

// ---- clients

export function clientsPage(data: { owner: Owner; clients: (ClientRow & { owed_sen: number })[]; notice?: string }): Html {
  const { owner, clients, notice } = data;
  return page("Clients", html`
<section class="card">
  ${clients.length
    ? html`<div class="table-wrap"><table>
    <thead><tr><th>Name</th><th class="wide-only">Email</th><th class="wide-only">Phone</th><th class="num wide-only">Monthly</th><th class="num">Paid</th><th class="num">Owes now</th></tr></thead>
    <tbody>
    ${clients.map((client) => html`<tr>
      <td><a href="/erp/clients/${client.id}">${client.name}</a></td>
      <td class="wide-only">${client.email || "–"}</td>
      <td class="wide-only">${client.phone || "–"}</td>
      <td class="num wide-only">${client.fees.length ? rm(client.fees.reduce((sum, fee) => sum + fee.sen, 0)) : "–"}</td>
      <td class="num">${rm(client.paid_sen)}</td>
      <td class="num">${rm(client.owed_sen)}</td>
    </tr>`)}
    </tbody>
  </table></div>`
    : html`<p class="muted">No clients yet. Add one, then make their invoice or receipt.</p>`}
</section>`, { owner, path: "/erp/clients", notice, actions: html`<a class="button" href="/erp/clients/new">New client</a>` });
}

/** One monthly fee in a client's form, as typed: the amount is in ringgit. */
export interface FeeValues { id: string; what: string; amount: string; from: string }
export interface ClientValues { name?: string; email?: string; phone?: string; address?: string; note?: string; fees?: FeeValues[] }

const valuesOf = (client: Client): ClientValues => ({
  ...client,
  fees: client.fees.map((fee) => ({ id: String(fee.id), what: fee.what, amount: (fee.sen / 100).toFixed(2), from: fee.from })),
});

const NO_FEE: FeeValues = { id: "", what: "", amount: "", from: "" };

const feeRow = (fee: FeeValues, today: string) => html`<div class="fee" data-line>
        <input type="hidden" name="fee_id" value="${fee.id}">
        <label class="fee-what">What for <input name="fee_what" value="${fee.what}" maxlength="100" placeholder="Server"></label>
        <label>RM a month <input name="fee_amount" value="${fee.amount}" maxlength="20" inputmode="decimal" placeholder="50.00"></label>
        <label>First month to charge <select name="fee_from" data-blank="${today.slice(0, 7)}">${monthOptions(today, fee.from || today.slice(0, 7))}</select></label>
        <button type="button" class="quiet" data-remove-line aria-label="Remove this monthly fee">×</button>
      </div>`;

const clientFields = (v: ClientValues, today: string) => html`
    <label>Name (person or company) <input name="name" value="${v.name}" maxlength="100" required></label>
    <label>Email (to send them documents) <input type="email" name="email" value="${v.email}" maxlength="254"></label>
    <label>Phone <input name="phone" value="${v.phone}" maxlength="30" inputmode="tel"></label>
    <label class="wide">Address (printed on their documents) <textarea name="address" rows="3" maxlength="300">${v.address}</textarea></label>
    <label class="wide">Your own note (never printed) <textarea name="note" rows="2" maxlength="500" placeholder="Server renews every January">${v.note}</textarea></label>
    <div class="wide fees">
      <h3>Monthly fees</h3>
      <p class="muted small">What they pay every month, such as a server or email. Leave empty if nothing.</p>
      <div data-lines-body>${(v.fees?.length ? v.fees : [NO_FEE]).map((fee) => feeRow(fee, today))}</div>
      <template data-line-template>${feeRow(NO_FEE, today)}</template>
      <p><button type="button" class="quiet" data-add-line>+ Add another monthly fee</button></p>
      <p class="total"><span>A month</span><output data-total>RM 0.00</output></p>
    </div>`;

export function newClientPage(data: { owner: Owner; today: string; values?: ClientValues; error?: string }): Html {
  const { owner, today, values = {}, error } = data;
  return page("New client", html`
<section class="card">
  <form class="fields fields--3" method="post" action="/erp/clients" data-lines>${clientFields(values, today)}
    <div class="actions wide"><button>Add client</button><a class="button quiet" href="/erp/clients">Back</a></div>
  </form>
</section>`, { owner, path: "/erp/clients", error });
}

const monthTag = (row: MonthRow, thisMonth: string) =>
  row.charge?.receipt_no ? html`<span class="tag tag--good">Paid</span>`
    : row.charge ? html`<span class="tag tag--wait">Waiting</span>`
    : row.month < thisMonth ? html`<span class="tag tag--bad">Not paid</span>`
    : html`<span class="tag tag--wait">Due</span>`;

/** What a client has paid and still owes, one month at a time. */
function monthsCard(client: Client, charges: Charge[], today: string): Html {
  const thisMonth = today.slice(0, 7);
  const rows = monthByMonth(client, charges, thisMonth);
  const owes = owed(client, charges, thisMonth);
  const upTo = paidUpTo(client, charges);
  const aYearAgo = `${Number(today.slice(0, 4)) - 1}${today.slice(4)}`;
  const paid = charges.filter((c) => !c.cancelled_on && c.paid_on && c.paid_on > aYearAgo).reduce((sum, c) => sum + c.total_sen, 0);
  return html`<section class="card" id="record">
  <h2>Month by month</h2>
  <p class="muted">${client.fees.length
    ? `${client.fees.map((fee) => `${fee.what} ${rm(fee.sen)} a month, from ${niceMonth(fee.from)}`).join("; ")}.`
    : "No monthly fee set. Add one under Details to also see the months not paid yet."}</p>
  <div class="figures">
    ${owes > 0 && html`<div class="owes"><span class="muted">Owes now</span><b>${rm(owes)}</b></div>`}
    <div><span class="muted">Paid in the last 12 months</span><b>${rm(paid)}</b></div>
    ${upTo && html`<div><span class="muted">Monthly fees</span><b>Paid up to ${niceMonth(upTo)}</b></div>`}
  </div>
  ${rows.length
    ? html`<div class="table-wrap"><table>
    <thead><tr><th>Month</th><th>For</th><th class="num">Amount</th><th>Status</th></tr></thead>
    <tbody>
    ${rows.map((row) => html`<tr>
      <td class="month">${niceMonth(row.month)}</td>
      <td>${row.what}</td>
      <td class="num amount">${rm(row.sen)}</td>
      <td>${monthTag(row, thisMonth)}${row.charge && html`<small><a href="/erp/receipts/${row.charge.id}">${numberOf(row.charge)}</a></small><small>${niceDate(row.charge.paid_on ?? row.charge.issued_on)}</small>`}</td>
    </tr>`)}
    </tbody>
  </table></div>`
    : html`<p class="muted">Nothing in the last 12 months.</p>`}
</section>`;
}

export function clientPage(data: { owner: Owner; today: string; client: Client; charges: Charge[]; values?: ClientValues; notice?: string; error?: string }): Html {
  const { owner, today, client, charges, values, notice, error } = data;
  return page(client.name, html`
${monthsCard(client, charges, today)}

<section class="card">
  <h2>Invoices and receipts</h2>
  ${charges.length ? chargeTable(charges, false) : html`<p class="muted">Nothing for this client yet.</p>`}
</section>

<section class="card">
  <h2>Details</h2>
  <form class="fields fields--3" method="post" action="/erp/clients/${client.id}" data-lines>${clientFields(values ?? valuesOf(client), today)}
    <div class="actions wide"><button>Save</button></div>
  </form>
  ${!charges.length && html`<form class="actions" method="post" action="/erp/clients/${client.id}/delete" data-confirm="Remove this client?"><button class="quiet danger">Remove client</button></form>`}
</section>`, { owner, path: "/erp/clients", notice, error, actions: newDocument(client.id) });
}

// ---- invoices and receipts

export function chargesPage(data: { owner: Owner; charges: Charge[] }): Html {
  const { owner, charges } = data;
  return page("Invoices & receipts", html`
<section class="card">
  ${charges.length ? chargeTable(charges) : html`<p class="muted">No invoices or receipts yet.</p>`}
</section>`, { owner, path: "/erp/receipts", actions: newDocument() });
}

export interface NewChargeValues { client?: number; lines?: Line[]; note?: string; paidOn?: string; method?: string }

const methodSelect = (chosen?: string) => html`<select name="method">${METHODS.map((method) => html`<option${method === chosen && html` selected`}>${method}</option>`)}</select>`;

const BLANK: Line = { description: "", qty: "", price: "" };

const lineRow = (line: Line, today: string) => html`<div class="line" data-line>
      <label class="line-what">Description <input name="desc" value="${line.description}" maxlength="200" placeholder="Server"></label>
      <label class="line-month">From month <select name="month"><option value="">Not monthly</option>${monthOptions(today, line.month)}</select></label>
      <label>Qty <input name="qty" value="${line.qty}" inputmode="numeric" placeholder="1"></label>
      <label>Price (RM) <input name="price" value="${line.price}" inputmode="decimal" placeholder="50.00"></label>
      <div class="line-amount"><span>Amount</span><output data-amount>–</output></div>
      <button type="button" class="quiet" data-remove-line aria-label="Remove this line">×</button>
    </div>`;

/** The chosen client: what is owed now, and what to say about invoices still waiting. */
export interface MonthlyHelp { client: Client; dueSen: number; notes: string[] }

const monthlyCard = ({ client, dueSen, notes }: MonthlyHelp) => {
  const fill = (months: number) => `/erp/receipts/new?client=${client.id}&months=${months}`;
  return html`${notes.map((note) => html`<p class="hint">${note}</p>`)}
  ${client.fees.length > 0 && html`<section class="card">
    <h2>Monthly fees</h2>
    <p>Every month: ${client.fees.map((fee) => `${fee.what} ${rm(fee.sen)}`).join(", ")}. Fill in:</p>
    <div class="actions">
      ${dueSen > 0 && html`<a class="button quiet" href="/erp/receipts/new?client=${client.id}">Owed now (${rm(dueSen)})</a>`}
      <a class="button quiet" href="${fill(1)}">1 month</a>
      <a class="button quiet" href="${fill(6)}">6 months</a>
      <a class="button quiet" href="${fill(12)}">1 year</a>
    </div>
    <p class="muted small">For another number of months, change Qty below. You can change the price too. Keep the names on those lines, so they are counted as the monthly fees.</p>
  </section>`}`;
};

export function newChargePage(data: {
  owner: Owner; clients: ClientRow[]; today: string; values?: NewChargeValues; monthly?: MonthlyHelp; error?: string;
}): Html {
  const { owner, clients, today, values = {}, monthly, error } = data;
  const options = { owner, path: "/erp/receipts", error };
  if (!clients.length) {
    return page("New invoice or receipt", html`<section class="card"><p>Add the client first, then come back to make their invoice or receipt.</p>
  <p><a class="button" href="/erp/clients/new">New client</a></p></section>`, options);
  }
  // The first button is the one Enter presses. This one does nothing, so Enter cannot make a document by accident.
  return page("New invoice or receipt", html`
<form class="sheet" method="post" action="/erp/receipts" data-lines autocomplete="off">
  <button type="submit" disabled hidden></button>
  <section class="card">
    <h2>Client</h2>
    <div class="fields">
      <label>Who is paying <select name="client" required data-client-pick><option value="">Choose a client…</option>${clients.map((client) => html`<option value="${client.id}"${client.id === values.client && html` selected`}>${client.name}</option>`)}</select></label>
      <p><a href="/erp/clients/new">Add a new client</a></p>
    </div>
  </section>

  ${monthly && monthlyCard(monthly)}

  <section class="card">
    <h2>What they pay for</h2>
    <p class="muted">To record which month a line is for, choose it under From month. Qty is then the number of months.</p>
    <div data-lines-body>${(values.lines?.length ? values.lines : [BLANK]).map((line) => lineRow(line, today))}</div>
    <template data-line-template>${lineRow(BLANK, today)}</template>
    <p><button type="button" class="quiet" data-add-line>+ Add a line</button></p>
    <p class="total"><span>Total</span><output data-total>RM 0.00</output></p>
    <label>Note on the document (optional) <textarea name="note" rows="2" maxlength="500">${values.note}</textarea></label>
  </section>

  <section class="card">
    <h2>Make it</h2>
    <p><b>Receipt</b>: they have paid. <b>Invoice</b>: you are asking them to pay. It becomes a receipt when you mark it paid.</p>
    <div class="fields">
      <label>Paid on (receipt only) <input type="date" name="paid_on" value="${values.paidOn || today}" min="2026-01-01" max="${today}"></label>
      <label>Paid by (receipt only) ${methodSelect(values.method)}</label>
    </div>
    <div class="actions"><button name="kind" value="receipt">Generate receipt</button><button class="quiet" name="kind" value="invoice">Generate invoice</button></div>
    <p class="muted small">Check the total first. A document cannot be changed afterwards, only cancelled.</p>
  </section>
</form>`, options);
}

export function chargePage(data: {
  owner: Owner; charge: Charge; client: Client; company: Company; sent: Sent[]; replyTo: string; today: string; notice?: string; error?: string;
}): Html {
  const { owner, charge, client, company, sent, replyTo, today, notice, error } = data;
  const receipt = kindOf(charge) === "receipt";
  const word = receipt ? "receipt" : "invoice";
  const number = numberOf(charge);
  const sentAlready = sent.some((email) => email.kind === kindOf(charge));
  const bank = [company.bank_name, company.bank_holder, company.bank_account].filter(Boolean);
  const here = `/erp/receipts/${charge.id}`;

  return page(`${receipt ? "Receipt" : "Invoice"} ${number}`, html`
<div class="cols">
<article class="paper" aria-label="Preview">
  <header>
    <div class="from">
      <img src="/logo-light.png" alt="Metro's" width="414" height="144">
      <b>${company.name}</b>
      ${company.reg_no && html`<span>${company.reg_no}</span>`}
      ${company.address && html`<span class="pre">${company.address}</span>`}
      ${company.email && html`<span>${company.email}</span>`}
      ${company.phone && html`<span>${company.phone}</span>`}
    </div>
    <div class="what">
      <h2>${receipt ? "RECEIPT" : "INVOICE"}</h2>
      <span>${number}</span>
      <span>Date: ${niceDate(charge.paid_on ?? charge.issued_on)}</span>
    </div>
  </header>
  <p class="label">${receipt ? "Received from" : "Bill to"}</p>
  <p><b>${charge.client_name}</b>${charge.client_address && html`<br><span class="pre">${charge.client_address}</span>`}</p>
  <div class="table-wrap"><table>
    <thead><tr><th>Description</th><th class="num">Qty</th><th class="num wide-only">Price</th><th class="num">Amount</th></tr></thead>
    <tbody>${charge.items.map((item) => html`<tr><td>${item.description}</td><td class="num">${item.qty}</td><td class="num wide-only">${rm(item.unitSen)}</td><td class="num">${rm(item.qty * item.unitSen)}</td></tr>`)}</tbody>
  </table></div>
  <p class="total"><span>${receipt ? "Total paid" : "Amount due"}</span><b>${rm(charge.total_sen)}</b></p>
  ${charge.replaces && html`<p>Replaces ${replacedWords(charge)}.</p>`}
  ${receipt
    ? html`<p>Paid by ${charge.method} on ${niceDate(charge.paid_on!)}.${charge.invoice_no && ` For invoice ${charge.invoice_no}.`} Thank you.</p>`
    : html`<p class="label">How to pay</p><p>${bank.map((part) => html`${part}<br>`)}Please use ${number} as the payment reference.</p>`}
  ${charge.note && html`<p class="label">Note</p><p class="pre">${charge.note}</p>`}
  ${charge.cancelled_on && html`<p class="stamp">Cancelled</p>`}
</article>

<div class="side-cards">
  <section class="card">
    <p>${statusTag(charge)}</p>
    ${charge.replaced_by && html`<p class="muted small">Replaced by <a href="/erp/receipts/${charge.replaced_by}">${charge.replaced_by_no}</a>.</p>`}
    <p class="muted">For <a href="/erp/clients/${client.id}">${client.name}</a></p>
    <div class="stack">
      <a class="button" href="${here}/pdf">Download PDF</a>
      ${!charge.cancelled_on && client.email && html`<form method="post" action="${here}/email"${sentAlready && html` data-confirm="It was emailed before. Send it again?"`}><button class="full">${sentAlready ? "Email it again" : "Email to client"}</button></form>`}
    </div>
    ${!charge.cancelled_on && (client.email
      ? html`<p class="muted small">To ${client.email}. Replies go to ${replyTo}.</p>`
      : html`<p class="hint">To email it, <a href="/erp/clients/${client.id}">add the client's email address</a>.</p>`)}
    ${sent.length > 0 && html`<ul class="rows small">${sent.map((email) => html`<li><div>${email.kind === "receipt" ? "Receipt" : "Invoice"} emailed to ${email.sent_to}<small>${niceTime(new Date(email.sent_at).toISOString())}</small></div></li>`)}</ul>`}
  </section>

  ${!receipt && !charge.cancelled_on && !bank.length && html`<p class="hint">The invoice does not say where to pay. <a href="/erp/company">Add your bank account</a>.</p>`}

  ${!receipt && !charge.cancelled_on && html`<section class="card">
    <h2>Have they paid?</h2>
    <form class="stack" method="post" action="${here}/paid">
      <label>Paid on <input type="date" name="paid_on" value="${today}" min="2026-01-01" max="${today}" required></label>
      <label>Paid by ${methodSelect()}</label>
      <button>Mark paid and make receipt</button>
    </form>
  </section>`}

  ${!charge.cancelled_on && html`<section class="card">
    <form method="post" action="${here}/cancel" data-confirm="Cancel ${number}? This cannot be undone."><button class="quiet danger full">Cancel this ${word}</button></form>
    <p class="muted small">It stays on record, marked cancelled${receipt && ", and its money leaves Money in"}.</p>
  </section>`}
</div>
</div>`, { owner, path: "/erp/receipts", notice, error, actions: html`<a class="button quiet" href="/erp/receipts">All documents</a>` });
}

// ---- company details

export function companyPage(data: { owner: Owner; company: Company; notice?: string; error?: string }): Html {
  const { owner, company, notice, error } = data;
  return page("Company details", html`
<form class="sheet" method="post" action="/erp/company">
  <section class="card">
    <h2>Who your invoices and receipts are from</h2>
    <div class="fields fields--2">
      <label>Business name <input name="name" value="${company.name}" maxlength="100" required></label>
      <label>Registration number <input name="reg_no" value="${company.reg_no}" maxlength="60"></label>
      <label>Email (clients reply here) <input type="email" name="email" value="${company.email}" maxlength="254"></label>
      <label>Phone <input name="phone" value="${company.phone}" maxlength="30" inputmode="tel"></label>
      <label class="wide">Address <textarea name="address" rows="3" maxlength="300">${company.address}</textarea></label>
    </div>
  </section>
  <section class="card">
    <h2>Where clients pay you</h2>
    <p class="muted">Printed on invoices.</p>
    <div class="fields fields--3">
      <label>Bank <input name="bank_name" value="${company.bank_name}" maxlength="60" placeholder="Maybank"></label>
      <label>Account holder <input name="bank_holder" value="${company.bank_holder}" maxlength="100"></label>
      <label>Account number <input name="bank_account" value="${company.bank_account}" maxlength="40" inputmode="numeric"></label>
    </div>
  </section>
  <div class="actions"><button>Save</button></div>
</form>`, { owner, path: "/erp/company", notice, error });
}
