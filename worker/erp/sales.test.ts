import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import type { Env } from "../env.ts";
import { readItems } from "./charges.ts";
import { canPrint } from "./pdf.ts";
import { handleErp } from "./router.ts";
import { testD1 } from "./test-d1.ts";

const PROOF = "a".repeat(64);

interface Mail { to: string; replyTo: string; subject: string; text: string; from: { email: string }; attachments: { filename: string; content: Uint8Array }[] }

interface FeeRow { id?: string; what: string; amount: string; from: string }

/** Ali, signed in, on 31 Dec 2026 at noon in Malaysia. */
async function office() {
  const mail: Mail[] = [];
  const env = {
    DB: testD1(), SETUP_KEY: "setup-key", OWNER_EMAILS: "ali@example.com",
    EMAIL: { send: async (email: Mail) => { mail.push(email); return { messageId: "1" }; } },
  } as unknown as Env;
  let now = new Date("2026-12-31T04:00:00Z");
  const later = (seconds: number) => { now = new Date(now.getTime() + seconds * 1000); };
  let cookie = "";
  async function call(method: "GET" | "POST", path: string, form: Record<string, string> | [string, string][] = {}, origin = "https://metros.my") {
    const headers: Record<string, string> = { Cookie: cookie };
    if (method === "POST") Object.assign(headers, { Origin: origin, "Content-Type": "application/x-www-form-urlencoded" });
    const body = method === "POST" ? new URLSearchParams(form).toString() : undefined;
    const reply = await handleErp(new Request(`https://metros.my${path}`, { method, headers, body }), env, now);
    const bytes = new Uint8Array(await reply.arrayBuffer());
    return { status: reply.status, location: reply.headers.get("Location"), headers: reply.headers, bytes, body: new TextDecoder().decode(bytes) };
  }
  const signUp = await handleErp(new Request("https://metros.my/erp/setup", {
    method: "POST", headers: { Origin: "https://metros.my", "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ key: "setup-key", name: "Ali", email: "ali@example.com", proof: PROOF }).toString(),
  }), env, now);
  cookie = signUp.headers.get("Set-Cookie")!.split(";")[0];

  /** A client's form, with a row for each monthly fee. */
  const clientForm = (fields: Record<string, string>, fees: FeeRow[]) => [
    ...Object.entries({ name: "Contoh Sdn Bhd", email: "accounts@contoh.example", phone: "", address: "1 Jalan Contoh\nShah Alam", note: "", ...fields }),
    ...fees.flatMap(({ id = "", what, amount, from }): [string, string][] => [["fee_id", id], ["fee_what", what], ["fee_amount", amount], ["fee_from", from]]),
  ];
  const addClient = (fields: Record<string, string> = {}, fees: FeeRow[] = []) => call("POST", "/erp/clients", clientForm(fields, fees));
  const saveClient = (fees: FeeRow[]) => call("POST", "/erp/clients/1", clientForm({}, fees));
  /** Makes a document for client 1. lines: [description, quantity, price]. */
  const make = (kind: "invoice" | "receipt", lines: [string, string, string, string?][] = [["Server hosting", "12", "50"]], extra: Record<string, string> = {}) =>
    call("POST", "/erp/receipts", [
      ...Object.entries({ client: "1", kind, note: "", paid_on: "2026-12-31", method: "Bank transfer", ...extra }),
      ...lines.flatMap(([desc, qty, price, month = ""]): [string, string][] => [["desc", desc], ["qty", qty], ["price", price], ["month", month]]),
    ]);
  const moneyIn = async () => (await call("GET", "/erp")).body.match(/Money in<\/span><b>([^<]+)</)![1];
  return { env, call, mail, later, addClient, saveClient, make, moneyIn };
}

/** The PDF's table of contents must point at its objects, and each stream must be as long as it says. */
function readPdf(bytes: Uint8Array): string {
  const file = Buffer.from(bytes).toString("latin1");
  assert.ok(file.startsWith("%PDF-1.4\n"));
  const start = Number(file.match(/startxref\n(\d+)\n%%EOF\n$/)![1]);
  assert.ok(file.startsWith("xref\n", start));
  const offsets = [...file.slice(start).matchAll(/^(\d{10}) 00000 n $/gm)].map((entry) => Number(entry[1]));
  assert.ok(offsets.length >= 8);
  offsets.forEach((offset, i) => assert.ok(file.startsWith(`${i + 1} 0 obj\n`, offset), `object ${i + 1}`));
  for (const stream of file.matchAll(/\/Length (\d+) >>\nstream\n/g)) {
    assert.ok(file.startsWith("\nendstream", stream.index + stream[0].length + Number(stream[1])), "stream length");
  }
  return file;
}

test("the lines are totalled in sen, and a line that cannot be read is refused", () => {
  const line = (description: string, qty: string, price: string) => ({ description, qty, price });
  const read = readItems([line("Server", "12", "50"), line("Domain", "", "RM 65.90"), line("", "", ""), line("Free setup", "1", "0")]);
  assert.ok(typeof read !== "string");
  assert.deepEqual([read.items.length, read.total], [3, 66590]);
  // 0.1 + 0.2 is exact in sen.
  const small = readItems([line("a", "1", "0.10"), line("b", "1", "0.20")]);
  assert.ok(typeof small !== "string" && small.total === 30);
  for (const bad of [[line("x", "1.5", "10")], [line("x", "0", "10")], [line("x", "1", "1,50")], [line("x", "1", "-4")], [line("", "1", "10")], [line("x", "1", "0")], [], Array(31).fill(line("x", "1", "1"))]) {
    assert.equal(typeof readItems(bad), "string", JSON.stringify(bad[0]));
  }
});

test("clients, documents and company details need a signed-in owner", async () => {
  const { env } = await office();
  for (const path of ["/erp/clients", "/erp/clients/1", "/erp/receipts", "/erp/receipts/new", "/erp/receipts/1/pdf", "/erp/company"]) {
    const reply = await handleErp(new Request(`https://metros.my${path}`), env);
    assert.deepEqual([reply.status, reply.headers.get("Location")], [303, "/erp/login"], path);
  }
});

test("a form sent from another website makes nothing", async () => {
  const { call, addClient } = await office();
  await addClient();
  assert.equal((await call("POST", "/erp/receipts", { client: "1", kind: "receipt" }, "https://evil.example")).status, 403);
  assert.equal((await call("POST", "/erp/receipts/1/email", {}, "https://evil.example")).status, 403);
});

test("a client is checked before being saved", async () => {
  const { call, addClient } = await office();
  for (const fields of [{ name: "" }, { email: "not an email" }, { email: "a@b.my, c@d.my" }, { name: "Kedai 🙂" }]) {
    assert.equal((await addClient(fields)).status, 400, JSON.stringify(fields));
  }
  assert.match((await call("GET", "/erp/clients")).body, /No clients yet/);
  assert.equal((await addClient({ email: "" })).location, "/erp/clients/1?added=1");
  assert.match((await call("GET", "/erp/clients")).body, /Contoh Sdn Bhd/);
});

test("an invoice counts as money only once it is paid, and then it is a receipt", async () => {
  const { call, addClient, make, moneyIn } = await office();
  await addClient();
  const made = await make("invoice", [["Server hosting", "12", "50"], ["Domain", "1", "65.90"]]);
  assert.equal(made.location, "/erp/receipts/1?made=1");
  const invoice = (await call("GET", "/erp/receipts/1")).body;
  for (const part of ["Invoice INV-2026-0001", "RM 665.90", "Amount due", "Waiting for payment"]) assert.ok(invoice.includes(part), part);
  assert.equal(await moneyIn(), "RM 0.00");
  assert.match((await call("GET", "/erp")).body, /Waiting for payment<\/span><b>RM 665\.90<\/b><small>1 invoice</);

  assert.equal((await call("POST", "/erp/receipts/1/paid", { paid_on: "2027-01-01", method: "Cash" })).status, 400);
  assert.equal((await call("POST", "/erp/receipts/1/paid", { paid_on: "2026-12-31", method: "Magic" })).status, 400);
  assert.equal((await call("POST", "/erp/receipts/1/paid", { paid_on: "2026-12-31", method: "Cash" })).location, "/erp/receipts/1?paid=1");

  const receipt = (await call("GET", "/erp/receipts/1")).body;
  for (const part of ["Receipt RCP-2026-0001", "Total paid", "For invoice INV-2026-0001."]) assert.ok(receipt.includes(part), part);
  assert.equal(await moneyIn(), "RM 665.90");
  assert.match((await call("GET", "/erp/money")).body, /RCP-2026-0001[\s\S]*RM 665\.90[\s\S]*href="\/erp\/receipts\/1"/);
  // Paid once only.
  assert.equal((await call("POST", "/erp/receipts/1/paid", { paid_on: "2026-12-31", method: "Cash" })).status, 400);
});

test("a receipt made at once is money in, until it is cancelled", async () => {
  const { call, addClient, make, moneyIn } = await office();
  await addClient();
  await make("receipt");
  assert.equal(await moneyIn(), "RM 600.00");
  assert.match((await call("GET", "/erp/clients")).body, /RM 600\.00/);
  await call("POST", "/erp/receipts/1/cancel");
  assert.equal(await moneyIn(), "RM 0.00");
  // Still on record, under the same number.
  assert.match((await call("GET", "/erp/receipts")).body, /RCP-2026-0001[\s\S]*Cancelled/);
  assert.equal((await call("POST", "/erp/receipts/1/paid", { paid_on: "2026-12-31", method: "Cash" })).status, 400);
});

test("numbers go up one at a time, and start again each year", async () => {
  const { call, addClient, make, later } = await office();
  await addClient();
  const number = async () => (await call("GET", "/erp/receipts")).body.match(/(?:RCP|INV)-\d{4}-\d{4}/)![0];
  await make("receipt", [["One", "1", "10"]]);
  await make("receipt", [["Two", "1", "10"]]);
  assert.equal(await number(), "RCP-2026-0002");
  await make("invoice", [["Three", "1", "10"]]);
  assert.equal(await number(), "INV-2026-0001");
  later(2 * 86_400);
  await make("receipt", [["Four", "1", "10"]], { paid_on: "2027-01-02" });
  assert.equal(await number(), "RCP-2027-0001");
});

test("pressing twice makes one document, but a second payment for another date is its own", async () => {
  const { call, addClient, make, later, moneyIn } = await office();
  await addClient();
  assert.equal((await make("receipt")).location, (await make("receipt")).location);
  assert.equal(await moneyIn(), "RM 600.00");
  assert.equal((await make("receipt", undefined, { paid_on: "2026-11-30" })).location, "/erp/receipts/2?made=1");
  later(11);
  assert.equal((await make("receipt")).location, "/erp/receipts/3?made=1");
  assert.equal((await call("GET", "/erp/receipts")).body.match(/>RCP-2026-000\d</g)!.length, 3);
});

test("what cannot be made says why and keeps what was typed", async () => {
  const { call, addClient, make } = await office();
  await addClient();
  for (const [lines, extra] of [
    [[["Server hosting", "12", "fifty"]], {}],
    [[["Server hosting", "12", "50"]], { paid_on: "2027-01-01" }],
    [[["Server hosting", "12", "50"]], { client: "9" }],
    [[["Server 🙂", "1", "50"]], {}],
  ] as [[string, string, string][], Record<string, string>][]) {
    const reply = await make("receipt", lines, extra);
    assert.equal(reply.status, 400);
    assert.match(reply.body, /value="Server/);
  }
  assert.match((await call("GET", "/erp/receipts")).body, /No invoices or receipts yet/);
});

test("an issued document keeps the client as they were", async () => {
  const { call, addClient, make } = await office();
  await addClient();
  await make("receipt");
  await call("POST", "/erp/clients/1", { name: "New Name Bhd", email: "new@contoh.example", phone: "", address: "", note: "" });
  const page = (await call("GET", "/erp/receipts/1")).body;
  assert.match(page, /<b>Contoh Sdn Bhd<\/b>/);
  // Email goes to where they are now.
  assert.match(page, /To new@contoh\.example/);
});

test("only a client with nothing on record can be removed", async () => {
  const { call, addClient, make } = await office();
  await addClient();
  await addClient({ name: "Spare" });
  await make("receipt");
  await call("POST", "/erp/receipts/1/cancel");
  assert.equal((await call("POST", "/erp/clients/1/delete")).status, 400);
  assert.equal((await call("POST", "/erp/clients/2/delete")).location, "/erp/clients?removed=1");
  assert.doesNotMatch((await call("GET", "/erp/clients")).body, /Spare/);
});

test("what someone types is shown as text, never run", async () => {
  const { call, addClient, make } = await office();
  await addClient({ name: '<script>alert("c")</script>' });
  await make("receipt", [['<img src=x onerror=alert(1)>', "1", "5"]], { note: "</textarea><script>1</script>" });
  for (const path of ["/erp/clients", "/erp/clients/1", "/erp/receipts", "/erp/receipts/1", "/erp/receipts/new"]) {
    assert.doesNotMatch((await call("GET", path)).body, /<script>alert|<img src=x|<\/textarea><script>/, path);
  }
});

test("the PDF is well formed and says what was charged", async () => {
  const { call, addClient, make } = await office();
  await addClient({ name: "Café (Contoh) – Sdn Bhd" });
  await call("POST", "/erp/company", { name: "METROS WORLD", reg_no: "123", address: "", email: "hello@metros.my", phone: "", bank_name: "Sample Bank", bank_holder: "METROS WORLD", bank_account: "1234567890" });
  await make("invoice", [["Server hosting", "12", "50"]]);
  const reply = await call("GET", "/erp/receipts/1/pdf");
  assert.equal(reply.headers.get("Content-Type"), "application/pdf");
  assert.equal(reply.headers.get("Content-Disposition"), 'attachment; filename="INV-2026-0001.pdf"');
  const invoice = readPdf(reply.bytes);
  for (const part of ["(INVOICE)", "(INV-2026-0001)", "(Server hosting)", "(RM 600.00)", "(1234567890)", "(Caf\\351 \\(Contoh\\) \\226 Sdn Bhd)"]) assert.ok(invoice.includes(part), part);
  assert.ok(!invoice.includes("CANCELLED"));

  await call("POST", "/erp/receipts/1/paid", { paid_on: "2026-12-31", method: "Cash" });
  await call("POST", "/erp/receipts/1/cancel");
  const receipt = readPdf((await call("GET", "/erp/receipts/1/pdf")).bytes);
  for (const part of ["(RECEIPT)", "(RCP-2026-0001)", "(Paid by Cash on 31 Dec 2026.)", "(CANCELLED)"]) assert.ok(receipt.includes(part), part);
});

test("many long lines run on to more pages", async () => {
  const { call, addClient, make } = await office();
  await addClient();
  const long = "Server hosting with backups, updates and support for the whole year ".repeat(2).trim();
  await make("receipt", Array.from({ length: 30 }, (_, i): [string, string, string] => [`${i + 1} ${long}`, "1", "1"]));
  const file = readPdf((await call("GET", "/erp/receipts/1/pdf")).bytes);
  const pages = Number(file.match(/\/Type \/Pages \/Kids \[[^\]]*\] \/Count (\d+)/)![1]);
  assert.ok(pages > 1);
  assert.ok(file.includes(`Page ${pages} of ${pages}`));
  assert.ok(file.includes("(30 Server") && file.includes("(RM 30.00)"));
});

test("text pasted with invisible characters or split accents is tidied, not refused", async () => {
  const { call, addClient, make } = await office();
  assert.equal((await addClient({ name: "Cafe\u0301\u200b Contoh", address: "1\tJalan\r\nShah Alam" })).status, 303);
  assert.equal((await make("receipt", [["Server\u00a0hosting\ufeff", "1", "5"]])).status, 303);
  assert.match((await call("GET", "/erp/receipts/1")).body, /<b>Café Contoh<\/b>[\s\S]*1 Jalan\nShah Alam[\s\S]*Server hosting</);
});

test("the PDF's fonts are asked only for what they have", () => {
  for (const ok of ["Ali bin Abu", "Café – “quoted” €5", "line\nbreak"]) assert.ok(canPrint(ok), ok);
  for (const bad of ["🙂", "中文", "a\u0000b", "a\tb"]) assert.ok(!canPrint(bad), JSON.stringify(bad));
});

test("one press emails the client the PDF", async () => {
  const { call, addClient, make, mail, later } = await office();
  await addClient();
  await make("invoice");
  assert.equal((await call("POST", "/erp/receipts/1/email")).location, "/erp/receipts/1?sent=1");
  const [email] = mail;
  assert.deepEqual([email.to, email.from.email, email.replyTo, email.attachments[0].filename],
    ["accounts@contoh.example", "noreply@metros.my", "metrosworkwithyou@gmail.com", "INV-2026-0001.pdf"]);
  assert.match(email.subject, /Invoice INV-2026-0001 from METROS WORLD \(RM 600\.00\)/);
  readPdf(email.attachments[0].content);
  // Not twice by accident, but again when meant.
  assert.equal((await call("POST", "/erp/receipts/1/email")).status, 400);
  later(61);
  assert.equal((await call("POST", "/erp/receipts/1/email")).status, 303);
  assert.equal(mail.length, 2);
  // Once paid, the receipt goes at once.
  await call("POST", "/erp/receipts/1/paid", { paid_on: "2026-12-31", method: "Cash" });
  assert.equal((await call("POST", "/erp/receipts/1/email")).status, 303);
  assert.equal(mail[2].attachments[0].filename, "RCP-2026-0001.pdf");
  assert.match(mail[2].text, /Thank you for your payment of RM 600\.00/);
});

test("an email that does not go says why, and can be tried again at once", async () => {
  const { env, call, addClient, make, mail } = await office();
  await addClient();
  await make("receipt");
  const working = env.EMAIL;
  env.EMAIL = { send: async () => { throw Object.assign(new Error("no"), { code: "E_RECIPIENT_PLAN_RESTRICTED" }); } } as unknown as SendEmail;
  const reply = await call("POST", "/erp/receipts/1/email");
  assert.equal(reply.status, 400);
  assert.match(reply.body, /Not sent\.[^<]*Paid plan/);
  assert.doesNotMatch(reply.body, /emailed to/);
  env.EMAIL = working;
  assert.equal((await call("POST", "/erp/receipts/1/email")).status, 303);
  assert.equal(mail.length, 1);
});

test("nothing is emailed without an address, or once cancelled", async () => {
  const { call, addClient, make, mail } = await office();
  await addClient({ email: "" });
  await make("receipt");
  assert.match((await call("POST", "/erp/receipts/1/email")).body, /email address first/);
  await call("POST", "/erp/clients/1", { name: "Contoh", email: "a@contoh.example", phone: "", address: "", note: "" });
  await call("POST", "/erp/receipts/1/cancel");
  assert.equal((await call("POST", "/erp/receipts/1/email")).status, 400);
  assert.equal(mail.length, 0);
});

// ---- monthly fees (today is 31 December 2026)

const MONTHLY: FeeRow = { what: "Server fee", amount: "50", from: "2026-11" };

/** The lines already filled in on a new invoice or receipt: [first month, months, price]. */
const filled = (body: string) =>
  body.replace(/<template[\s\S]*?<\/template>/g, "").split("data-line>").slice(1).map((line) => [
    line.match(/<option value="(\d{4}-\d{2})" selected>/)?.[1] ?? "",
    line.match(/name="qty" value="([^"]*)"/)![1],
    line.match(/name="price" value="([^"]*)"/)![1],
  ]);

