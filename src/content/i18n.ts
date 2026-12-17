// The site in two languages: English (site.ts) and Bahasa Melayu (site.ms.ts).
// `words(lang)` gives a page the right set; `ui` holds the few small labels that live in the layout.
// Pages with a Malay twin: / ↔ /ms, /products ↔ /ms-products and /showcase ↔ /ms-showcase. The project pages are English only, and
// their language switch leads to the Malay home page.

import * as en from "./site";
import * as ms from "./site.ms";

export type Lang = "en" | "ms";

export const words = (lang: Lang) => (lang === "ms" ? { ...en, ...ms } : en);

export const homeOf = (lang: Lang) => (lang === "ms" ? "/ms" : "/");
export const productsOf = (lang: Lang) => (lang === "ms" ? "/ms-products" : "/products");

export const ui = {
  en: {
    skip: "Skip to content",
    menu: "Menu",
    main: "Main",
    apps: "Metro's apps",
    language: "Language",
    and: "and",
    lockedName: "A new project", // the locked product, inside a sentence
    live: (n: number) => (n === 1 ? "is in development" : "are in development"),
    delivered: (n: number) => (n === 1 ? "is built with a partner" : "are built with partners"),
    demo: (n: number) => (n === 1 ? "is a working demo" : "are working demos"),
    later: (n: number) => (n === 1 ? "is on the way" : "are on the way"),
  },
  ms: {
    skip: "Langkau ke kandungan",
    menu: "Menu",
    main: "Utama",
    apps: "Aplikasi Metro's",
    language: "Bahasa",
    and: "dan",
    lockedName: "Projek baharu",
    live: () => "sedang dibangunkan",
    delivered: () => "dibina bersama rakan kongsi",
    demo: () => "ialah demo yang berfungsi",
    later: () => "akan datang",
  },
};
