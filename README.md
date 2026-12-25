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
For the two owners: the money the apps receive, the bills, the profit, and the income tax to set aside. It is not the
per-project ERP hidden by `SHOW_ERP` above.

```bash
cp .dev.vars.example .dev.vars   # then choose a SETUP_KEY
npm run erp                      # http://localhost:4321/erp/setup?key=<SETUP_KEY> makes the two accounts
npm test                         # the sums, signing in and collecting from the apps
```

- **Money from an app** is collected from `<NAME>_FEED_URL` with the secret `<NAME>_FEED_KEY` (`worker/erp/apps.ts`
  says what the app must answer). Only anana has this so far; Jual Tanah, PHYLLA and Estro need the same small route.
- **Bills** and money no app knows about (client work) are typed in.
- **Tax** is in `worker/erp/tax.ts`: each owner's share on top of their other income. It is an estimate: every bill
  counts as a cost, and a loss is not set against other income. **The 2027 rates are from the Budget 2027
  announcement: check them once the law is passed.**
- **Forgot a password:** remove that account, then use the setup link again (their salary figures are typed again):
  `npx wrangler d1 execute metros-erp --remote --command "DELETE FROM sessions; DELETE FROM tax_details WHERE partner_id = (SELECT id FROM partners WHERE email = 'you@example.com'); DELETE FROM partners WHERE email = 'you@example.com';"`

## Deploy
Push to `main`. `.github/workflows/deploy.yml` builds the site and publishes it: to Cloudflare if the repository has
the secret `CLOUDFLARE_API_TOKEN`, otherwise to GitHub Pages.

### Moving from GitHub Pages to Cloudflare (once)
Needs Node 22.19 or newer. Start with `git switch metros-erp` and `npm install`.

1. `npx wrangler login`, with the Cloudflare account that has the `metros.my` domain.
2. `npx wrangler d1 create metros-erp` (if it offers to edit `wrangler.jsonc` for you, say no). Put its `database_id`
   in the entry already in `wrangler.jsonc`, and add `"account_id"` there.
3. `npm run deploy`, then `npx wrangler secret put SETUP_KEY` (a long random text). Check the `workers.dev` address
   it prints, and `<that address>/erp/setup?key=<SETUP_KEY>`.
4. Add to `wrangler.jsonc` and `npm run deploy` again. This replaces the domain's records that point to GitHub:
   `"routes": [{ "pattern": "metros.my", "custom_domain": true }, { "pattern": "www.metros.my", "custom_domain": true }]`
5. Add the GitHub secret `CLOUDFLARE_API_TOKEN` (Cloudflare → My Profile → API Tokens: "Edit Cloudflare Workers",
   plus D1 edit). Remove the custom domain under the repository's Settings → Pages.
6. Commit `wrangler.jsonc` and merge `metros-erp` into `main`. Not before step 4: GitHub Pages cannot run `/erp`,
   so the footer's "Log in" would lead nowhere.
7. Only now can the repository be private: on GitHub's free plan that switches GitHub Pages off.

To go back: remove both custom domains from the `metros` Worker. In Cloudflare DNS add `metros.my` A records
`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and `www` CNAME `metro-s.github.io`, all
"DNS only". Put `metros.my` back under Settings → Pages, delete the `CLOUDFLARE_API_TOKEN` secret, and run the
deploy workflow again.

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
worker/                the Cloudflare Worker: index.ts sends /erp to worker/erp/ and serves the site
migrations/            the /erp database tables
wrangler.jsonc         Cloudflare settings
brand/                 the logo: brand/metros-logo-2026-11 is the current hand-drawn logo; the rest is the earlier tile kit
public/logo-light.png  the logo in the nav (logo-dark.png on the dark theme); favicons and app icons sit beside it
public/assets/         the design system (styles, motion, UI pieces, icons)
```