/** A client's page: the month by month card, as one line of text. */
const recordOf = (body: string) => body.match(/<section class="card" id="record">[\s\S]*?<\/section>/)![0].replace(/\s+/g, " ");
/** One month's row in it. */
const row = (record: string, month: string) => record.split("<tr>").find((part) => part.includes(`>${month}<`)) ?? "";

test("a monthly fee shows what is owed and fills in the unpaid months", async () => {
  const { call, addClient } = await office();
  await addClient({}, [MONTHLY]);
  assert.match((await call("GET", "/erp/clients")).body, /<td class="num">RM 100\.00<\/td>/);
  const record = recordOf((await call("GET", "/erp/clients/1")).body);
  assert.match(record, /Owes now<\/span><b>RM 100\.00/);
  assert.match(row(record, "Nov 2026"), /Not paid/);
  assert.match(row(record, "Dec 2026"), />Due</);
  assert.deepEqual(filled((await call("GET", "/erp/receipts/new?client=1")).body), [["2026-11", "2", "50.00"]]);
});

test("a receipt for months records each of them as paid", async () => {
  const { call, addClient, make, moneyIn } = await office();
  await addClient({}, [MONTHLY]);
  await make("receipt", [["Server fee", "2", "50", "2026-11"]]);
  const record = recordOf((await call("GET", "/erp/clients/1")).body);
  for (const month of ["Nov 2026", "Dec 2026"]) assert.match(row(record, month), /Paid<\/span>.*RCP-2026-0001/);
  assert.ok(!record.includes("Owes now"));
  assert.equal(await moneyIn(), "RM 100.00");
  assert.match(readPdf((await call("GET", "/erp/receipts/1/pdf")).bytes), /Server fee, Nov 2026 to Dec 2026/);
});

