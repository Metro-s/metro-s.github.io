// metros.my on Cloudflare. The public site is the built files in dist/; /erp is the owners' system.
import type { Env } from "./env.ts";
import { collect } from "./erp/apps.ts";
import { handleErp } from "./erp/router.ts";

/** For /erp. The rest of the site does not come through here: Cloudflare rules redirect it (README). */
function canonical(request: Request, url: URL): Response | null {
  const plain = request.headers.get("CF-Visitor")?.includes('"scheme":"http"');
  if (url.hostname === "www.metros.my" || (url.hostname === "metros.my" && plain)) {
    return Response.redirect(`https://metros.my${url.pathname}${url.search}`, 301);
  }
  return null;
}

export default {
  async fetch(request: Request, env: Env, ctx?: { waitUntil(work: Promise<unknown>): void }): Promise<Response> {
    const url = new URL(request.url);
    const moved = canonical(request, url);
    if (moved) return moved;
    if (url.pathname === "/erp" || url.pathname.startsWith("/erp/")) {
      try {
        return await handleErp(request, env, new Date(), ctx && ((work) => ctx.waitUntil(work)));
      } catch (error) {
        console.error(error);
        return new Response("Something went wrong. Please try again.", { status: 500 });
      }
    }
    return env.ASSETS.fetch(request);
  },

  async scheduled(_controller: unknown, env: Env): Promise<void> {
    await collect(env);
  },
};
