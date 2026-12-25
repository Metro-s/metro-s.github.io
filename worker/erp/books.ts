// The sums: which bills fall in a year, and what came in, what went out and what is left.
import type { Bill, Money } from "./data.ts";

function monthsLater(start: string, months: number): string {
  const [year, month, day] = start.split("-").map(Number);
  const index = year * 12 + (month - 1) + months;
  const y = Math.floor(index / 12);
  const m = index % 12;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(Math.min(day, lastDay)).padStart(2, "0")}`;
}

/** The dates on which a bill was paid in `year`, up to and including `today`. */
export function billDates(bill: Bill, year: number, today: string): string[] {
  const first = `${year}-01-01`;
  let last = `${year}-12-31`;
  if (today < last) last = today;
  if (bill.ends_on && bill.ends_on < last) last = bill.ends_on;

  if (bill.repeats === "once") return bill.starts_on >= first && bill.starts_on <= last ? [bill.starts_on] : [];

  const step = bill.repeats === "monthly" ? 1 : 12;
  const dates: string[] = [];
  for (let n = 0; ; n += step) {
    const date = monthsLater(bill.starts_on, n);
    if (date > last) return dates;
    if (date >= first) dates.push(date);
  }
}

export function billCost(bill: Bill, year: number, today: string): number {
  return billDates(bill, year, today).length * bill.amount_sen;
}

export interface YearTotals {
  moneyIn: number;
  bills: number;
  profit: number;
  bySource: Record<string, number>;
}

export function yearTotals(money: Money[], bills: Bill[], year: number, today: string): YearTotals {
  const bySource: Record<string, number> = {};
  let moneyIn = 0;
  for (const row of money) {
    if (!row.counted || !row.received_on.startsWith(`${year}-`)) continue;
    bySource[row.source] = (bySource[row.source] ?? 0) + row.amount_sen;
    moneyIn += row.amount_sen;
  }
  const spent = bills.filter((bill) => bill.counted).reduce((sum, bill) => sum + billCost(bill, year, today), 0);
  return { moneyIn, bills: spent, profit: moneyIn - spent, bySource };
}