test("an unpaid month moves into the next invoice, so it is asked for once", async () => {
  const { call, mail, later, addClient, make } = await office();
  await addClient({}, [MONTHLY]);
  await make("invoice", [["Server fee", "1", "50", "2026-11"]]);
  later(60);
  const fresh = (await call("GET", "/erp/receipts/new?client=1")).body;
  assert.match(fresh, /INV-2026-0001 is not paid yet/);
  assert.deepEqual(filled(fresh), [["2026-11", "2", "50.00"]]);

  assert.equal((await make("invoice", [["Server fee", "2", "50", "2026-11"]])).location, "/erp/receipts/2?made=1");
  assert.match((await call("GET", "/erp/receipts/1")).body, /Replaced by <a href="\/erp\/receipts\/2">INV-2026-0002/);
  assert.match((await call("GET", "/erp/receipts/2")).body, /Replaces invoice INV-2026-0001/);
  assert.match(recordOf((await call("GET", "/erp/clients/1")).body), /Owes now<\/span><b>RM 100\.00/);
  assert.match(readPdf((await call("GET", "/erp/receipts/2/pdf")).bytes), /Replaces invoice INV-2026-0001/);
  await call("POST", "/erp/receipts/2/email");
  assert.match(mail[0].text, /It replaces invoice INV-2026-0001/);
});

