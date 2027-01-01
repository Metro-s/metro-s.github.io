// A client's monthly fee, and which month each line of an invoice or receipt is for. A line that is for a month says
// which month it starts at, and its quantity is how many months it covers. Several things can be for the same month
// (a server, email, a domain); the monthly fee is the line with the fee's name.
import type { Charge, Client, Item, Kind, Line } from "./charges.ts";
import { addMonths, niceMonth, rm } from "./format.ts";

/** The books start here. */
export const FIRST_MONTH = "2026-01";
export const LAST_MONTH = "2099-12";
export const MAX_MONTHS = 60;

/** The months a line covers, the first one first. */
const monthsOf = (item: Item): string[] =>
  item.month ? Array.from({ length: item.qty }, (_, i) => addMonths(item.month!, i)) : [];

/** "Nov 2026", or "Nov 2026 to Jan 2027". */
export const span = (from: string, count: number) =>
  count > 1 ? `${niceMonth(from)} to ${niceMonth(addMonths(from, count - 1))}` : niceMonth(from);

/** Months in words, those that follow one another given as one span. */
function listOf(months: string[]): string {
  const runs: [string, number][] = [];
  for (const month of [...months].sort()) {
    const run = runs.at(-1);
    if (run && addMonths(run[0], run[1]) === month) run[1]++;
    else runs.push([month, 1]);
  }
  return runs.map(([from, count]) => span(from, count)).join(", ");
}

const tidyName = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

/** Whether a line is the client's monthly fee: it has the fee's name, or had it when the document was made. */
export const isFee = (item: Item, client: Client) =>
  !!item.month && !!client.monthly_sen && (!!item.fee || tidyName(item.what!) === tidyName(client.monthly_what));

/** One month of one line. `key` tells apart the different things a month can be for. */
interface Part { month: string; key: string; what: string; sen: number; fee: boolean; charge?: Charge }

function partsOf(items: Item[], client: Client, charge?: Charge): Part[] {
  return items.flatMap((item) => {
    const what = item.what ?? item.description;
    const fee = isFee(item, client);
    return monthsOf(item).map((month) => ({ month, key: `${month} ${fee ? "" : tidyName(what)}`, what, sen: item.unitSen, fee, charge }));
  });
}

/** "Server, Nov 2026 to Dec 2026; Email, Nov 2026" */
function inWords(parts: Part[]): string {
  const names = new Map<string, string[]>();
  for (const { what, month } of parts) names.set(what, [...(names.get(what) ?? []), month]);
  return [...names].map(([what, months]) => `${what}, ${listOf(months)}`).join("; ");
}

const counts = (charge: Charge) => !charge.cancelled_on;
const waits = (charge: Charge) => !charge.cancelled_on && !charge.receipt_no;

/** Months up to now that have a fee and are on no document. */
function unbilled(client: Client, charges: Charge[], thisMonth: string): string[] {
  const months: string[] = [];
  if (!client.monthly_sen || !client.monthly_from) return months;
  const billed = new Set(charges.filter(counts).flatMap((charge) => partsOf(charge.items, client)).filter((part) => part.fee).map((part) => part.month));
  for (let month = client.monthly_from; month <= thisMonth; month = addMonths(month, 1)) {
    if (!billed.has(month)) months.push(month);
  }
  return months;
}

/** What they have not paid: invoices waiting, and monthly fees up to now that are on none. */
export function owed(client: Client, charges: Charge[], thisMonth: string): number {
  const waiting = charges.filter(waits).reduce((sum, charge) => sum + charge.total_sen, 0);
  return waiting + client.monthly_sen * unbilled(client, charges, thisMonth).length;
}

/** The last of the months whose fee was paid one after another from the first, or null. */
export function paidUpTo(client: Client, charges: Charge[]): string | null {
  if (!client.monthly_sen) return null;
  const receipts = charges.filter((charge) => counts(charge) && charge.receipt_no);
  const paid = new Set(receipts.flatMap((charge) => partsOf(charge.items, client)).filter((part) => part.fee).map((part) => part.month));
  let last: string | null = null;
  for (let month = client.monthly_from; paid.has(month); month = addMonths(month, 1)) last = month;
  return last;
}

/** The waiting invoices a new document takes the place of, or why its lines cannot be charged. */
export function claim(kind: Kind, items: Item[], client: Client, charges: Charge[]): Charge[] | string {
  const wanted = new Set<string>();
  for (const part of partsOf(items, client)) {
    if (wanted.has(part.key)) return `${inWords([part])} is on two lines.`;
    wanted.add(part.key);
  }
  const replaced: Charge[] = [];
  for (const charge of charges.filter(counts)) {
    const theirs = partsOf(charge.items, client);
    const both = theirs.filter((part) => wanted.has(part.key));
    if (!both.length) continue;
    if (charge.receipt_no) return `${inWords(both)} is already paid (${charge.receipt_no}).`;
    if (charge.items.some((item) => !item.month)) {
      return `${inWords(both)} is already on ${charge.invoice_no}, which has other things too. Mark it paid or cancel it first.`;
    }
    // Nothing the old invoice asks for may drop out. The one thing that can be left for later is the monthly fee of a
    // part payment, because it is then owed again by itself.
    const lost = theirs.filter((part) => !wanted.has(part.key) && !(kind === "receipt" && part.fee && part.month >= client.monthly_from));
    if (lost.length) {
      const then = kind === "receipt"
        ? `Add that too if they paid it. If not, cancel ${charge.invoice_no} first.`
        : `Add that here, or cancel ${charge.invoice_no} first.`;
      return `${charge.invoice_no} also asks for ${inWords(lost)}. ${then}`;
    }
    replaced.push(charge);
  }
  return replaced;
}

