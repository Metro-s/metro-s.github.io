// anana's pages (src/pages/anana.astro and anana-website.astro): Metro's first app, live, laid out like
// Heritage.Clo, Jual Tanah and PHYLLA (ProjectPage / ProjectPart) for a business that wants one like it.
// anana has no ERP or staff roles on the site, so `erp` and `roles` are left out. The screenshots are of
// the live app (its public pages and the sample invitation, Adam & Hawa), in public/assets/anana.
import type { Feature } from "../components/project";
import { ANANA_URL } from "./site";

export const page = {
  title: "anana by Metro's: online wedding invitations that open on your date",
  description:
    "anana is Metro's first app: online wedding invitations in eight designs and three languages. They open on the date you choose and close by themselves, from RM5 for one day.",
};

export const hero = {
  pill: "anana is live",
  pillMuted: "From RM5 for one day",
  h1: "Wedding invitations that open on your date",
  lead: "anana is Metro's first app. Couples pick one of eight designs, add their names, date, venue and photos, and share one link on WhatsApp or by QR code.",
  primary: "Try anana",
  primaryHref: ANANA_URL,
  secondary: "See what's inside",
  windowLabel: "anana's home page: Your wedding invitation, beautifully online",
};

export const pack = {
  label: "What you get",
  h2: "An invitation shop that runs by itself",
  items: [
    { icon: "shop", title: "A website couples buy from", text: "Eight designs to browse, a sample of each, prices by the day and payment by online banking. In English, Malay and Indonesian." },
    { icon: "heart", title: "Invitations guests open on the day", text: "A card that opens, the date, the time and the venue, directions and the family to call, on one link made for phones." },
    { icon: "link", title: "It runs itself, day and night", text: "Each invitation goes live at 00:00 on the chosen date and closes by itself when its days are over. Nobody has to switch it on or off." },
  ],
};

export const website: { label: string; h2: string; lead: string; features: Feature[] } = {
  label: "For couples and their guests",
  h2: "The website couples and guests see",
  lead: "Where couples pick a design, make their invitation and pay, and where their guests open it on the day.",
  features: [
    {
      title: "A home page that shows the price",
      text: "A calm home page with three sample cards and the lowest price up front, RM0.40 a day, and a button straight to the editor.",
      gain: "Couples see what they get and what it costs before they scroll.",
      shot: "home", alt: "anana's home page: Your wedding invitation, beautifully online, as low as RM0.40 a day, with three sample cards",
    },
    {
      title: "How it works, in seven steps",
      text: "Choose a design, add the details, preview it, pick the dates, pay, get the link and QR code, and it goes live by itself.",
      gain: "Couples know what happens next, so they don't need to ask.",
      shot: "how", alt: "How it works: From idea to invitation, on your own, in seven numbered steps",
    },
    {
      title: "Eight designs to choose from",
      text: "Floral, Minimalist, Luxury, three Traditional colours, Modern and Botanical, each with a short description and its own sample.",
      gain: "Every couple finds a style that feels like theirs.",
      shot: "designs-page", alt: "The designs page: Find the style that feels like you, with the Floral, Minimalist and Luxury cards",
    },
    {
      title: "A live sample of every design",
      text: "Any design opens as a sample invitation on a phone, with example names, before the couple pays anything.",
      gain: "Couples see exactly what their guests will see.",
      shot: "card-cover", alt: "The Floral sample on a phone: Wedding Reception, Adam & Hawa, 12 December 2026, Open invitation", phone: true,
    },
    {
      title: "An editor with a live preview",
      text: "Six short steps, from the couple and the design to the venue and the photos, with the card changing beside them as they type.",
      gain: "Couples make their own invitation in a few minutes, with no designer needed.",
      shot: "create", alt: "The editor, step 1 Couple and design, beside a live preview of the Floral card",
    },
    {
      title: "Three languages",
      text: "Each invitation is in English, Malay or Indonesian, from the title down to the directions button, and so is the website.",
      gain: "Guests read the invitation in their own language.",
      shot: "card-ms", alt: "The Traditional sample in Malay on a phone: Majlis Perkahwinan, Adam & Hawa, Buka Jemputan", phone: true,
    },
    {
      title: "Prices by the day",
      text: "RM5 for one day and RM15 for 30 days, up to 90 days, with a calculator that works out the price for the dates chosen.",
      gain: "Couples pay only for the days they need, with no subscription.",
      shot: "pricing-page", alt: "The pricing page: Simple, by the day, RM5.00 for 1 day, and the price for 7, 14, 30 and 90 days",
    },
    {
      title: "The day, the place, and the way there",
      text: "Guests tap Open invitation and read the couple's message, the date, the time and the venue, then get directions to the map or WhatsApp the family in one tap.",
      gain: "Everything a guest needs, on one link, without asking around.",
      shot: "card-open", alt: "The opened invitation on a phone: the couple's message and Save the date, with the date and time", phone: true,
    },
    {
      title: "Share on WhatsApp or by QR code",
      text: "The link shows a picture of the design in a WhatsApp message, and the QR code can be printed on paper cards for older relatives.",
      gain: "The invitation looks good in every chat and reaches guests who don't use phones much.",
      shot: "link-preview", alt: "The picture a shared anana link shows in WhatsApp, in the Floral design",
    },
    {
      title: "Questions, answered",
      text: "A page of plain answers: what it costs, how the days are counted, who can see the invitation and what happens when the days are over.",
      gain: "Couples get answers at any hour, and you get fewer messages.",
      shot: "faq", alt: "The FAQ page: Questions, answered, with eight common questions",
    },
  ],
};

// The closing statement: <strong> marks the words that turn to the accent colour as you scroll.
export const statement = {
  label: "Why it works",
  text: "Guests get one link. It opens on the date the couple chooses, shows the venue and the family to call, and <strong>closes by itself</strong> when the wedding is over.",
  cta: "Build one like this",
};
