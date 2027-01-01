// Clients and what they are charged. A charge is an invoice (asking to be paid), a receipt (paid), or an invoice
// that became a receipt. Nothing issued is edited or deleted: a wrong one is cancelled. Money is in sen.
import { isMonth, parseAmount } from "./format.ts";
import { FIRST_MONTH, LAST_MONTH, MAX_MONTHS, span } from "./monthly.ts";

/** Something a client pays every month. `from` is the first month it is counted, YYYY-MM. */
export interface Fee { id: number; what: string; sen: number; from: string }
export interface Client { id: number; name: string; email: string; phone: string; address: string; note: string; fees: Fee[] }
export interface ClientRow extends Client { paid_sen: number }
export interface Item {
  description: string; qty: number; unitSen: number;
  /** For a line that is for a month: the first one it covers (qty is how many), and what it is without the months. */
  month?: string; what?: string;
  /** The id of the monthly fee it was for when the document was made. */
  fee?: number;
}
export interface Charge {
  id: number; client_id: number; client_name: string; client_address: string; items: Item[]; total_sen: number; note: string;
  issued_on: string; invoice_no: string | null; receipt_no: string | null; paid_on: string | null; method: string; cancelled_on: string | null;
  /** The document that took over this unpaid one's months, and the invoices this one took over. */
  replaced_by: number | null; replaced_by_no: string | null; replaces: string | null;
}
export interface Company {
  name: string; reg_no: string; address: string; email: string; phone: string; bank_name: string; bank_holder: string; bank_account: string;
}
export interface Sent { kind: Kind; sent_to: string; sent_at: number }
export type Kind = "invoice" | "receipt";

export const METHODS = ["Bank transfer", "DuitNow / QR", "Cash", "Card", "Cheque", "Other"];

/** Once paid, it is a receipt. */
export const kindOf = (charge: Charge): Kind => (charge.receipt_no ? "receipt" : "invoice");
export const numberOf = (charge: Charge) => (charge.receipt_no ?? charge.invoice_no)!;
/** "invoice INV-2026-0001", for a document that took over others. */
export const replacedWords = (charge: Charge) => `${charge.replaces!.includes(",") ? "invoices" : "invoice"} ${charge.replaces}`;

export const MAX_LINES = 30;
export interface Line { description: string; qty: string; price: string; month?: string }

/** The lines typed in the form and their total, or why they cannot be used. Empty lines are skipped. */
export function readItems(lines: Line[]): { items: Item[]; total: number } | string {
  const items: Item[] = [];
  for (const { description, qty, price, month } of lines) {
    if (!description && !price) continue;
    const unitSen = parseAmount(price);
    if (!description) return "Each line needs a description.";
    if (description.length > 200) return "Keep each description under 200 letters.";
    if (qty && !/^[1-9]\d{0,3}$/.test(qty)) return "A quantity is a whole number, like 1 or 12.";
    if (unitSen === null) return "Write each price like 50 or 49.90.";
    const count = Number(qty || 1);
    if (!month) {
      items.push({ description, qty: count, unitSen });
      continue;
    }
    if (!isMonth(month) || month < FIRST_MONTH || month > LAST_MONTH) return "Choose the month the line starts at.";
    if (count > MAX_MONTHS) return `At most ${MAX_MONTHS} months fit on one line.`;
    items.push({ description: `${description}, ${span(month, count)}`, qty: count, unitSen, month, what: description });
  }
  if (!items.length) return "Add at least one line with a description and a price.";
  if (items.length > MAX_LINES) return `At most ${MAX_LINES} lines fit on one document.`;
  const total = items.reduce((sum, item) => sum + item.qty * item.unitSen, 0);
  if (total <= 0) return "The total must be more than RM 0.";
  if (total > 99_999_999_999) return "That total is too large. Check the prices and quantities.";
  return { items, total };
}

// ---- clients

const CLIENT = "id, name, email, phone, address, note, fees";
const withFees = <T>(row: T & { fees: string }) => ({ ...row, fees: JSON.parse(row.fees) as Fee[] });

export async function clientList(db: D1Database): Promise<ClientRow[]> {
  return (await db.prepare(
    `SELECT c.id, c.name, c.email, c.phone, c.address, c.note, c.fees,
       COALESCE(SUM(CASE WHEN ch.receipt_no IS NOT NULL THEN ch.total_sen END), 0) AS paid_sen
     FROM clients c LEFT JOIN charges ch ON ch.client_id = c.id AND ch.cancelled_on IS NULL
     GROUP BY c.id ORDER BY c.name COLLATE NOCASE, c.id`,
  ).all<Omit<ClientRow, "fees"> & { fees: string }>()).results.map(withFees);
}