test("a year can be paid ahead, and the next charge starts after it", async () => {
  const { call, addClient, make, moneyIn } = await office();
  await addClient({}, [{ ...MONTHLY, from: "2026-12" }]);
  assert.deepEqual(filled((await call("GET", "/erp/receipts/new?client=1&months=12")).body), [["2026-12", "12", "50.00"]]);
  await make("receipt", [["Server fee", "12", "50", "2026-12"]]);
  const record = recordOf((await call("GET", "/erp/clients/1")).body);
  assert.match(row(record, "Nov 2027"), /RCP-2026-0001/);
  assert.match(record, /Paid up to Nov 2027/);
  assert.deepEqual(filled((await call("GET", "/erp/receipts/new?client=1")).body), [["", "", ""]]);
  assert.deepEqual(filled((await call("GET", "/erp/receipts/new?client=1&months=6")).body), [["2027-12", "6", "50.00"]]);
  assert.equal(await moneyIn(), "RM 600.00");
});

test("a paid month is not charged again, and a month on two lines is refused", async () => {
  const { later, addClient, make } = await office();
  await addClient({}, [MONTHLY]);
  await make("receipt", [["Server fee", "1", "50", "2026-11"]]);
  later(60);
  const again = await make("invoice", [["Server fee", "2", "50", "2026-11"]]);
  assert.equal(again.status, 400);
  assert.match(again.body, /Nov 2026 is already paid \(RCP-2026-0001\)/);
  assert.match((await make("invoice", [["Server fee", "2", "50", "2026-12"], ["Server fee", "1", "50", "2027-01"]])).body, /Jan 2027 is on two lines/);
  assert.match((await make("invoice", [["Server fee", "1", "50", "2025-12"]])).body, /Choose the month/);
});

