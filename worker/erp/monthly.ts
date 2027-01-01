// A client's monthly fees (a server, email), and which month each line of an invoice or receipt is for. A line that
// is for a month says which month it starts at, and its quantity is how many months it covers. A line is for one of
// the client's fees when it has that fee's name.
import type { Charge, Client, Fee, Item, Kind, Line } from "./charges.ts";
import { addMonths, niceMonth, rm } from "./format.ts";

/** The books start here. */
export const FIRST_MONTH = "2026-01";
export const LAST_MONTH = "2099-12";
export const MAX_MONTHS = 60;
export const MAX_FEES = 20;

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

export const tidyName = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

/** The monthly fee a line is for, if any: the one it was marked with when made, or else the one with its name. */
export function feeOf(item: Item, client: Client): Fee | undefined {
  if (!item.month) return undefined;
  return client.fees.find((fee) => fee.id === item.fee) ?? client.fees.find((fee) => tidyName(fee.what) === tidyName(item.what!));
}

/** One month of one line. `key` tells apart the different things a month can be for. */
interface Part { month: string; key: string; what: string; sen: number; fee?: Fee; charge?: Charge }

function partsOf(items: Item[], client: Client, charge?: Charge): Part[] {
  return items.flatMap((item) => {
    const what = item.what ?? item.description;
    const fee = feeOf(item, client);
    // A fee is one thing whatever it is called; anything else is told apart by its name.
    const thing = fee ? `#${fee.id}` : tidyName(what);
    return monthsOf(item).map((month) => ({ month, key: `${month} ${thing}`, what, sen: item.unitSen, fee, charge }));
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

/** Each fee's months up to now that are on no document. */
function unbilled(client: Client, charges: Charge[], thisMonth: string): { fee: Fee; month: string }[] {
  const billed = new Set(charges.filter(counts).flatMap((charge) => partsOf(charge.items, client)).map((part) => part.key));
  return client.fees.flatMap((fee) => {
    const months: { fee: Fee; month: string }[] = [];
    for (let month = fee.from; month <= thisMonth; month = addMonths(month, 1)) {
      if (!billed.has(`${month} #${fee.id}`)) months.push({ fee, month });
    }
    return months;
  });
}

/** What they have not paid: invoices waiting, and monthly fees up to now that are on none. */
export function owed(client: Client, charges: Charge[], thisMonth: string): number {
  const waiting = charges.filter(waits).reduce((sum, charge) => sum + charge.total_sen, 0);
  return waiting + unbilled(client, charges, thisMonth).reduce((sum, { fee }) => sum + fee.sen, 0);
}

/** The month up to which every fee is paid, each from its first month, or null. */
export function paidUpTo(client: Client, charges: Charge[]): string | null {
  if (!client.fees.length) return null;
  const receipts = charges.filter((charge) => counts(charge) && charge.receipt_no);
  const paid = new Set(receipts.flatMap((charge) => partsOf(charge.items, client)).map((part) => part.key));
  const firstUnpaid = client.fees.map((fee) => {
    let month = fee.from;
    while (paid.has(`${month} #${fee.id}`)) month = addMonths(month, 1);
    return month;
  }).sort()[0];
  const last = addMonths(firstUnpaid, -1);
  return last >= client.fees.map((fee) => fee.from).sort()[0] ? last : null;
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
    // Nothing the old invoice asks for may drop out. The one thing that can be left for later is a monthly fee on a
    // part payment, because it is then owed again by itself.
    const lost = theirs.filter((part) => !wanted.has(part.key) && !(kind === "receipt" && part.fee && part.month >= part.fee.from));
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
 * What a new invoice or receipt for this client starts with: each fee for every month owed, and the lines of unpaid
 * invoices whose month has come. With a count: each fee for that many months not paid yet, from the first of them.
 * `dueSen` is what is owed now, whatever the count.
 */
export function fillIn(client: Client, charges: Charge[], thisMonth: string, count?: number): { lines: Line[]; notes: string[]; dueSen: number } {
  const live = charges.filter(counts);
  const parts = live.flatMap((charge) => partsOf(charge.items, client, charge));
  // A waiting invoice with other things too stays as it is.
  const mixed = new Set(live.filter((charge) => waits(charge) && charge.items.some((item) => !item.month)));
  const open = parts.filter((part) => waits(part.charge!) && !mixed.has(part.charge!));
  // The invoices the new document takes over.
  const over = new Set(open.filter((part) => part.month <= thisMonth).map((part) => part.charge!));
  const taken = (key: string) => parts.some((part) => part.key === key && (!!part.charge!.receipt_no || mixed.has(part.charge!)));
  const takenOver = () => open.filter((part) => over.has(part.charge!));

  let fill: { month: string; what: string; sen: number; fee?: Fee }[] = [
    ...unbilled(client, live, thisMonth).map(({ fee, month }) => ({ month, what: fee.what, sen: fee.sen, fee })),
    // A fee already asked for keeps its price, and goes by the name it has now.
    ...takenOver().map((part) => ({ month: part.month, what: part.fee?.what ?? part.what, sen: part.sen, fee: part.fee })),
  ];
  const dueSen = fill.reduce((sum, line) => sum + line.sen, 0);

  if (count && client.fees.length) {
    const fees = client.fees.flatMap((fee) => {
      const months: typeof fill = [];
      let month = fill.filter((line) => line.fee === fee).map((line) => line.month).sort()[0] ?? fee.from;
      for (; months.length < count; month = addMonths(month, 1)) {
        if (taken(`${month} #${fee.id}`)) continue;
        const asked = open.find((part) => part.fee === fee && part.month === month);
        if (asked) over.add(asked.charge!);
        months.push({ month, what: fee.what, sen: asked?.sen ?? fee.sen, fee });
      }
      return months;
    });
    fill = [...fees, ...takenOver().filter((part) => !part.fee)];
  }

  const runs: ((typeof fill)[number] & { qty: number })[] = [];
  for (const line of [...fill].sort((a, b) => a.month.localeCompare(b.month))) {
    const run = runs.find((r) => r.fee === line.fee && r.what === line.what && r.sen === line.sen && r.qty < MAX_MONTHS && addMonths(r.month, r.qty) === line.month);
    if (run) run.qty++;
    else runs.push({ ...line, qty: 1 });
  }
  // The fees in the client's order, then the rest.
  const place = (fee?: Fee) => (fee ? client.fees.indexOf(fee) : client.fees.length);
  const lines = runs
    .sort((a, b) => place(a.fee) - place(b.fee))
    .map((run) => ({ description: run.what, qty: String(run.qty), price: (run.sen / 100).toFixed(2), month: run.month }));

  const notes = live.filter(waits).flatMap((charge) => {
    const theirs = partsOf(charge.items, client);
    if (theirs.length && mixed.has(charge)) {
      return [`${inWords(theirs)} is already on ${charge.invoice_no}, which has other things too, so it is left out below. Mark it paid or cancel it first to charge it here.`];
    }
    if (!over.has(charge)) return [];
    return [`${charge.invoice_no} is not paid yet (${rm(charge.total_sen)}). Its lines are filled in below, and the new one takes its place.`];
  });
  return { lines, notes, dueSen };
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
  const first = [addMonths(thisMonth, -11), ...missing.map(({ month }) => month), ...waiting].sort()[0];
  const last = [thisMonth, ...parts.map((part) => part.month)].sort().at(-1)!;

  const rows: MonthRow[] = [];
  for (let month = last; month >= first; month = addMonths(month, -1)) {
    const on = parts.filter((part) => part.month === month);
    const row = ({ what, sen, charge }: Part): MonthRow => ({ month, what, sen, charge: charge! });
    // The monthly fees first, in the client's order, then what else the month was for.
    for (const fee of client.fees) {
      rows.push(...on.filter((part) => part.fee === fee).map(row));
      if (missing.some((gap) => gap.fee === fee && gap.month === month)) rows.push({ month, what: fee.what, sen: fee.sen, charge: null });
    }
    rows.push(...on.filter((part) => !part.fee).map(row), ...others.filter((other) => other.month === month));
  }
  return rows;
}
