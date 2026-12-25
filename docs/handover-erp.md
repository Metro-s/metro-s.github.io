# Handover: metros.my to Cloudflare, and the /erp company books

For whoever picks this up, including a Claude Code session on another computer. Written 2026-12-25.

## What this is
`/erp` is a private system for Metro's two owners: money received by the apps (collected by itself), bills (typed
in), profit, and the income tax each owner should set aside. It needs a server and a database, so metros.my moves
from GitHub Pages to Cloudflare Workers.

## Where it stands
- `npm test` passes, and it was clicked through in a browser on a local copy with
  made-up payments.
- Nothing is deployed. metros.my is still on GitHub Pages, which cannot run `/erp`: the public site works as before.
- No app is live and no payment gateway is switched on, so RM0 everywhere is expected. That is set up later.

## To do now: the move
Follow "Moving from GitHub Pages to Cloudflare (once)" in [`README.md`](../README.md). Some steps need the person
at the keyboard:
- signing in (`! npx wrangler login`) with the Cloudflare account that has the `metros.my` domain,
- making the Cloudflare API token and adding it to GitHub,
- removing the custom domain under the repository's Settings → Pages.

Take care with:
- **Step 5 changes where metros.my points.** Run from Claude Code, wrangler replaces the DNS records without asking,
  so get a yes from the person first. How to go back is under the steps.
- **Do not create test accounts on the deployed system.** Only two accounts can ever exist, one for each owner.
- **Keep the repository public until the move is finished.** On GitHub's free plan, making it private switches
  Pages off.
- Keys and passwords go in `wrangler secret put` or GitHub secrets, never in a committed file.

## Check after the move
- `https://metros.my/`, `/anana`, `/products` and `/ms` load as before.
- `http://metros.my` and `https://www.metros.my` both end at `https://metros.my`.
- `https://metros.my/erp` asks for an emailed code (Cloudflare Access), then for the password.
- A wrong address such as `https://metros.my/nothing` shows "Page not found".
- `https://metros.my/erp/setup?key=<SETUP_KEY>` shows the account form. Send that link to the other owner
  privately: each owner makes one account with it, and it stops working after two. Then delete the key.

## Later, when payments are live
- anana needs `GET /api/metros/income` and one key on both sides (`METROS_FEED_KEY` there, `ANANA_FEED_KEY` here).
  The route is written on the other owner's computer but not pushed yet: ask them before writing it again.
- Jual Tanah, PHYLLA and Estro each need the same route. What it must answer is at the top of `worker/erp/apps.ts`.

## Worth knowing
- The tax figure is an estimate (`worker/erp/tax.ts`). The 2027 rates come from the Budget 2027 announcement and
  need checking once the law is passed.
- Not built: receipt photos, SST or e-Invoice reminders.
- After adding or updating packages, run `npx npm@10 ci --ignore-scripts` on a copy of `package.json` and the lock
  file. The GitHub Pages build uses npm 10, which can reject a lock file written by npm 11.
