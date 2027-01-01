// Money is kept in sen (RM1 = 100 sen) and dates as YYYY-MM-DD in Malaysia time.

export function rm(sen: number): string {
  const whole = Math.abs(Math.round(sen));
  const ringgit = Math.floor(whole / 100).toLocaleString("en-US");
  return `${sen < 0 ? "-" : ""}RM ${ringgit}.${String(whole % 100).padStart(2, "0")}`;
}

/** "1,234.50" or "RM 45" in sen, or null if it is not a sensible amount. A comma only separates thousands: "1,50" is refused. */
export function parseAmount(text: string): number | null {
  const typed = text.trim().replace(/^rm\s*/i, "");
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(typed)) return null;
  const [ringgit, sen = ""] = typed.replaceAll(",", "").split(".");
  if (ringgit.length > 9) return null;
  return Number(ringgit) * 100 + Number(sen.padEnd(2, "0"));
}

export function malaysiaToday(now: Date): string {
  return new Date(now.getTime() + 8 * 3_600_000).toISOString().slice(0, 10);
}

export function isDate(text: unknown): text is string {
  if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

export function niceDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function niceTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kuala_Lumpur" });
}

// Months are YYYY-MM.

export function isMonth(text: unknown): text is string {
  return typeof text === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(text);
}

export function addMonths(month: string, count: number): string {
  const [year, number] = month.split("-").map(Number);
  const months = year * 12 + number - 1 + count;
  return `${Math.floor(months / 12)}-${String((months % 12) + 1).padStart(2, "0")}`;
}

export function niceMonth(month: string): string {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
}