test("pressing twice for the same months makes one document", async () => {
  const { addClient, make } = await office();
  await addClient({}, [MONTHLY]);
  const lines: [string, string, string, string][] = [["Server fee", "2", "50", "2026-11"]];
  const first = await make("receipt", lines);
  assert.equal((await make("receipt", lines)).location, first.location);
});

test("an invoice with other things keeps its months, and another invoice cannot take only some", async () => {
  const { call, later, addClient, make } = await office();
  await addClient({}, [MONTHLY]);
  await make("invoice", [["Server fee", "1", "50", "2026-11"], ["Website setup", "1", "500"]]);
  later(60);
  const fresh = (await call("GET", "/erp/receipts/new?client=1")).body;
  assert.match(fresh, /Nov 2026 is already on INV-2026-0001/);
  assert.deepEqual(filled(fresh), [["2026-12", "1", "50.00"]]);
  assert.match((await make("receipt", [["Server fee", "1", "50", "2026-11"]])).body, /has other things too/);

  await make("invoice", [["Server fee", "2", "50", "2027-01"]]);
  later(60);
  assert.match((await make("invoice", [["Server fee", "1", "50", "2027-01"]])).body, /INV-2026-0002 also asks for Server fee, Feb 2027/);
});

test("paying only some months of an invoice leaves the rest owed", async () => {
  const { call, later, addClient, make } = await office();
  await addClient({}, [MONTHLY]);
  await make("invoice", [["Server fee", "2", "50", "2026-11"]]);
  later(60);
  assert.equal((await make("receipt", [["Server fee", "1", "50", "2026-11"]])).location, "/erp/receipts/2?made=1");
  const record = recordOf((await call("GET", "/erp/clients/1")).body);
  assert.match(record, /Owes now<\/span><b>RM 50\.00/);
  assert.match(row(record, "Dec 2026"), />Due</);
});

