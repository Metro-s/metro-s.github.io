# Metro's website

The landing page for Metro's, live at **https://metro-s.github.io**. Built with [Astro](https://astro.build) as a fully static site and deployed to GitHub Pages.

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

## Deploy
Push to `main`. `.github/workflows/deploy.yml` builds the site and publishes `dist/` (Settings → Pages → Source: GitHub Actions).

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
brand/                 the logo: brand/metros-logo-2026-11 is the current hand-drawn logo; the rest is the earlier tile kit
public/logo-light.png  the logo in the nav (logo-dark.png on the dark theme); favicons and app icons sit beside it
public/assets/         the design system (styles, motion, UI pieces, icons)
```
