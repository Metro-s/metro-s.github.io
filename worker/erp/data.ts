// Every database query except signing in (auth.ts), collecting from the apps (apps.ts) and clients' documents (charges.ts).

export interface Owner { id: number; name: string; email: string; share_percent: number }
export interface Money { id: number; source: string; ref: string | null; received_on: string; amount_sen: number; note: string | null; counted: number }
export interface Bill { id: number; name: string; source: string; amount_sen: number; repeats: "once" | "monthly" | "yearly"; starts_on: string; ends_on: string | null; counted: number }
export interface TaxDetails { salary_sen: number; relief_sen: number; zakat_sen: number }

export async function owners(db: D1Database): Promise<Owner[]> {
  return (await db.prepare("SELECT id, name, email, share_percent FROM partners ORDER BY id").all<Owner>()).results;
}

/** Money received: from the apps and typed in (money_in), and every receipt that is not cancelled, whose source is 'client'. */
export async function moneyInYear(db: D1Database, year: number): Promise<Money[]> {
  const [first, last] = [`${year}-01-01`, `${year}-12-31`];
  return (await db.prepare(
    `SELECT id, source, ref, received_on, amount_sen, note, counted FROM money_in WHERE received_on BETWEEN ? AND ?
     UNION ALL
     SELECT id, 'client', receipt_no, paid_on, total_sen, client_name, 1 FROM charges WHERE paid_on BETWEEN ? AND ? AND cancelled_on IS NULL
     ORDER BY received_on DESC, id DESC`,
  ).bind(first, last, first, last).all<Money>()).results;
}

export async function allBills(db: D1Database): Promise<Bill[]> {
  return (await db.prepare("SELECT id, name, source, amount_sen, repeats, starts_on, ends_on, counted FROM bills ORDER BY starts_on DESC, id DESC").all<Bill>()).results;
}

export async function addBill(db: D1Database, bill: Omit<Bill, "id" | "ends_on" | "counted">): Promise<void> {
  await db.prepare("INSERT INTO bills (name, source, amount_sen, repeats, starts_on) VALUES (?, ?, ?, ?, ?)")
    .bind(bill.name, bill.source, bill.amount_sen, bill.repeats, bill.starts_on).run();
}

/** A stopped bill keeps what was already paid. */
export async function stopBill(db: D1Database, id: number, today: string): Promise<void> {
  await db.prepare("UPDATE bills SET ends_on = ? WHERE id = ? AND repeats != 'once' AND ends_on IS NULL").bind(today, id).run();
}

/** A bill is never deleted (a tax record): a wrong one is left out of the sums. */
export async function toggleBillCounted(db: D1Database, id: number): Promise<void> {
  await db.prepare("UPDATE bills SET counted = 1 - counted WHERE id = ?").bind(id).run();
}

export async function addOtherMoney(db: D1Database, note: string, amount: number, date: string): Promise<void> {
  await db.prepare("INSERT INTO money_in (source, received_on, amount_sen, note) VALUES ('other', ?, ?, ?)").bind(date, amount, note).run();
}

/** An app's payment is never deleted (it would only be collected again): it is left out of the sums. */
export async function toggleCounted(db: D1Database, id: number): Promise<void> {
  await db.prepare("UPDATE money_in SET counted = 1 - counted WHERE id = ?").bind(id).run();
}

export async function deleteOtherMoney(db: D1Database, id: number): Promise<void> {
  await db.prepare("DELETE FROM money_in WHERE id = ? AND source = 'other'").bind(id).run();
}

export async function taxDetails(db: D1Database, ownerId: number, year: number): Promise<TaxDetails | null> {
  return db.prepare("SELECT salary_sen, relief_sen, zakat_sen FROM tax_details WHERE partner_id = ? AND year = ?").bind(ownerId, year).first<TaxDetails>();
}

export async function saveTaxDetails(db: D1Database, ownerId: number, year: number, details: TaxDetails): Promise<void> {
  await db.prepare(
    `INSERT INTO tax_details (partner_id, year, salary_sen, relief_sen, zakat_sen) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (partner_id, year) DO UPDATE SET salary_sen = excluded.salary_sen, relief_sen = excluded.relief_sen, zakat_sen = excluded.zakat_sen`,
  ).bind(ownerId, year, details.salary_sen, details.relief_sen, details.zakat_sen).run();
}
