# Metro's website

The landing page for Metro's, live at **https://metros.my**. Built with [Astro](https://astro.build) as a static site.
A small Cloudflare Worker (`worker/`) adds the owners' company books at **/erp**.

## Edit the words
Metro's own text (the product list, About, Contact, the footer) is in **`src/content/site.ts`**.
The text about the newest live product (the hero, its product section and its features) is in that
product's showcase folder, today **`src/showcase/anana/content.ts`**. You don't need to touch the
layout in `src/pages/index.astro`.

## When a new product launches
The hero, the product section and the features always show the newest live product. To switch them:

1. In `src/content/site.ts`, find the product in `products`: set `status: "live"`, add its `url`
   and `action` (the button, e.g. `"Try it"`), and move it to the top of the list.
2. Copy the folder `src/showcase/anana` to `src/showcase/<the product's id>` and change the words in
   its `content.ts` and the screens in its `.astro` files.
3. Add it to the list in `src/showcase/index.ts`, the same way anana is listed.

The nav's Products menu, the product cards and the footer update by themselves from step 1. Until
step 3 is done, the page keeps showing the last product that has a showcase, and `npm run build`
prints a reminder.

## Add a project page (partner work, or our own app before it launches)
Heritage.Clo, Jual Tanah and PHYLLA are the model: a page written for a business that wants one like it,
feature by feature, each with what the business gets and a real screenshot. Each project has three pages:
an overview (`/<id>`: what you get, two doors, buy or rent, roles) and one page each for its website and its
ERP (`/<id>-website`, `/<id>-erp`: every feature on its own row). They share
`src/components/ProjectPage.astro` and `ProjectPart.astro`; each project has its own words and pictures.

**The ERP is hidden for now.** `SHOW_ERP` in `src/content/flags.ts` is `false` until Metro's launches its
ERP: the ERP pages aren't built, the overviews show only the website's door and no roles, and every sentence
wrapped in `erpText("with the ERP", "without it")` shows its second version. What-you-get cards marked
`erp: true` show only with the ERP, and those marked `noErp: true` only without it. Set it to `true` to
bring it all back.

1. In `src/content/site.ts`, add the project to `products` with `page: "/<its id>"` and a status:
   `"delivered"` for a partner project (shows as "Partner project") or `"demo"` for our own app that
   works but hasn't launched (shows as "Working demo", under "On the way" in the menu).
2. Put its screenshots (webp: 1440x900 for a computer, 390x844 or twice that for a phone; the hero uses
   `home.webp`) and logo (an ink and a white copy) in `public/assets/<folder>/`.
3. Copy `src/content/jualtanah.ts` and the pages `src/pages/jual-tanah.astro` and
   `jual-tanah-website.astro`, rename them, change the words, and point the pages at its folder
   (`assets="<folder>"`). Add it to the list in `src/pages/[project]-erp.astro` for its ERP page.
4. Add its picture and logo to the `sites` and `logos` lists at the top of `src/pages/products.astro`.

## Preview on your computer
```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # writes the finished site to dist/
npm run preview    # serves dist/ to check the build
```

## Company books (/erp)
For the two owners: clients and their invoices and receipts, the money the apps receive, the bills, the profit, and the
income tax to set aside. It is not the per-project ERP hidden by `SHOW_ERP` above.

```bash
cp .dev.vars.example .dev.vars   # then choose a SETUP_KEY, and add OWNER_EMAILS="a@example.com,b@example.com"
npm run erp                      # http://localhost:4321/erp/setup?key=<SETUP_KEY> makes the two accounts
npm test                         # the sums, signing in, invoices and receipts, collecting from the apps
```

- **Who may have an account:** only the addresses in the secret `OWNER_EMAILS` (comma separated), so they are never in
  this repository. With it unset, nobody can make an account or get a reset link. Set it once:
  `npx wrangler secret put OWNER_EMAILS`.
- **Money from an app** is collected from `<NAME>_FEED_URL` with the secret `<NAME>_FEED_KEY` (`worker/erp/apps.ts`
  says what the app must answer). Only anana has this so far; Jual Tanah, PHYLLA and Estro need the same small route.
  - **Our own income only.** Money held or passed on for someone else is not sent: just Metro's fee.
  - **Refunds.** After a part refund the app sends the same payment with the amount kept. After a full refund an owner
    presses **Don't count** on the Money in page: what was already collected is never removed by itself.
