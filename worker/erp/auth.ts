// Signing in. The browser turns the password into a "proof" with 600,000 rounds of PBKDF2 (public/erp-app.js),
// which makes guessing slow without using the Worker's small CPU allowance. The database keeps only a hash of
// that proof, and of each session's token, so a copy of the database signs nobody in.
import type { Owner } from "./data.ts";

export const SESSION_DAYS = 7;
const COOKIE = "metros_erp";

export async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const isProof = (text: string) => /^[0-9a-f]{64}$/.test(text);

/** Looks at every character, so the time taken does not say how much of a guess was right. */
export function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

const cookie = (value: string, seconds: number) => `${COOKIE}=${value}; Path=/erp; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}`;
export const signedOutCookie = cookie("", 0);

function tokenOf(request: Request): string | null {
  const match = (request.headers.get("Cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})(?:;|$)`));
  return match ? match[1] : null;
}

/** Starts a session and returns the Set-Cookie value. */
export async function signIn(db: D1Database, ownerId: number, now: Date): Promise<string> {
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  const seconds = SESSION_DAYS * 86_400;
  await db.prepare("DELETE FROM sessions WHERE expires_at <= ?").bind(now.getTime()).run();
  await db.prepare("INSERT INTO sessions (token_hash, partner_id, expires_at) VALUES (?, ?, ?)")
    .bind(await sha256(token), ownerId, now.getTime() + seconds * 1000).run();
  return cookie(token, seconds);
}

export async function signedIn(db: D1Database, request: Request, now: Date): Promise<Owner | null> {
  const token = tokenOf(request);
  if (!token) return null;
  return db.prepare(
    `SELECT p.id, p.name, p.email, p.share_percent FROM sessions s JOIN partners p ON p.id = s.partner_id
      WHERE s.token_hash = ? AND s.expires_at > ?`,
  ).bind(await sha256(token), now.getTime()).first<Owner>();
}

export async function signOut(db: D1Database, request: Request): Promise<void> {
  const token = tokenOf(request);
  if (token) await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
}

export async function passwordMatches(db: D1Database, ownerId: number, proof: string): Promise<boolean> {
  const row = await db.prepare("SELECT verifier FROM partners WHERE id = ?").bind(ownerId).first<{ verifier: string }>();
  return !!row && isProof(proof) && sameText(await sha256(proof), row.verifier);
}

/** A new password also signs out every other device. */
export async function changePassword(db: D1Database, ownerId: number, proof: string, request: Request): Promise<void> {
  await db.prepare("UPDATE partners SET verifier = ? WHERE id = ?").bind(await sha256(proof), ownerId).run();
  const token = tokenOf(request);
  await db.prepare("DELETE FROM sessions WHERE partner_id = ? AND token_hash != ?").bind(ownerId, token ? await sha256(token) : "").run();
  // A reset link still in the mailbox stops working too.
  await db.prepare("DELETE FROM password_resets WHERE partner_id = ?").bind(ownerId).run();
}
