// The pages for clients, invoices and receipts, and the company details. router.ts has signed the owner in.
import type { Env } from "../env.ts";
import {
  addClient, allCharges, cancelCharge, chargeById, chargesOfClient, clientById, clientList, companyDetails, createCharge, deleteClient,
  emailsOf, justMade, markPaid, MAX_LINES, METHODS, numberOf, readItems, saveCompany, updateClient,
} from "./charges.ts";
import type { Charge, Client, Company, Fee, Line } from "./charges.ts";
import type { Owner } from "./data.ts";
import { addMonths, isDate, isMonth, parseAmount } from "./format.ts";
import { redirect, respond, SECURITY } from "./http.ts";
import type { Field } from "./http.ts";
import { claim, feeOf, FIRST_MONTH, fillIn, MAX_FEES, MAX_MONTHS, owed, tidyName } from "./monthly.ts";
import { canPrint, documentPdf } from "./pdf.ts";
import { emailCharge } from "./send.ts";
import { message } from "./views.ts";
import { chargePage, chargesPage, clientPage, clientsPage, companyPage, newChargePage, newClientPage } from "./views-sales.ts";
import type { ClientValues, FeeValues, NewChargeValues } from "./views-sales.ts";

export interface Asked {
  env: Env; url: URL; now: Date; today: string; owner: Owner; post: boolean; path: string; field: Field; form: FormData;
}