/**
 * What a new invoice or receipt for this client starts with: the fee for every month owed, and the lines of unpaid
 * invoices whose month has come. With a count: the fee for that many months not paid yet, from the first of them.
 */
export function fillIn(client: Client, charges: Charge[], thisMonth: string, count?: number): { lines: Line[]; notes: string[]; due: number } {
  const live = charges.filter(counts);
  const parts = live.flatMap((charge) => partsOf(charge.items, client, charge));
  // A waiting invoice with other things too stays as it is.
  const mixed = new Set(live.filter((charge) => waits(charge) && charge.items.some((item) => !item.month)));
  const open = parts.filter((part) => waits(part.charge!) && !mixed.has(part.charge!));
  // The invoices the new document takes over.
  const over = new Set(open.filter((part) => part.month <= thisMonth).map((part) => part.charge!));
  const taken = (month: string) => parts.some((part) => part.fee && part.month === month && (!!part.charge!.receipt_no || mixed.has(part.charge!)));

  const due = new Set([...unbilled(client, live, thisMonth), ...open.filter((part) => part.fee && over.has(part.charge!)).map((part) => part.month)]);
  let months = [...due].sort();
  if (count && client.monthly_sen) {
    let month = months[0] ?? client.monthly_from;
    for (months = []; months.length < count; month = addMonths(month, 1)) if (!taken(month)) months.push(month);
    for (const part of open) if (part.fee && months.includes(part.month)) over.add(part.charge!);
  }

  // The fee for those months (one already asked for keeps its name and price), then the rest of what is taken over.
  const fill = months.map((month) => {
    const asked = open.find((part) => part.fee && part.month === month);
    return { month, what: asked?.what ?? client.monthly_what, sen: asked?.sen ?? client.monthly_sen, fee: true };
  });
  fill.push(...open.filter((part) => !part.fee && over.has(part.charge!)));

  const runs: { month: string; qty: number; what: string; sen: number; fee: boolean }[] = [];
  for (const { month, what, sen, fee } of fill.sort((a, b) => a.month.localeCompare(b.month))) {
    const run = runs.find((r) => r.fee === fee && r.what === what && r.sen === sen && r.qty < MAX_MONTHS && addMonths(r.month, r.qty) === month);
    if (run) run.qty++;
    else runs.push({ month, qty: 1, what, sen, fee });
  }
  const lines = runs
    .sort((a, b) => Number(b.fee) - Number(a.fee))
    .map((run) => ({ description: run.what, qty: String(run.qty), price: (run.sen / 100).toFixed(2), month: run.month }));

  const notes = live.filter(waits).flatMap((charge) => {
    const theirs = partsOf(charge.items, client);
    if (theirs.length && mixed.has(charge)) {
      return [`${inWords(theirs)} is already on ${charge.invoice_no}, which has other things too, so it is left out below. Mark it paid or cancel it first to charge it here.`];
    }
    if (!over.has(charge)) return [];
    return [`${charge.invoice_no} is not paid yet (${rm(charge.total_sen)}). Its lines are filled in below, and the new one takes its place.`];
  });
  return { lines, notes, due: due.size };
}

export interface MonthRow { month: string; what: string; sen: number; charge: Charge | null }

/** The last twelve months, with any paid ahead or still owed from before: the newest first. */
export function monthByMonth(client: Client, charges: Charge[], thisMonth: string): MonthRow[] {
  const live = charges.filter(counts);
  const parts = live.flatMap((charge) => partsOf(charge.items, client, charge));
  // What is not for a month shows in the month it was paid, or else asked for.
  const others = live.flatMap((charge) => charge.items.filter((item) => !item.month).map((item) => ({
    month: (charge.paid_on ?? charge.issued_on).slice(0, 7), what: item.description, sen: item.qty * item.unitSen, charge,
  })));
  const missing = unbilled(client, charges, thisMonth);
  const waiting = parts.filter((part) => !part.charge!.receipt_no).map((part) => part.month);
  const first = [addMonths(thisMonth, -11), ...missing, ...waiting].sort()[0];
  const last = [thisMonth, ...parts.map((part) => part.month)].sort().at(-1)!;

  const rows: MonthRow[] = [];
  for (let month = last; month >= first; month = addMonths(month, -1)) {
    if (missing.includes(month)) rows.push({ month, what: client.monthly_what, sen: client.monthly_sen, charge: null });
    // The monthly fee first, then what else the month was for.
    const on = parts.filter((part) => part.month === month).sort((a, b) => Number(b.fee) - Number(a.fee));
    rows.push(...on.map((part) => ({ month, what: part.what, sen: part.sen, charge: part.charge! })), ...others.filter((other) => other.month === month));
  }
  return rows;
}
