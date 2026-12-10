// What a project page's words look like (src/content/heritage.ts, jualtanah.ts, phylla.ts), and where its
// two part pages live. The site is built as flat files with relative links (astro.config.mjs), so the
// parts are /<id>-website and /<id>-erp rather than folders under /<id>.

export type Feature = { title: string; text: string; gain: string; shot: string; alt: string; phone?: boolean };
export type Part = { label: string; h2: string; lead: string; features: Feature[] };

export type ProjectContent = {
  page: { title: string; description: string };
  hero: { pill: string; pillMuted: string; h1: string; lead: string; primary: string; primaryHref?: string; secondary: string; windowLabel: string };
  pack: { label: string; h2: string; items: { icon: string; title: string; text: string; erp?: boolean; noErp?: boolean }[] };
  website: Part;
  erp?: Part; // a project without an ERP (anana) leaves it out
  roles?: { label: string; h2: string; items: { title: string; text: string }[] };
  statement: { label: string; text: string; cta: string };
};

export type PartKey = "website" | "erp";
export const partPath = (path: string, key: PartKey) => `/${path}-${key}`;