const EMAIL_ADDRESS = /^[^\s@,;<>()"\\[\]]+@[^\s@,;<>()"\\[\]]+\.[^\s@,;<>()"\\[\]]{2,}$/;
const UNPRINTABLE = "The PDF can only show Latin letters, numbers and punctuation. Take out other characters, such as emoji.";
/** The books start here: nothing is paid before it. */
const FIRST_DAY = "2026-01-01";

// Pasted text can hold invisible characters and accents kept apart from their letters: tidy those, not refuse them.
const tidy = (text: string) => text.normalize("NFC").replace(/[\u200b-\u200d\ufeff]/g, "");
const oneLine = (text: string, max: number) => tidy(text).replace(/\s+/g, " ").slice(0, max);
const someLines = (text: string, max: number) => tidy(text).replace(/\r\n?/g, "\n").replace(/[^\S\n]/g, " ").slice(0, max);

/** The rows of monthly fees in a client's form. A row left blank is not a fee. */
function typedFees(form: FormData): FeeValues[] {
  const all = (name: string) => form.getAll(name).map((value) => String(value).trim());
  const [ids, amounts, froms] = [all("fee_id"), all("fee_amount"), all("fee_from")];
  return all("fee_what")
    .map((what, i) => ({ id: ids[i] ?? "", what: oneLine(what, 100), amount: (amounts[i] ?? "").slice(0, 20), from: froms[i] ?? "" }))
    .filter((row) => row.what || row.amount);
}

/** The client as typed (to show again if something is wrong) and as it would be saved. `before` are their fees now. */
function readClient({ field, form, today, now }: Asked, before: Fee[] = []): { typed: ClientValues; client: Omit<Client, "id">; error?: string } {
  const thisMonth = today.slice(0, 7);
  const typed = {
    name: oneLine(field("name"), 100),
    email: field("email").slice(0, 254),
    phone: oneLine(field("phone"), 30),
    address: someLines(field("address"), 300),
    note: someLines(field("note"), 500),
    fees: typedFees(form),
  };
  const fees: Fee[] = [];
  let wrong = typed.fees.length > MAX_FEES ? `At most ${MAX_FEES} monthly fees.` : undefined;
  for (const [i, row] of typed.fees.entries()) {
    const sen = parseAmount(row.amount);
    const from = row.from || thisMonth;
    if (!row.what) wrong ??= "Write what each monthly fee is for.";
    else if (!sen || sen > 99_999_999) wrong ??= "Write each monthly amount like 50 or 49.90.";
    else if (!isMonth(from) || from < FIRST_MONTH || from > addMonths(thisMonth, MAX_MONTHS)) wrong ??= "Choose the first month to charge.";
    else if (fees.some((fee) => tidyName(fee.what) === tidyName(row.what))) wrong ??= "Two monthly fees have the same name.";
    else {
      const kept = before.find((fee) => String(fee.id) === row.id && !fees.some((other) => other.id === fee.id));
      // A new one gets a number never used before, so that old documents cannot take it for one that was removed.
      fees.push({ id: kept?.id ?? now.getTime() + i, what: row.what, sen, from });
    }
  }
  const client = { ...typed, fees };
  const error = !client.name ? "Write the client's name."
    : client.email && !EMAIL_ADDRESS.test(client.email) ? "That email address does not look right."
    : wrong ? wrong
    : !canPrint(client.name + client.address + fees.map((fee) => fee.what).join("")) ? UNPRINTABLE
    : undefined;
  return { typed, client, error };
}

function typedLines(form: FormData): Line[] {
  const all = (name: string) => form.getAll(name).map((value) => String(value).trim());
  const [quantities, prices, months] = [all("qty"), all("price"), all("month")];
  return all("desc").map((description, i) => ({ description: oneLine(description, 201), qty: quantities[i] ?? "", price: prices[i] ?? "", month: months[i] ?? "" }));
}

/** Why a payment's date or way cannot be right, or null. */
function paymentError(on: string, method: string, today: string): string | null {
  if (!isDate(on) || on < FIRST_DAY || on > today) return "Check the date it was paid. It cannot be in the future.";
  if (!METHODS.includes(method)) return "Choose how it was paid.";
  return null;
}

// ---- clients

async function clients(asked: Asked): Promise<Response | null> {
  const { env, url, today, owner, post, path } = asked;
  const db = env.DB;
  const thisMonth = today.slice(0, 7);
  if (path === "/erp/clients" && !post) {
    const [list, all] = await Promise.all([clientList(db), allCharges(db)]);
    const withOwed = list.map((client) => ({ ...client, owed_sen: owed(client, all.filter((charge) => charge.client_id === client.id), thisMonth) }));
    return respond(clientsPage({ owner, clients: withOwed, notice: url.searchParams.has("removed") ? "Client removed." : undefined }));
  }
  if (path === "/erp/clients") {
    const { typed, client, error } = readClient(asked);
    if (error) return respond(newClientPage({ owner, today, values: typed, error }), 400);
    return redirect(`/erp/clients/${await addClient(db, client)}?added=1`);
  }
  if (path === "/erp/clients/new" && !post) return respond(newClientPage({ owner, today }));

  const match = path.match(/^\/erp\/clients\/(\d{1,9})(\/delete)?$/);
  if (!match) return null;
  const client = await clientById(db, Number(match[1]));
  if (!client) return respond(message("Not found", "There is no such client.", owner), 404);
  const show = async (extra: { notice?: string; error?: string; values?: ClientValues }, status = 200) =>
    respond(clientPage({ owner, today, client, charges: await chargesOfClient(db, client.id), ...extra }), status);

  if (match[2]) {
    if (!post) return null;
    if (await deleteClient(db, client.id)) return redirect("/erp/clients?removed=1");
    return show({ error: "This client has invoices or receipts on record, so they cannot be removed." }, 400);
  }
  if (!post) return show({ notice: url.searchParams.has("added") ? "Client added." : url.searchParams.has("saved") ? "Saved." : undefined });
  const read = readClient(asked, client.fees);
  if (read.error) return show({ error: read.error, values: read.typed }, 400);
  await updateClient(db, client.id, read.client);
  return redirect(`/erp/clients/${client.id}?saved=1`);
}

// ---- invoices and receipts

/** What the new invoice or receipt page says about a client's fee and unpaid months, and the lines it starts with. */
async function monthlyOf(db: D1Database, client: Client | null, today: string, count?: number) {
  if (!client) return undefined;
  const filled = fillIn(client, await chargesOfClient(db, client.id), today.slice(0, 7), count);
  return { client, ...filled };
}

async function newCharge({ env, now, today, owner, field, form }: Asked): Promise<Response> {
  const db = env.DB;
  /** What was typed, to show again if something is wrong. */
  const values: Required<NewChargeValues> = {
    client: Number(field("client")),
    lines: typedLines(form).slice(0, MAX_LINES + 1),
    note: someLines(field("note"), 500),
    paidOn: field("paid_on"),
    method: field("method"),
  };
  const client = await clientById(db, values.client || 0);
  const again = async (error: string) =>
    respond(newChargePage({ owner, clients: await clientList(db), today, values, monthly: await monthlyOf(db, client, today), error }), 400);

  if (!client) return again("Choose a client.");
  const read = readItems(typedLines(form));
  if (typeof read === "string") return again(read);
  if (!canPrint(read.items.map((item) => item.description).join("") + values.note)) return again(UNPRINTABLE);
  const kind = field("kind");
  if (kind !== "receipt" && kind !== "invoice") return again("Press Generate receipt or Generate invoice.");
  const wrong = kind === "receipt" ? paymentError(values.paidOn, values.method, today) : null;
  if (wrong) return again(wrong);

  const paid = kind === "receipt" ? { on: values.paidOn, method: values.method } : undefined;
  const items = read.items.map((item) => {
    const fee = feeOf(item, client);
    return fee ? { ...item, fee: fee.id } : item;
  });
  const charge = { client, items, total: read.total, note: values.note, today, paid };
  // Looked for first: to a second press, the months already look taken.
  const copy = await justMade(db, charge, now);
  if (copy) return redirect(`/erp/receipts/${copy}?made=1`);
  const replaced = claim(kind, items, client, await chargesOfClient(db, client.id));
  if (typeof replaced === "string") return again(replaced);
  const id = await createCharge(db, { ...charge, replaces: replaced.map((old) => old.id) }, now);
  return redirect(`/erp/receipts/${id}?made=1`);
}

/** One invoice or receipt, as a page. */
async function showCharge(asked: Asked, charge: Charge, extra: { notice?: string; error?: string } = {}, status = 200): Promise<Response> {
  const { env, owner, today } = asked;
  const [client, company, sent] = await Promise.all([clientById(env.DB, charge.client_id), companyDetails(env.DB), emailsOf(env.DB, charge.id)]);
  return respond(chargePage({ owner, charge, client: client!, company, sent, today, replyTo: company.email || owner.email, ...extra }), status);
}

async function charges(asked: Asked): Promise<Response | null> {
  const { env, url, now, today, owner, post, path, field } = asked;
  const db = env.DB;
  if (path === "/erp/receipts") return post ? newCharge(asked) : respond(chargesPage({ owner, charges: await allCharges(db) }));
  if (path === "/erp/receipts/new" && !post) {
    const client = await clientById(db, Number(url.searchParams.get("client")) || 0);
    const months = Number(url.searchParams.get("months"));
    const count = Number.isInteger(months) && months > 0 && months <= MAX_MONTHS ? months : undefined;
    const monthly = await monthlyOf(db, client, today, count);
    return respond(newChargePage({ owner, clients: await clientList(db), today, values: { client: client?.id, lines: monthly?.lines }, monthly }));
  }

  const match = path.match(/^\/erp\/receipts\/(\d{1,9})(?:\/(pdf|email|paid|cancel))?$/);
  if (!match) return null;
  const charge = await chargeById(db, Number(match[1]));
  if (!charge) return respond(message("Not found", "There is no such invoice or receipt.", owner), 404);
  const action = match[2];
  const here = `/erp/receipts/${charge.id}`;

  if (action === "pdf" && !post) {
    const file = documentPdf(charge, await companyDetails(db));
    return new Response(file, { headers: { ...SECURITY, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${numberOf(charge)}.pdf"` } });
  }
  if (!action && !post) {
    const said = url.searchParams;
    const notice = said.has("made") ? "Ready. Download it or email it to the client."
      : said.has("paid") ? `Marked as paid. This is now receipt ${numberOf(charge)}.`
      : said.has("sent") ? "Email sent."
      : said.has("cancelled") ? "Cancelled."
      : undefined;
    return showCharge(asked, charge, { notice });
  }
  if (!post) return null;

  if (action === "email") {
    if (charge.cancelled_on) return showCharge(asked, charge, { error: "Not sent: this one is cancelled." }, 400);
    const client = (await clientById(db, charge.client_id))!;
    if (!client.email) return showCharge(asked, charge, { error: "Add the client's email address first." }, 400);
    const company = await companyDetails(db);
    const why = await emailCharge(env, charge, company, client.email, company.email || owner.email, now);
    if (why) return showCharge(asked, charge, { error: `Not sent. ${why}` }, 400);
    return redirect(`${here}?sent=1`);
  }
  if (action === "paid") {
    const wrong = paymentError(field("paid_on"), field("method"), today);
    if (wrong) return showCharge(asked, charge, { error: wrong }, 400);
    if (!(await markPaid(db, charge.id, field("paid_on"), field("method")))) {
      return showCharge(asked, charge, { error: "This one is already paid or cancelled." }, 400);
    }
    return redirect(`${here}?paid=1`);
  }
  if (action === "cancel") {
    await cancelCharge(db, charge.id, today);
    return redirect(`${here}?cancelled=1`);
  }
  return null;
}

// ---- company details

async function company({ env, url, owner, post, field }: Asked): Promise<Response> {
  if (!post) {
    return respond(companyPage({ owner, company: await companyDetails(env.DB), notice: url.searchParams.has("saved") ? "Saved." : undefined }));
  }
  const values: Company = {
    name: oneLine(field("name"), 100),
    reg_no: oneLine(field("reg_no"), 60),
    address: someLines(field("address"), 300),
    email: field("email").slice(0, 254),
    phone: oneLine(field("phone"), 30),
    bank_name: oneLine(field("bank_name"), 60),
    bank_holder: oneLine(field("bank_holder"), 100),
    bank_account: oneLine(field("bank_account"), 40),
  };
  const error = !values.name ? "Write the business name."
    : values.email && !EMAIL_ADDRESS.test(values.email) ? "That email address does not look right."
    : !canPrint(Object.values(values).join("")) ? UNPRINTABLE
    : null;
  if (error) return respond(companyPage({ owner, company: values, error }), 400);
  await saveCompany(env.DB, values);
  return redirect("/erp/company?saved=1");
}

/** Null if the address is not one of these pages. */
export async function handleSales(asked: Asked): Promise<Response | null> {
  if (asked.path === "/erp/company") return company(asked);
  if (/^\/erp\/clients(\/|$)/.test(asked.path)) return clients(asked);
  if (/^\/erp\/receipts(\/|$)/.test(asked.path)) return charges(asked);
  return null;
}