test("paying an invoice pays its months, and cancelling the receipt makes them unpaid again", async () => {
  const { call, addClient, make } = await office();
  await addClient({}, [MONTHLY]);
  await make("invoice", [["Server fee", "2", "50", "2026-11"]]);
  const record = async () => recordOf((await call("GET", "/erp/clients/1")).body);
  assert.match(row(await record(), "Nov 2026"), /Waiting/);
  await call("POST", "/erp/receipts/1/paid", { paid_on: "2026-12-31", method: "Cash" });
  assert.match(row(await record(), "Nov 2026"), /Paid<\/span>.*31 Dec 2026/);
  await call("POST", "/erp/receipts/1/cancel");
  assert.match(row(await record(), "Nov 2026"), /Not paid/);
  assert.match(await record(), /Owes now<\/span><b>RM 100\.00/);
});

test("a monthly fee that cannot be read is refused, and other payments show in their month", async () => {
  const { call, addClient, make } = await office();
  const bad = await addClient({}, [{ ...MONTHLY, amount: "fifty" }]);
  assert.equal(bad.status, 400);
  assert.match(bad.body, /Write each monthly amount/);
  assert.match(bad.body, /name="fee_amount" value="fifty"/);
  await addClient({}, [MONTHLY]);
  await make("receipt", [["Website setup", "1", "500"]]);
  const record = recordOf((await call("GET", "/erp/clients/1")).body);
  assert.match(record, /Website setup<\/td> <td class="num amount">RM 500\.00/);
  assert.match(record, /Owes now<\/span><b>RM 100\.00/);
});

