// What the Worker is given by Cloudflare (wrangler.jsonc, plus secrets set with `wrangler secret put`).
export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  LOGIN_LIMITER?: RateLimit;
  /** Lets the two owners create their accounts at /erp/setup?key=…, once: a used-up key never works again. */
  SETUP_KEY?: string;
  // One address and one key per app. An app without both is "not connected".
  ANANA_FEED_URL?: string;
  ANANA_FEED_KEY?: string;
  JUALTANAH_FEED_URL?: string;
  JUALTANAH_FEED_KEY?: string;
  PHYLLA_FEED_URL?: string;
  PHYLLA_FEED_KEY?: string;
  ESTRO_FEED_URL?: string;
  ESTRO_FEED_KEY?: string;
}
