// How /erp answers: pages that are never cached, framed or indexed.
import type { Html } from "./html.ts";

export const SECURITY = {
  "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  // "no-referrer" would make browsers send "Origin: null" with our own forms.
  "Referrer-Policy": "strict-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};

export function respond(body: Html, status = 200): Response {
  return new Response(body.text, { status, headers: { ...SECURITY, "Content-Type": "text/html; charset=utf-8" } });
}

export function redirect(location: string, setCookie?: string): Response {
  const headers = new Headers({ ...SECURITY, Location: location });
  if (setCookie) headers.set("Set-Cookie", setCookie);
  return new Response(null, { status: 303, headers });
}

/** A form's value by name, trimmed. */
export type Field = (name: string) => string;
