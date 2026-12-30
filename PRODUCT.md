# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Metro's site speaks to four groups, all confirmed by the owner (2026-12-11):

- **Business owners:** small Malaysian businesses who want a system like Metro's apps, bought outright or rented by the month.
- **Partners:** brands who want an app built together with Metro's, as Heritage.Clo was.
- **Job seekers:** people who want to work at Metro's.
- **Press and investors:** people checking what Metro's is and what it has made.

## Product Purpose

The site is Metro's company website: it says what Metro's is, shows the apps it has made, and turns interest into contact. Success means a visitor does any of these (all confirmed as goals):

- sends a message (contact form or email);
- tries a live app (anana, PHYLLA or Heritage.Clo);
- leaves trusting that Metro's is a real company that ships working apps.

## Positioning

All confirmed by the owner:

- **We run our own apps.** anana and PHYLLA are live and Metro's own, and Heritage.Clo, built with a partner, is live too, so visitors see working products, not only a portfolio. Estro is still in development.
- **Rent by the month.** A client can rent a system monthly instead of paying a lot up front, or buy it outright.
- **We look after it.** Metro's hosts, fixes and updates apps after launch.
- **Malay and English.** The apps and the site work in Bahasa Melayu and English.

## Operating Context

- Live at https://metros.my/ (GitHub Pages with a custom domain, deployed by GitHub Actions on push to main).
- English home `/`, products `/products` and Showcase `/showcase`; Malay `/ms`, `/ms-products` and `/ms-showcase`, switched with EN | BM. Project pages (`/estro`, `/anana`, `/heritage-clo`, `/jual-tanah`, `/phylla`) are English only.
- The contact form opens the visitor's email app addressed to metrosworkwithyou@gmail.com (no form service yet: `FORM_ENDPOINT` is empty).

## Capabilities and Constraints

- Astro static site, `build.format: "file"`, relative asset paths.
- All words live in `src/content/site.ts` (English) and `src/content/site.ms.ts` (Malay); layouts should not hard-code copy.
- Product statuses: `live` (anana, PHYLLA), `delivered` partner project (Heritage.Clo, labelled Live too), `demo` in development (Estro, Jual Tanah). A live or delivered product with a `url` gets a button to its real website. A third, unnamed idea is "in the works".
- No prices on the site for client systems: each is priced per client. anana's own public price ("from RM5 for one day") may be stated.
- Light, dark and system colour themes.
- The Showcase has a card for each type of website and system a client can buy, with a picture of a sample made for a made-up business with dummy data (pages in `samples/`, pictures in `public/assets/samples/`, retaken with `node samples/photograph.mjs`). Never use screenshots of Metro's own systems there.
- Never list or link Metro's private code repositories on the site.

## Brand Commitments

- Name is written **Metro's**. Product names: **Estro** (capital E), **anana** (all lowercase), **Heritage.Clo**, **Jual Tanah**, **PHYLLA**.
- Hand-drawn Metro's logo (in `brand/`); described as an ICT company founded in 2026.
- Legal line, public: METROS WORLD, 202603325896 (003916023-D). Only the business name and registration number are public; no other personal or registration details.
- Voice: plain, short, factual sentences (rewritten with the humanizer on 2026-12-11). No invented facts, clients, testimonials or numbers.
- Never use violet.

## Evidence on Hand

- Real screenshots of every product in `public/assets/` (estro-home.webp, `jualtanah/`, `phylla/`, `heritage/`, `anana/`) and product logos (ink and white).
- Live products: anana (https://anana.metros.my/), PHYLLA (https://phylla.metros.my/) and Heritage.Clo (https://heritageclo.my/).
- No testimonials, client counts, press coverage or case-study numbers exist. Do not make them up.

## Product Principles

1. Show real, working products before claims.
2. Every fact must be true today; say "working demo" or "in the works" when something isn't live.
3. Make getting in touch easy from every page.
4. Treat Malay and English readers equally on the company pages.
5. Keep words plain enough for a first-time visitor to understand quickly.
