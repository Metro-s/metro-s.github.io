// A client's monthly fee: which months are paid, asked for, or still to be charged. A line of an invoice or receipt
// that is for the fee says which month it starts at, and its quantity is how many months it covers.
import type { Charge, Client, Item, Kind, Line } from "./charges.ts";
import { addMonths, niceMonth, rm } from "./format.ts";

/** The books start here. */
export const FIRST_MONTH = "2026-01";
export const LAST_MONTH = "2099-12";
export const MAX_MONTHS = 60;

/** The months a line covers, the first one first. */
export const monthsOf = (item: Item): string[] =>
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

const counts = (charge: Charge) => !charge.cancelled_on;
const waits = (charge: Charge) => !charge.cancelled_on && !charge.receipt_no;

/** Which document each month is on. */
function coveredMonths(charges: Charge[]): Map<string, { charge: Charge; item: Item }> {
  const covered = new Map<string, { charge: Charge; item: Item }>();
  for (const charge of charges.filter(counts)) {
    for (const item of charge.items) for (const month of monthsOf(item)) covered.set(month, { charge, item });
  }
  return covered;
}

/** Months up to now that have a fee and are on no document. */
function unbilled(client: Client, charges: Charge[], thisMonth: string): string[] {
  const months: string[] = [];
  if (!client.monthly_sen || !client.monthly_from) return months;
  const covered = coveredMonths(charges);
  for (let month = client.monthly_from; month <= thisMonth; month = addMonths(month, 1)) {
    if (!covered.has(month)) months.push(month);
  }
  return months;
}

/** What they have not paid: invoices waiting, and monthly fees up to now that are on none. */
export function owed(client: Client, charges: Charge[], thisMonth: string): number {
  const waiting = charges.filter(waits).reduce((sum, charge) => sum + charge.total_sen, 0);
  return waiting + client.monthly_sen * unbilled(client, charges, thisMonth).length;
}

/** The last of the months paid one after another from the first, or null. */
export function paidUpTo(client: Client, charges: Charge[]): string | null {
  if (!client.monthly_sen) return null;
  const covered = coveredMonths(charges);
  let last: string | null = null;
  for (let month = client.monthly_from; covered.get(month)?.charge.receipt_no; month = addMonths(month, 1)) last = month;
  return last;
}

/** The waiting invoices a new document takes the place of, or why its months cannot be charged. */
export function claim(kind: Kind, items: Item[], charges: Charge[]): Charge[] | string {
  const wanted = new Set<string>();
  for (const month of items.flatMap(monthsOf)) {
    if (wanted.has(month)) return `${niceMonth(month)} is on two lines.`;
    wanted.add(month);
  }
  const replaced: Charge[] = [];
  for (const charge of charges.filter(counts)) {
    const months = charge.items.flatMap(monthsOf);
    const both = months.filter((month) => wanted.has(month));
    if (!both.length) continue;
    if (charge.receipt_no) return `${listOf(both)} is already paid (${charge.receipt_no}).`;
    if (charge.items.some((item) => !item.month)) {
      return `${listOf(both)} is already on ${charge.invoice_no}, which has other things too. Mark it paid or cancel it first.`;
    }
    // Paying part of an invoice is fine: the rest is owed again. A new invoice must not drop what the old one asks for.
    const left = months.filter((month) => !wanted.has(month));
    if (kind === "invoice" && left.length) {
      return `${charge.invoice_no} also asks for ${listOf(left)}. Add that here, or cancel ${charge.invoice_no} first.`;
    }
    replaced.push(charge);
  }
  return replaced;
}

/**
 * What a new invoice or receipt for this client starts with. With no count: every month owed. With one: that many
 * months not paid yet, from the first of them.
 */
export function fillIn(client: Client, charges: Charge[], thisMonth: string, count?: number): { lines: Line[]; notes: string[]; due: number } {
  if (!client.monthly_sen) return { lines: [], notes: [], due: 0 };
  const covered = coveredMonths(charges);
  // A waiting invoice with other things too stays as it is, and its months are left out of the new one.
  const mixed = charges.filter((charge) => waits(charge) && charge.items.some((item) => item.month) && charge.items.some((item) => !item.month));
  const taken = (month: string) => {
    const on = covered.get(month)?.charge;
    return !!on && (!!on.receipt_no || mixed.includes(on));
  };

  // Owed: months on no document, and those of an invoice for months only, once the first of them has come.
  const due = new Set(unbilled(client, charges, thisMonth));
  for (const charge of charges.filter((charge) => waits(charge) && !mixed.includes(charge))) {
    const theirs = charge.items.flatMap(monthsOf);
    if (theirs.some((month) => month <= thisMonth)) theirs.forEach((month) => due.add(month));
  }
  let months = [...due].sort();
  if (count) {
    let month = months[0] ?? client.monthly_from;
    for (months = []; months.length < count; month = addMonths(month, 1)) if (!taken(month)) months.push(month);
  }

  const runs: { month: string; qty: number; sen: number; what: string }[] = [];
  for (const month of months) {
    // A month already asked for keeps the price it was asked at.
    const on = covered.get(month);
    const sen = on?.item.unitSen ?? client.monthly_sen;
    const what = on?.item.what ?? client.monthly_what;
    const run = runs.at(-1);
    if (run && addMonths(run.month, run.qty) === month && run.sen === sen && run.what === what && run.qty < MAX_MONTHS) run.qty++;
    else runs.push({ month, qty: 1, sen, what });
  }
  const lines = runs.map((run) => ({ description: run.what, qty: String(run.qty), price: (run.sen / 100).toFixed(2), month: run.month }));

  const notes = charges.filter(waits).flatMap((charge) => {
    const theirs = charge.items.flatMap(monthsOf);
    if (mixed.includes(charge)) {
      return [`${listOf(theirs)} is already on ${charge.invoice_no}, which has other things too, so it is left out below. Mark it paid or cancel it first to charge it here.`];
    }
    if (!theirs.some((month) => months.includes(month))) return [];
    return [`${charge.invoice_no} is not paid yet (${rm(charge.total_sen)}). Its months are filled in below, and the new one takes its place.`];
  });
  return { lines, notes, due: due.size };
}

export interface MonthRow { month: string; what: string; sen: number; charge: Charge | null }

/** The last twelve months, with any paid ahead or still owed from before: the newest first. */
export function monthByMonth(client: Client, charges: Charge[], thisMonth: string): MonthRow[] {
  const covered = coveredMonths(charges);
  // What is not a monthly fee shows in the month it was paid, or else asked for.
  const others = charges.filter(counts).flatMap((charge) => charge.items.filter((item) => !item.month).map((item) => ({
    month: (charge.paid_on ?? charge.issued_on).slice(0, 7), what: item.description, sen: item.qty * item.unitSen, charge,
  })));
  const waiting = [...covered].filter(([, on]) => !on.charge.receipt_no).map(([month]) => month);
  const first = [addMonths(thisMonth, -11), ...unbilled(client, charges, thisMonth), ...waiting].sort()[0];
  const last = [thisMonth, ...covered.keys()].sort().at(-1)!;

  const rows: MonthRow[] = [];
  for (let month = last; month >= first; month = addMonths(month, -1)) {
    const on = covered.get(month);
    if (on) rows.push({ month, what: on.item.what ?? on.item.description, sen: on.item.unitSen, charge: on.charge });
    else if (client.monthly_sen && month >= client.monthly_from && month <= thisMonth) {
      rows.push({ month, what: client.monthly_what, sen: client.monthly_sen, charge: null });
    }
    rows.push(...others.filter((other) => other.month === month));
  }
  return rows;
}
