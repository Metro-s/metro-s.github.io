// Who may have an account, and "Forgot password?": a one-time link, emailed to that owner only.
import type { Env } from "../env.ts";
import { sha256 } from "./auth.ts";

export const RESET_MINUTES = 30;
/** No second email to the same owner sooner than this. */
const AGAIN_MINUTES = 5;
const FROM = "noreply@metros.my";

/** OWNER_EMAILS is a secret, so the addresses are never in the repo. Not set means nobody. */
export const isOwnerEmail = (env: Env, email: string) =>
  (env.OWNER_EMAILS ?? "").toLowerCase().split(/[\s,]+/).filter(Boolean).includes(email.toLowerCase());

/** Never throws, and says nothing back: the page answers the same whatever happens here. */
export async function sendResetLink(env: Env, email: string, origin: string, now: Date): Promise<void> {
  try {
    if (!env.OWNER_EMAILS) console.error("OWNER_EMAILS is not set: no reset link can be sent");
    if (!isOwnerEmail(env, email)) return;
    const owner = await env.DB.prepare("SELECT id FROM partners WHERE email = ?").bind(email).first<{ id: number }>();
    if (!owner) return;

    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
    const hash = await sha256(token);
    const life = RESET_MINUTES * 60_000;
    // One statement, so two requests at the same moment send one email.
    const made = await env.DB.prepare(
      `INSERT INTO password_resets (partner_id, token_hash, expires_at) VALUES (?, ?, ?)
       ON CONFLICT (partner_id) DO UPDATE SET token_hash = excluded.token_hash, expires_at = excluded.expires_at
       WHERE password_resets.expires_at <= ? RETURNING partner_id`,
    ).bind(owner.id, hash, now.getTime() + life, now.getTime() + life - AGAIN_MINUTES * 60_000).first();
    if (!made) return;

    try {
      await env.EMAIL!.send({
        from: FROM,
        to: email,
        subject: "Set a new password for Metro's",
        text: `Someone asked for a new password for your Metro's account.\n\nSet one here (the link works once, for ${RESET_MINUTES} minutes):\n${origin}/erp/reset?token=${token}\n\nIf that was not you, ignore this email: your password is unchanged.\n`,
      });
    } catch (error) {
      // Gone, so asking again straight away tries again.
      await env.DB.prepare("DELETE FROM password_resets WHERE token_hash = ?").bind(hash).run();
      throw error;
    }
  } catch (error) {
    // The code only: a message could carry the address.
    console.error("Reset email not sent", (error as { code?: string }).code ?? (error as Error).name);
  }
}

/** The owner a live link belongs to. Looking does not use it up (mail scanners open links). */
export async function resetOwner(env: Env, token: string, now: Date): Promise<{ id: number; email: string } | null> {
  const owner = await env.DB.prepare(
    "SELECT p.id, p.email FROM password_resets r JOIN partners p ON p.id = r.partner_id WHERE r.token_hash = ? AND r.expires_at > ?",
  ).bind(await sha256(token), now.getTime()).first<{ id: number; email: string }>();
  return owner && isOwnerEmail(env, owner.email) ? owner : null;
}

/** Uses the link up, sets the password and signs every device out. False if the link was already used or too old. */
export async function useReset(db: D1Database, token: string, proof: string, now: Date): Promise<boolean> {
  const used = await db.prepare("DELETE FROM password_resets WHERE token_hash = ? AND expires_at > ? RETURNING partner_id")
    .bind(await sha256(token), now.getTime()).first<{ partner_id: number }>();
  if (!used) return false;
  await db.prepare("UPDATE partners SET verifier = ? WHERE id = ?").bind(await sha256(proof), used.partner_id).run();
  await db.prepare("DELETE FROM sessions WHERE partner_id = ?").bind(used.partner_id).run();
  return true;
}