- **Clients** (`worker/erp/charges.ts`): **Generate invoice** asks a client to pay; **Mark paid** turns it into a
  receipt. **Generate receipt** is for money already paid. Each can be downloaded as a PDF (`worker/erp/pdf.ts`) or
  emailed to the client. A receipt counts as money in by itself, so don't type it in as well.
  - Nothing issued is edited or deleted: **Cancel** keeps it on record and takes a receipt's money out of the sums.
  - **Monthly fees** (`worker/erp/monthly.ts`): give a client what they pay every month, one row for each thing
    (server, email), with its amount and first month to charge. Their page then shows each month as paid, waiting, due
    or not paid. A line with a **From month** covers that month and the ones after it (Qty is how many), so 6 or 12
    months can be paid at once. A line with a fee's name counts as that fee; other things can be for the same month,
    and the same thing is never charged twice for a month. A new invoice or receipt starts with everything owed,
    earlier unpaid months included; the unpaid invoice it takes over stays on record as **Replaced**. Nothing is made
    or sent by itself. A month not yet invoiced is counted at today's amount.
  - Put the bank account and address under **Company details**: invoices say where to pay from there.
  - **Emailing clients needs the Workers Paid plan** (US$5 a month). On the free plan Cloudflare only sends to verified
    addresses, and the page says so; downloading the PDF still works.
- **Bills** and money that neither an app nor a receipt knows about are typed in. A bill is never deleted:
  **Don't count** leaves a wrong one out of the sums.
- **Tax** is in `worker/erp/tax.ts`: each owner's share on top of their other income. It is an estimate: every bill
  counts as a cost, and a loss is not set against other income. **The 2027 rates are from the Budget 2027
  announcement: check them once the law is passed.**
- **The setup key** stops working for good once both accounts exist. Then remove it:
  `npx wrangler secret delete SETUP_KEY`.
- **Forgot a password:** press **Forgot password?** on the log-in page. The link in the email works once, for 30
  minutes, and saving signs every device out. At most one email per owner in 5 minutes. On a local copy no email is
  sent: `wrangler dev` prints the path of a file holding it.
- **If the email does not arrive** (and Sending email below is done): first set a **new** key
  (`npx wrangler secret put SETUP_KEY`; a used one is refused), then
  empty that account's password with the command below (the email in small letters). Open
  `/erp/setup?key=<the new key>` and sign up with the same email. The share and tax details are kept.
  ```bash
  npx wrangler d1 execute metros-erp --remote --command "UPDATE partners SET verifier = '' WHERE email = 'you@example.com'; DELETE FROM sessions WHERE partner_id = (SELECT id FROM partners WHERE email = 'you@example.com');"
  ```

### Sending email (once, for Forgot password, invoices and receipts)
Free for the owners: Cloudflare sends to **verified** addresses at no charge, on the free plan too. Sending to anyone
else (clients) needs the Workers Paid plan. In the Cloudflare dashboard, with
the account that has `metros.my`:

1. Compute → Email Service → Email Sending → **Onboard Domain** → `metros.my`. It adds records for bounces (on
   `cf-bounce.metros.my`), for signing, and `_dmarc.metros.my` = `p=reject`. `p=reject` means mail from `@metros.my`, or from
   any subdomain of it, sent by anything else is refused: change that record first if another service ever sends for
   the domain or a subdomain.
2. Compute → Email Service → Email Routing → **Destination Addresses**: add both owners' addresses. Each owner
   presses **Verify email address** in the message they get. Email Routing itself does not need turning on.
3. `npx wrangler secret put OWNER_EMAILS`, with the same two addresses.

The email comes from `noreply@metros.my`, which receives nothing.

## Deploy
Push to `main`. `.github/workflows/deploy.yml` builds the site and publishes it: to Cloudflare if the repository has
the variable `CLOUDFLARE_DEPLOY` = `true` (only from `main`), otherwise to GitHub Pages.

### Moving from GitHub Pages to Cloudflare (once)
Needs Node 22.19 or newer. Start from an up-to-date `main` and run `npm install`.

1. `npx wrangler login`, with the Cloudflare account that has the `metros.my` domain.
2. `npx wrangler d1 create metros-erp` (if it offers to edit `wrangler.jsonc` for you, say no). Put its `database_id`
   in the entry already in `wrangler.jsonc`, and add `"account_id"` there.
3. `npm run deploy`, **without** a `SETUP_KEY`, so nobody can make an account yet. Check the `workers.dev` address it
   prints.
4. Before the domain points here, put **Cloudflare Access** in front of the books: Zero Trust → Access →
   Applications → Add → Self-hosted, domain `metros.my`, path `erp`; one policy that allows only the two owners'
   email addresses; sign-in method **One-time PIN** (Cloudflare emails a code). `/erp` still asks for its own
   password after that.