export async function clientById(db: D1Database, id: number): Promise<Client | null> {
  const row = await db.prepare(`SELECT ${CLIENT} FROM clients WHERE id = ?`).bind(id).first<Omit<Client, "fees"> & { fees: string }>();
  return row ? withFees(row) : null;
}

export async function addClient(db: D1Database, client: Omit<Client, "id">): Promise<number> {
  const made = await db.prepare("INSERT INTO clients (name, email, phone, address, note, fees) VALUES (?, ?, ?, ?, ?, ?) RETURNING id")
    .bind(client.name, client.email, client.phone, client.address, client.note, JSON.stringify(client.fees))
    .first<{ id: number }>();
  return made!.id;
}

export async function updateClient(db: D1Database, id: number, client: Omit<Client, "id">): Promise<void> {
  await db.prepare("UPDATE clients SET name = ?, email = ?, phone = ?, address = ?, note = ?, fees = ? WHERE id = ?")
    .bind(client.name, client.email, client.phone, client.address, client.note, JSON.stringify(client.fees), id).run();
}

/** Only a client with no invoice or receipt, not even a cancelled one, can be removed. */
export async function deleteClient(db: D1Database, id: number): Promise<boolean> {
  return !!(await db.prepare("DELETE FROM clients WHERE id = ? AND NOT EXISTS (SELECT 1 FROM charges WHERE client_id = ?) RETURNING id")
    .bind(id, id).first());
}

// ---- invoices and receipts

type Row = Omit<Charge, "items"> & { items: string };
const CHARGE = `SELECT id, client_id, client_name, client_address, items, total_sen, note, issued_on, invoice_no, receipt_no, paid_on, method, cancelled_on, replaced_by,
  (SELECT COALESCE(n.receipt_no, n.invoice_no) FROM charges n WHERE n.id = charges.replaced_by) AS replaced_by_no,
  (SELECT group_concat(o.invoice_no, ', ') FROM charges o WHERE o.replaced_by = charges.id) AS replaces
  FROM charges`;
const toCharge = (row: Row): Charge => ({ ...row, items: JSON.parse(row.items) as Item[] });

export async function allCharges(db: D1Database): Promise<Charge[]> {
  return (await db.prepare(`${CHARGE} ORDER BY id DESC`).all<Row>()).results.map(toCharge);
}

export async function chargesOfClient(db: D1Database, clientId: number): Promise<Charge[]> {
  return (await db.prepare(`${CHARGE} WHERE client_id = ? ORDER BY id DESC`).bind(clientId).all<Row>()).results.map(toCharge);
}

/** Invoices not paid yet, the oldest first. */
export async function waitingCharges(db: D1Database): Promise<Charge[]> {
  return (await db.prepare(`${CHARGE} WHERE receipt_no IS NULL AND cancelled_on IS NULL ORDER BY issued_on, id`).all<Row>()).results.map(toCharge);
}

export async function chargeById(db: D1Database, id: number): Promise<Charge | null> {
  const row = await db.prepare(`${CHARGE} WHERE id = ?`).bind(id).first<Row>();
  return row ? toCharge(row) : null;
}

export interface NewCharge {
  client: Client; items: Item[]; total: number; note: string; today: string;
  /** Set when the money has already arrived: a receipt is made straight away. */
  paid?: { on: string; method: string };
  /** Unpaid invoices whose months this one takes over. */
  replaces?: number[];
}

/** The same thing made twice within this long is one press too many. */
const TWICE_MS = 10_000;

/** An exact copy, a moment old: the same client, lines, note and date. */
function copyOf({ client, items, note, paid }: NewCharge, now: Date) {
  const column = paid ? "receipt_no" : "invoice_no";
  return {
    where: `client_id = ? AND items = ? AND note = ? AND COALESCE(paid_on, '') = ? AND created_at > ? AND cancelled_on IS NULL AND ${column} IS NOT NULL`,
    values: [client.id, JSON.stringify(items), note, paid?.on ?? "", now.getTime() - TWICE_MS],
  };
}

/** The id of the copy made a moment ago, if there is one. */
export async function justMade(db: D1Database, charge: NewCharge, now: Date): Promise<number | null> {
  const copy = copyOf(charge, now);
  const found = await db.prepare(`SELECT id FROM charges WHERE ${copy.where} ORDER BY id DESC`).bind(...copy.values).first<{ id: number }>();
  return found?.id ?? null;
}