// ---- several things for one month

const THREE: [string, string, string, string][] = [["Server", "", "53", "2026-12"], ["Email", "", "75", "2026-12"], ["Domain", "", "139", "2026-12"]];

test("several things can be for the same month, each only once", async () => {
  const { call, later, addClient, make } = await office();
  await addClient();
  assert.equal((await make("receipt", THREE)).location, "/erp/receipts/1?made=1");
  assert.match((await call("GET", "/erp/receipts/1")).body, /RM 267\.00/);
  const record = recordOf((await call("GET", "/erp/clients/1")).body);
  for (const what of ["Server", "Email", "Domain"]) assert.match(record, new RegExp(`Dec 2026</td> <td>${what}</td>`));
  later(60);
  assert.match((await make("receipt", [["email", "", "75", "2026-12"]])).body, /Email, Dec 2026 is already paid \(RCP-2026-0001\)/);
  const twice: [string, string, string, string] = ["Backup", "", "10", "2027-01"];
  assert.match((await make("invoice", [twice, twice])).body, /Backup, Jan 2027 is on two lines/);
  assert.equal((await make("receipt", [["Backup", "", "10", "2026-12"]])).location, "/erp/receipts/2?made=1");
});

test("an unpaid bill with several things is carried into the next one, and none of them can drop out", async () => {
  const { call, later, addClient, make } = await office();
  await addClient();
  await make("invoice", [["Server", "", "53", "2026-11"], ["Email", "", "75", "2026-11"]]);
  later(60);
  const fresh = (await call("GET", "/erp/receipts/new?client=1")).body;
  assert.match(fresh, /INV-2026-0001 is not paid yet \(RM 128\.00\)/);
  assert.deepEqual(filled(fresh), [["2026-11", "1", "53.00"], ["2026-11", "1", "75.00"]]);
  assert.match((await make("receipt", [["Server", "", "53", "2026-11"]])).body, /INV-2026-0001 also asks for Email, Nov 2026/);
  assert.match((await make("invoice", [["Server", "2", "53", "2026-11"]])).body, /INV-2026-0001 also asks for Email, Nov 2026/);
  const both: [string, string, string, string][] = [["Server", "2", "53", "2026-11"], ["Email", "2", "75", "2026-11"]];
  assert.equal((await make("invoice", both)).location, "/erp/receipts/2?made=1");
  assert.match((await call("GET", "/erp/clients")).body, /<td class="num">RM 256\.00<\/td>/);
});

test("only the line with the fee's name counts as the monthly fee, even after the fee is renamed", async () => {
  const { call, later, addClient, saveClient, make } = await office();
  const fee: FeeRow = { what: "Server", amount: "53", from: "2026-12" };
  await addClient({}, [fee]);
  const record = async () => recordOf((await call("GET", "/erp/clients/1")).body);
  await make("receipt", [["Domain", "", "139", "2026-12"]]);
  assert.match(await record(), /Owes now<\/span><b>RM 53\.00/);
  later(60);
  assert.deepEqual(filled((await call("GET", "/erp/receipts/new?client=1")).body), [["2026-12", "1", "53.00"]]);
  assert.equal((await make("receipt", [["server", "", "53", "2026-12"]])).location, "/erp/receipts/2?made=1");
  assert.ok(!(await record()).includes("Owes now"));
  const id = (await call("GET", "/erp/clients/1")).body.match(/name="fee_id" value="(\d+)"/)![1];
  await saveClient([{ ...fee, id, what: "Hosting" }]);
  assert.match(await record(), /Hosting RM 53\.00 a month/);
  assert.ok(!(await record()).includes("Owes now"));
});

// ---- several monthly fees