5. Add to `wrangler.jsonc` and `npm run deploy` again. This replaces the domain's records that point to GitHub:
   `"routes": [{ "pattern": "metros.my", "custom_domain": true }, { "pattern": "www.metros.my", "custom_domain": true }],`
   `"workers_dev": false, "preview_urls": false` (the other addresses would get around Access).
   Then, for the `metros.my` domain in Cloudflare:
   - SSL/TLS → Edge Certificates → **Always Use HTTPS**: on (the `http` redirect).
   - Rules → Redirect Rules → **Redirect from WWW to root** template: hostname `www.metros.my`, to
     `concat("https://metros.my", http.request.uri.path)`, status 301, keep the query string (the `www` redirect).

   Check in a private window that both `https://metros.my/erp` and `https://metros.my/erp/bills` ask for the emailed
   code. Set `OWNER_EMAILS` (above), and have both owners turn on Google **2-Step Verification**
   before they sign up: whoever can read an owner's email can reset that password. Only then run `npx wrangler secret put SETUP_KEY` (a long random text); both
   owners sign up at
   `https://metros.my/erp/setup?key=<SETUP_KEY>` (send the other owner the link privately); then delete the key:
   `npx wrangler secret delete SETUP_KEY`.
6. In GitHub, under the repository's Settings:
   - Environments → New environment `production`; deployment branches: **Selected branches**, only `main`. Add the
     environment secret `CLOUDFLARE_API_TOKEN` (Cloudflare → My Profile → API Tokens: "Edit Cloudflare Workers",
     plus D1 edit). Do not also keep it as a repository secret.
   - Pages: remove the custom domain.
7. Commit the `routes` change to `wrangler.jsonc` and merge it into `main` (`metro-review`, then `metro-ship`),
   **before** the next step.
8. Last, in GitHub: Secrets and variables → Actions → Variables: `CLOUDFLARE_DEPLOY` = `true`. From then on every push
   to `main` deploys to Cloudflare. Run the **Deploy** workflow once (Actions → Deploy → Run workflow, on `main`), then
   check that the `workers.dev` address no longer answers.
9. Only now can the repository be private: on GitHub's free plan that switches GitHub Pages off. A private repository
   on the free plan also has no environments: then keep the token as a repository secret instead (the workflow still
   deploys only from `main`, but a changed workflow on another branch could read it).
10. Each owner uses **Forgot password?** once, to check that the email arrives (look in spam too).

To go back: remove both custom domains from the `metros` Worker. In Cloudflare DNS add `metros.my` A records
`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and `www` CNAME `metro-s.github.io`, all
"DNS only". Put `metros.my` back under Settings → Pages, delete the `CLOUDFLARE_DEPLOY` variable, turn off the
redirect rule, and run the deploy workflow again.

## Still to supply
| What | Where |
|---|---|
| Your real email address | `CONTACT_EMAIL` in `src/content/site.ts` (now `hello@metros.example`, a stand-in) |
| Formspree form (optional) | `FORM_ENDPOINT` in `src/content/site.ts`, e.g. `https://formspree.io/f/abcd1234`; until then the form opens the visitor's email app |
| Social accounts | the empty `<div class="socials">` in the footer of `src/pages/index.astro` |

## Structure
```
src/content/site.ts    Metro's copy and the product list
src/content/<id>.ts    the words of a product's own page (estro.ts, heritage.ts, jualtanah.ts, phylla.ts)
src/pages/<id>.astro   a product's own page (anana, estro, heritage-clo, jual-tanah, phylla)
src/components/ProjectPage.astro  a project's overview page (Heritage.Clo, Jual Tanah, PHYLLA)
src/components/ProjectPart.astro  a project's website or ERP page, every feature on its own row
src/components/OfferSection.astro "Buy it, or rent it by the month" (words: `offer` in site.ts)
src/showcase/          one folder per product with a showcase (its words and screens)
src/showcase/index.ts  picks the newest live product to show
src/pages/index.astro  the page
public/site.css        page styles (theme switch, the anana mock-ups)
public/theme.js        System / Light / Dark switch, saved on the device
public/erp-app.*       the /erp pages' styles and password script
worker/                the Cloudflare Worker, run only for /erp (worker/erp/)
migrations/            the /erp database tables
wrangler.jsonc         Cloudflare settings
brand/                 the logo: brand/metros-logo-2026-11 is the current hand-drawn logo; the rest is the earlier tile kit
public/logo-light.png  the logo in the nav (logo-dark.png on the dark theme); favicons and app icons sit beside it
public/assets/         the design system (styles, motion, UI pieces, icons)
```