/** Makes an invoice, or a receipt when `paid` is set, and returns its id. The number is taken in the same statement. */
export async function createCharge(db: D1Database, charge: NewCharge, now: Date): Promise<number> {
  const { client, total, note, today, paid, replaces = [] } = charge;
  const column = paid ? "receipt_no" : "invoice_no";
  const prefix = `${paid ? "RCP" : "INV"}-${(paid?.on ?? today).slice(0, 4)}-`;
  const copy = copyOf(charge, now);
  const insert = db.prepare(
    `INSERT INTO charges (client_id, client_name, client_address, items, total_sen, note, issued_on, ${column}, paid_on, method, created_at)
     SELECT ?, ?, ?, ?, ?, ?, ?, ? || printf('%04d', seq.n), ?, ?, ?
     FROM (SELECT COALESCE(MAX(CAST(substr(${column}, 10) AS INTEGER)), 0) + 1 AS n FROM charges WHERE ${column} LIKE ? || '%') AS seq
     WHERE NOT EXISTS (SELECT 1 FROM charges WHERE ${copy.where})
     RETURNING id`,
  ).bind(client.id, client.name, client.address, JSON.stringify(charge.items), total, note, today, prefix, paid?.on ?? null, paid?.method ?? "", now.getTime(), prefix, ...copy.values);
  // Only if the new one was really made, and never one that has been paid meanwhile.
  const retire = replaces.map((id) => db.prepare(
    `UPDATE charges SET cancelled_on = ?, replaced_by = (SELECT id FROM charges WHERE client_id = ? AND created_at = ? ORDER BY id DESC)
     WHERE id = ? AND receipt_no IS NULL AND cancelled_on IS NULL AND EXISTS (SELECT 1 FROM charges WHERE client_id = ? AND created_at = ?)`,
  ).bind(today, client.id, now.getTime(), id, client.id, now.getTime()));
  const [made] = await db.batch<{ id: number }>([insert, ...retire]);
  return made.results[0]?.id ?? (await justMade(db, charge, now))!;
}

/** Turns an invoice into a receipt. False if it is already paid or cancelled. */
export async function markPaid(db: D1Database, id: number, on: string, method: string): Promise<boolean> {
  const prefix = `RCP-${on.slice(0, 4)}-`;
  return !!(await db.prepare(
    `UPDATE charges SET paid_on = ?, method = ?, receipt_no = ? || printf('%04d',
       (SELECT COALESCE(MAX(CAST(substr(receipt_no, 10) AS INTEGER)), 0) + 1 FROM charges WHERE receipt_no LIKE ? || '%'))
     WHERE id = ? AND receipt_no IS NULL AND cancelled_on IS NULL RETURNING id`,
  ).bind(on, method, prefix, prefix, id).first());
}

export async function cancelCharge(db: D1Database, id: number, today: string): Promise<void> {
  await db.prepare("UPDATE charges SET cancelled_on = ? WHERE id = ? AND cancelled_on IS NULL").bind(today, id).run();
}

// ---- emails

export async function emailsOf(db: D1Database, chargeId: number): Promise<Sent[]> {
  return (await db.prepare("SELECT kind, sent_to, sent_at FROM charge_emails WHERE charge_id = ? ORDER BY sent_at DESC, id DESC").bind(chargeId).all<Sent>()).results;
}

const AGAIN_MS = 60_000;

/** Takes the turn to send, in one statement: null if this document was sent less than a minute ago. */
export async function startEmail(db: D1Database, chargeId: number, kind: Kind, to: string, now: Date): Promise<number | null> {
  const made = await db.prepare(
    `INSERT INTO charge_emails (charge_id, kind, sent_to, sent_at)
     SELECT ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM charge_emails WHERE charge_id = ? AND kind = ? AND sent_at > ?)
     RETURNING id`,
  ).bind(chargeId, kind, to, now.getTime(), chargeId, kind, now.getTime() - AGAIN_MS).first<{ id: number }>();
  return made?.id ?? null;
}

/** It did not go: forget it, so that it can be tried again at once. */
export async function dropEmail(db: D1Database, id: number): Promise<void> {
  await db.prepare("DELETE FROM charge_emails WHERE id = ?").bind(id).run();
}

// ---- the company the documents are from

export async function companyDetails(db: D1Database): Promise<Company> {
  return (await db.prepare("SELECT name, reg_no, address, email, phone, bank_name, bank_holder, bank_account FROM company WHERE id = 1").first<Company>())!;
}

export async function saveCompany(db: D1Database, c: Company): Promise<void> {
  await db.prepare("UPDATE company SET name = ?, reg_no = ?, address = ?, email = ?, phone = ?, bank_name = ?, bank_holder = ?, bank_account = ? WHERE id = 1")
    .bind(c.name, c.reg_no, c.address, c.email, c.phone, c.bank_name, c.bank_holder, c.bank_account).run();
}