const SERVER: FeeRow = { what: "Server", amount: "53", from: "2026-11" };
const EMAIL: FeeRow = { what: "Email", amount: "75", from: "2026-12" };

test("several monthly fees are each owed, filled in and paid on their own", async () => {
  const { call, addClient, make } = await office();
  await addClient({}, [SERVER, EMAIL]);
  assert.match((await call("GET", "/erp/clients")).body, /<td class="num wide-only">RM 128\.00<\/td>/);
  assert.match((await call("GET", "/erp/clients")).body, /<td class="num">RM 181\.00<\/td>/);
  const fresh = (await call("GET", "/erp/receipts/new?client=1")).body;
  assert.deepEqual(filled(fresh), [["2026-11", "2", "53.00"], ["2026-12", "1", "75.00"]]);
  assert.match(fresh, /Owed now \(RM 181\.00\)/);

  await make("receipt", [["Server", "2", "53", "2026-11"]]);
  const record = recordOf((await call("GET", "/erp/clients/1")).body);
  assert.match(record, /Owes now<\/span><b>RM 75\.00/);
  assert.match(record, /Dec 2026<\/td> <td>Email<\/td> <td class="num amount">RM 75\.00<\/td> <td><span class="tag tag--wait">Due/);
  // Paid up to the month before the first one still owed, by any of them.
  assert.match(record, /Paid up to Nov 2026/);
  assert.deepEqual(filled((await call("GET", "/erp/receipts/new?client=1&months=12")).body), [["2027-01", "12", "53.00"], ["2026-12", "12", "75.00"]]);
});

test("paying only one of two fees on an invoice leaves the other owed", async () => {
  const { call, later, addClient, make } = await office();
  await addClient({}, [SERVER, EMAIL]);
  await make("invoice", [["Server", "2", "53", "2026-11"], ["Email", "", "75", "2026-12"]]);
  later(60);
  assert.equal((await make("receipt", [["Server", "2", "53", "2026-11"]])).location, "/erp/receipts/2?made=1");
  assert.match(recordOf((await call("GET", "/erp/clients/1")).body), /Owes now<\/span><b>RM 75\.00/);
});

test("a fee added later is owed only from its own first month, and a removed one keeps what was paid", async () => {
  const { call, addClient, saveClient, make } = await office();
  await addClient({}, [SERVER]);
  await make("receipt", [["Server", "2", "53", "2026-11"]]);
  await saveClient([SERVER, EMAIL]);
  assert.match(recordOf((await call("GET", "/erp/clients/1")).body), /Owes now<\/span><b>RM 75\.00/);
  // The row left blank is what an emptied form sends.
  await saveClient([{ what: "", amount: "", from: "2026-12" }]);
  const record = recordOf((await call("GET", "/erp/clients/1")).body);
  assert.ok(!record.includes("Owes now"));
  assert.match(record, /No monthly fee set/);
  assert.match(record, /Nov 2026<\/td> <td>Server<\/td>/);
});

test("each monthly fee needs a name and an amount, and no name twice", async () => {
  const { addClient } = await office();
  const refused = async (fees: FeeRow[], why: RegExp) => {
    const reply = await addClient({}, fees);
    assert.equal(reply.status, 400);
    assert.match(reply.body, why);
  };
  await refused([{ ...SERVER, what: "" }], /Write what each monthly fee is for/);
  await refused([{ ...SERVER, amount: "" }], /Write each monthly amount/);
  await refused([{ ...SERVER, amount: "0" }], /Write each monthly amount/);
  await refused([SERVER, { ...SERVER, what: "server " }], /Two monthly fees have the same name/);
  assert.equal((await addClient({}, [SERVER, { what: "", amount: "", from: "2026-12" }])).status, 303);
});

test("a single fee saved before there could be several is kept", () => {
  const db = new DatabaseSync(":memory:");
  const folder = new URL("../../migrations/", import.meta.url);
  const files = readdirSync(folder).filter((file) => file.endsWith(".sql")).sort();
  const run = (from: string, to: string) => files.filter((file) => file >= from && file < to).forEach((file) => db.exec(readFileSync(new URL(file, folder), "utf8")));
  run("0000", "0006");
  db.exec("INSERT INTO clients (name, monthly_sen, monthly_what, monthly_from) VALUES ('With', 5300, 'Server', '2026-12'), ('Without', 0, '', '')");
  run("0006", "9999");
  const fees = db.prepare("SELECT fees FROM clients ORDER BY id").all().map((found) => JSON.parse((found as { fees: string }).fees));
  assert.deepEqual(fees, [[{ id: 1, what: "Server", sen: 5300, from: "2026-12" }], []]);
});
