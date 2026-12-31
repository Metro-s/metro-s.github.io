// The pages for clients, invoices and receipts, and the company details. router.ts has signed the owner in.
import type { Env } from "../env.ts";
import {
  addClient, allCharges, cancelCharge, chargeById, chargesOfClient, clientById, clientList, companyDetails, createCharge, deleteClient,
  emailsOf, markPaid, MAX_LINES, METHODS, numberOf, readItems, saveCompany, updateClient,
} from "./charges.ts";
import type { Charge, Client, Company, Line } from "./charges.ts";
import type { Owner } from "./data.ts";
import { isDate } from "./format.ts";
import { redirect, respond, SECURITY } from "./http.ts";
import type { Field } from "./http.ts";
import { canPrint, documentPdf } from "./pdf.ts";
import { emailCharge } from "./send.ts";
import { message } from "./views.ts";
import { chargePage, chargesPage, clientPage, clientsPage, companyPage, newChargePage, newClientPage } from "./views-sales.ts";
import type { NewChargeValues } from "./views-sales.ts";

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

function readClient(field: Field): { client: Omit<Client, "id">; error?: string } {
  const client = {
    name: oneLine(field("name"), 100),
    email: field("email").slice(0, 254),
    phone: oneLine(field("phone"), 30),
    address: someLines(field("address"), 300),
    note: someLines(field("note"), 500),
  };
  if (!client.name) return { client, error: "Write the client's name." };
  if (client.email && !EMAIL_ADDRESS.test(client.email)) return { client, error: "That email address does not look right." };
  if (!canPrint(client.name + client.address)) return { client, error: UNPRINTABLE };
  return { client };
}

function typedLines(form: FormData): Line[] {
  const all = (name: string) => form.getAll(name).map((value) => String(value).trim());
  const [quantities, prices] = [all("qty"), all("price")];
  return all("desc").map((description, i) => ({ description: oneLine(description, 201), qty: quantities[i] ?? "", price: prices[i] ?? "" }));
}

/** Why a payment's date or way cannot be right, or null. */
function paymentError(on: string, method: string, today: string): string | null {
  if (!isDate(on) || on < FIRST_DAY || on > today) return "Check the date it was paid. It cannot be in the future.";
  if (!METHODS.includes(method)) return "Choose how it was paid.";
  return null;
}

// ---- clients

async function clients({ env, url, owner, post, path, field }: Asked): Promise<Response | null> {
  const db = env.DB;
  if (path === "/erp/clients" && !post) {
    return respond(clientsPage({ owner, clients: await clientList(db), notice: url.searchParams.has("removed") ? "Client removed." : undefined }));
  }
  if (path === "/erp/clients") {
    const { client, error } = readClient(field);
    if (error) return respond(newClientPage({ owner, values: client, error }), 400);
    return redirect(`/erp/clients/${await addClient(db, client)}?added=1`);
  }
  if (path === "/erp/clients/new" && !post) return respond(newClientPage({ owner }));

  const match = path.match(/^\/erp\/clients\/(\d{1,9})(\/delete)?$/);
  if (!match) return null;
  const client = await clientById(db, Number(match[1]));
  if (!client) return respond(message("Not found", "There is no such client.", owner), 404);
  const show = async (extra: { notice?: string; error?: string; values?: Omit<Client, "id"> }, status = 200) =>
    respond(clientPage({ owner, client, charges: await chargesOfClient(db, client.id), ...extra }), status);

  if (match[2]) {
    if (!post) return null;
    if (await deleteClient(db, client.id)) return redirect("/erp/clients?removed=1");
    return show({ error: "This client has invoices or receipts on record, so they cannot be removed." }, 400);
  }
  if (!post) return show({ notice: url.searchParams.has("added") ? "Client added." : url.searchParams.has("saved") ? "Saved." : undefined });
  const read = readClient(field);
  if (read.error) return show({ error: read.error, values: read.client }, 400);
  await updateClient(db, client.id, read.client);
  return redirect(`/erp/clients/${client.id}?saved=1`);
}

// ---- invoices and receipts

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
  const again = async (error: string) => respond(newChargePage({ owner, clients: await clientList(db), today, values, error }), 400);

  const client = await clientById(db, values.client || 0);
  if (!client) return again("Choose a client.");
  const read = readItems(typedLines(form));
  if (typeof read === "string") return again(read);
  if (!canPrint(read.items.map((item) => item.description).join("") + values.note)) return again(UNPRINTABLE);
  const kind = field("kind");
  if (kind !== "receipt" && kind !== "invoice") return again("Press Generate receipt or Generate invoice.");
  const wrong = kind === "receipt" ? paymentError(values.paidOn, values.method, today) : null;
  if (wrong) return again(wrong);

  const paid = kind === "receipt" ? { on: values.paidOn, method: values.method } : undefined;
  const id = await createCharge(db, { client, items: read.items, total: read.total, note: values.note, today, paid }, now);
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
    return respond(newChargePage({ owner, clients: await clientList(db), today, values: { client: Number(url.searchParams.get("client")) } }));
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
