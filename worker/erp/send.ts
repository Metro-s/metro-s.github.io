// Emailing an invoice or receipt to the client, with the PDF attached (Cloudflare's send_email binding).
import type { Env } from "../env.ts";
import { dropEmail, kindOf, numberOf, replacedWords, startEmail } from "./charges.ts";
import type { Charge, Company } from "./charges.ts";
import { rm } from "./format.ts";
import { documentPdf } from "./pdf.ts";

const FROM = "noreply@metros.my";

const NOT_SET_UP = 'metros.my is not set up for sending yet. See "Sending email" in the README.';

/** Cloudflare's error codes, in words. */
const WHY: Record<string, string> = {
  E_RECIPIENT_PLAN_RESTRICTED:
    "Cloudflare's free plan only emails addresses that were verified. To email clients, move Workers to the Paid plan (US$5 a month). Until then, download the PDF and send it yourself.",
  E_RECIPIENT_NOT_ALLOWED: 'Cloudflare does not allow sending to this address. See "Sending email" in the README.',
  E_RECIPIENT_SUPPRESSED: "Cloudflare is holding back this address, because an earlier email to it bounced or was reported.",
  E_VALIDATION_ERROR: "Check the client's email address.",
  E_DELIVERY_FAILED: "The client's mail server did not take it. Check the address.",
  E_RATE_LIMIT_EXCEEDED: "Too many emails just now. Try again in a minute.",
  E_DAILY_LIMIT_EXCEEDED: "Today's email limit is used up. Try again tomorrow.",
  E_SENDER_DOMAIN_NOT_AVAILABLE: NOT_SET_UP,
  E_SENDER_DOMAIN_NOT_CONFIGURED: NOT_SET_UP,
  E_SENDER_NOT_VERIFIED: NOT_SET_UP,
};

export function emailWords(charge: Charge, company: Company): { subject: string; text: string } {
  const receipt = kindOf(charge) === "receipt";
  const number = numberOf(charge);
  const total = rm(charge.total_sen);
  const bank = [company.bank_name, company.bank_holder, company.bank_account].filter(Boolean).join("\n");
  const replaces = charge.replaces ? ` It replaces ${replacedWords(charge)}.` : "";
  const body = receipt
    ? `Thank you for your payment of ${total}. Your receipt ${number} is attached.${replaces}`
    : `Please find invoice ${number} for ${total} attached.${replaces}\n\n${bank ? `How to pay:\n${bank}\n` : ""}Please use ${number} as the payment reference.`;
  const signed = [company.name, company.email, company.phone].filter(Boolean).join("\n");
  return {
    subject: `${receipt ? "Receipt" : "Invoice"} ${number} from ${company.name}${receipt ? "" : ` (${total})`}`,
    text: `Hello ${charge.client_name},\n\n${body}\n\n${signed}\n`,
  };
}

/** Sends it and returns null, or returns why it did not go. */
export async function emailCharge(env: Env, charge: Charge, company: Company, to: string, replyTo: string, now: Date): Promise<string | null> {
  if (!env.EMAIL) return "Email is not set up here.";
  const turn = await startEmail(env.DB, charge.id, kindOf(charge), to, now);
  if (turn === null) return "It was emailed less than a minute ago. Wait a moment before sending it again.";
  try {
    await env.EMAIL.send({
      from: { email: FROM, name: company.name },
      to,
      replyTo,
      ...emailWords(charge, company),
      attachments: [{ filename: `${numberOf(charge)}.pdf`, type: "application/pdf", disposition: "attachment", content: documentPdf(charge, company) }],
    });
    return null;
  } catch (error) {
    await dropEmail(env.DB, turn);
    // The code only: a message could carry the address.
    const code = (error as { code?: string }).code ?? (error as Error).name;
    console.error("Document email not sent", code);
    return WHY[code] ?? "Something went wrong. Try again, or download the PDF and send it yourself.";
  }
}
