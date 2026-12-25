import assert from "node:assert/strict";
import { test } from "node:test";
import { billDates, yearTotals } from "./books.ts";
import type { Bill, Money } from "./data.ts";
import { isDate, parseAmount, rm } from "./format.ts";
import { ownerTax, taxOn, taxRules } from "./tax.ts";

const RM = 100;
const owner = { sharePercent: 50, salary: 0, reliefs: 0, zakat: 0 };

test("tax matches LHDN's table at its steps (YA 2026)", () => {
  const rules = taxRules(2026);
  // LHDN's "tax on income below the band": 150, 600, 1,500, 3,700, 9,400, 84,400, 136,400, 528,400.
  for (const [income, tax] of [[50_000, 1_500], [70_000, 3_700], [100_000, 9_400], [400_000, 84_400], [600_000, 136_400], [2_000_000, 528_400]]) {
    assert.equal(taxOn(income * RM, rules), tax * RM, `RM ${income}`);
  }
});

test("up to RM35,000 the RM400 rebate comes off, and tax is never below zero", () => {
  const rules = taxRules(2026);
  assert.equal(taxOn(35_000 * RM, rules), 200 * RM); // 600 - 400
  assert.equal(taxOn(20_000 * RM, rules), 0); // 150 - 400
  assert.equal(taxOn(35_001 * RM, rules), 600_06); // no rebate past RM35,000
});

test("zakat comes off the tax itself", () => {
  assert.equal(taxOn(50_000 * RM, taxRules(2026), 500 * RM), 1_000 * RM);
});

test("2027 uses the Budget 2027 figures and says they are not confirmed", () => {
  const rules = taxRules(2027);
  assert.equal(rules.confirmed, false);
  assert.equal(taxRules(2026).confirmed, false);
  assert.equal(rules.personalRelief, 12_000 * RM);
  assert.equal(taxOn(100_000 * RM, rules), 9_100 * RM);
  assert.equal(taxOn(150_000 * RM, rules), 21_100 * RM);
});

test("a small profit shared by two owners with nothing else to earn is not taxed", () => {
  const result = ownerTax(20_000 * RM, owner, taxRules(2026));
  assert.deepEqual(result, { share: 10_000 * RM, total: 0, fromMetros: 0 });
});

test("Metro's adds tax on top of a salary at the salary's own rate", () => {
  const result = ownerTax(20_000 * RM, { ...owner, salary: 60_000 * RM }, taxRules(2026));
  assert.equal(result.fromMetros, 1_100 * RM); // RM10,000 more, at 11%
  assert.equal(result.total, 2_710 * RM);
});

test("losing the rebate counts as part of what Metro's adds", () => {
  // Salary RM40,000: chargeable 31,000, tax 480 - 400 = 80. With RM10,000 more: 41,000, tax 960.
  const result = ownerTax(20_000 * RM, { ...owner, salary: 40_000 * RM }, taxRules(2026));
  assert.equal(result.fromMetros, 880 * RM);
});

test("a loss adds no tax", () => {
  const result = ownerTax(-4_000 * RM, { ...owner, salary: 60_000 * RM }, taxRules(2026));
  assert.equal(result.share, -2_000 * RM);
  assert.equal(result.fromMetros, 0);
});

const bill = (over: Partial<Bill>): Bill => ({ id: 1, name: "x", source: "metros", amount_sen: 100, repeats: "once", starts_on: "2026-01-31", ends_on: null, counted: 1, ...over });

test("a monthly bill falls on the last day of a shorter month, and only up to today", () => {
  assert.deepEqual(billDates(bill({ repeats: "monthly" }), 2026, "2026-04-15"), ["2026-01-31", "2026-02-28", "2026-03-31"]);
});

test("a yearly bill is counted once in each year it has come round", () => {
  const domain = bill({ repeats: "yearly", starts_on: "2026-12-14" });
  assert.deepEqual(billDates(domain, 2026, "2027-06-01"), ["2026-12-14"]);
  assert.deepEqual(billDates(domain, 2027, "2027-06-01"), []);
  assert.deepEqual(billDates(domain, 2027, "2027-12-14"), ["2027-12-14"]);
});

test("a stopped bill keeps what was already paid and nothing later", () => {
  const stopped = bill({ repeats: "monthly", starts_on: "2026-10-01", ends_on: "2026-11-15" });
  assert.deepEqual(billDates(stopped, 2026, "2026-12-31"), ["2026-10-01", "2026-11-01"]);
});

test("a one-time bill dated ahead waits until its day", () => {
  assert.deepEqual(billDates(bill({ starts_on: "2026-12-30" }), 2026, "2026-12-25"), []);
});

test("a year's totals leave out other years and what is marked not to count", () => {
  const money = (over: Partial<Money>): Money => ({ id: 1, source: "anana", ref: "a", received_on: "2026-05-01", amount_sen: 1_000, note: null, counted: 1, ...over });
  const totals = yearTotals([money({}), money({ counted: 0 }), money({ received_on: "2025-12-31" }), money({ source: "other", amount_sen: 500 })], [bill({ amount_sen: 300 }), bill({ amount_sen: 900, counted: 0 })], 2026, "2026-12-25");
  assert.deepEqual(totals, { moneyIn: 1_500, bills: 300, profit: 1_200, bySource: { anana: 1_000, other: 500 } });
});

test("amounts are read the way people type them", () => {
  assert.equal(parseAmount("RM 1,234.5"), 123_450);
  assert.equal(parseAmount("45"), 4_500);
  for (const bad of ["", "abc", "-5", "1.234", "12.3.4", "1,50", "1,2345", "12,34.50", "1 50"]) assert.equal(parseAmount(bad), null, bad);
  assert.equal(rm(-123_456), "-RM 1,234.56");
  assert.equal(isDate("2026-02-29"), false);
  assert.equal(isDate("2028-02-29"), true);
});
