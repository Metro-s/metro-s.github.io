// anana's showcase: the words for the hero, the product section and the features while anana is the
// newest live product (see src/showcase/index.ts). The sample wedding is anana's own example couple
// (Adam and Hawa); the family contacts are made up for the picture.

export const page = {
  title: "anana by Metro's: online wedding invitations that open on your date",
  description: "anana is Metro's first app: online wedding invitations in eight designs and three languages. They open on the date you choose and close by themselves, from RM5 for one day.",
};

// The closing statement on anana's page: <strong> marks the words that turn to the accent colour as you scroll.
export const statement = {
  label: "Why anana",
  text: "Your guests get one link. It opens on the date you choose, shows the venue and the family to call, and <strong>closes by itself</strong> when the wedding is over.",
};

export const hero = {
  pill: "anana is live",
  pillMuted: "From RM5 for one day",
  h1: "Wedding invitations that open on your date",
  lead: "anana is Metro's first app. Pick one of eight designs, add your names, date, venue and photos, and share one link on WhatsApp or by QR code.",
  secondary: "See what goes into it",
  windowLabel: "anana's real home page: Your wedding invitation, beautifully online",
};

export const sample = {
  couple: "Adam & Hawa",
  event: "Wedding Reception",
  dateLong: "Saturday, 12 December 2026",
  dateShort: "12 · 12 · 2026",
  time: "11:00 to 16:00",
  venue: "Dewan Seri Kenanga",
  town: "Kuala Lumpur",
  message:
    "Together with our families, we warmly invite you to celebrate our wedding with us.",
};

// The editor's six steps, as anana names them, in the hero's list.
export const steps = [
  { initials: "1", name: "Couple & design", detail: "Floral", tone: 1, age: "Done" },
  { initials: "2", name: "Wedding details", detail: "12 December 2026, 11:00", tone: 3, age: "Done" },
  { initials: "3", name: "Venue", detail: "Dewan Seri Kenanga", tone: 4, age: "Done" },
  { initials: "4", name: "Photos", detail: "Up to seven photos", tone: 2, age: "Done" },
];

export const heroChat = {
  shareMessage: "Assalamualaikum, here is the invitation to our wedding on 12 December. We hope to see you there!",
  shareNote: "Adam & Hawa · WhatsApp",
  tool: "The invitation opens on 1 December at 00:00",
  summary: "Guests tap Open invitation and get directions to the venue. It closes by itself on 14 December.",
  summaryNote: "anana",
  actions: ["Share on WhatsApp", "QR code"],
};

// The eight designs, as anana lists them.
export const designs = [
  { name: "Minimalist", sub: "Clean type, neutral colours", tone: 1 },
  { name: "Floral", sub: "Soft pastel flowers", tone: 5 },
  { name: "Luxury", sub: "Dark card, gold accents", tone: 2 },
  { name: "Traditional", sub: "Maroon velvet and a tanjak", tone: 3 },
  { name: "Eternal Rings", sub: "Two rings of flowers on lilac", tone: 4 },
  { name: "Love Wreath", sub: "A heart of roses on cream", tone: 1 },
  { name: "Modern", sub: "Rising sun and pampas grass", tone: 3 },
  { name: "Botanical", sub: "Greenery, earthy colours", tone: 4 },
];

// Made-up family contacts for the sample invitation.
export const contacts = [
  { name: "Encik Ahmad", role: "Bride's father" },
  { name: "Puan Rosnah", role: "Groom's mother" },
];

export const appFrame = {
  h2: "Pick a design, and your invitation opens like a card",
  text: "Choose one of eight designs, fill in the names, the date and the venue, and add up to seven photos. Guests open the link, tap Open invitation, and get directions or WhatsApp your family from the card.",
  link: "See what goes into it",
  label: "anana's real editor with its eight designs and live preview, beside a phone showing the opened invitation with the Get Directions button",
  directions: "Get directions",
  contactsTitle: "Family contacts",
};

// Real screenshots of the live app (taken from its public sample preview, Adam & Hawa), in public/assets/anana.
export const shots = {
  home: { src: "assets/anana/home.webp", w: 1760, h: 1100, alt: "anana's home page: Your wedding invitation, beautifully online, with three sample cards" },
  editor: { src: "assets/anana/editor.webp", w: 1760, h: 1442, alt: "anana's editor, step 1 Couple and design, with the eight designs and a live preview of the card" },
  details: { src: "assets/anana/details.webp", w: 780, h: 900, alt: "The opened invitation: date, time, venue and the Get Directions button" },
  designs: { src: "assets/anana/designs.webp", w: 900, h: 767, alt: "The eight designs in anana's editor: Floral, Minimalist, Luxury, Traditional, Eternal Rings, Love Wreath, Modern and Botanical" },
  cards: [
    { src: "assets/anana/card-en.webp", alt: "The Floral card in English: Wedding Reception, Open invitation" },
    { src: "assets/anana/card-ms.webp", alt: "The Traditional card in Malay: Majlis Perkahwinan, Buka jemputan" },
    { src: "assets/anana/card-id.webp", alt: "The Floral card in Indonesian: Resepsi Pernikahan, Buka undangan" },
  ],
  pricing: { src: "assets/anana/pricing.webp", w: 1100, h: 440, alt: "anana's prices: RM5.00 for 1 day, RM15.00 for 30 days, up to 90 days" },
  linkPreview: { src: "assets/anana/link-preview.webp", w: 1200, h: 630, alt: "The picture a shared anana link shows in WhatsApp, in the Floral design" },
  thumb: { src: "assets/anana/card-thumb.webp", w: 420, h: 592, alt: "" },
};

export const features = {
  h2: "What goes into an anana invitation",
  cards: [
    {
      title: "Eight designs for your invitation",
      text: "Minimalist, Floral, Luxury, Traditional, Eternal Rings, Love Wreath, Modern or Botanical. Each carries your names, date, venue and photos.",
    },
    {
      title: "3 languages: English, Malay and Indonesian",
      text: "Every invitation has its own language for the words guests read, from the title down to the directions button.",
    },
    {
      title: "Online for 1 to 90 days, by itself",
      text: "It opens at 00:00 on the date you pick and closes by itself. One day costs RM5 and 30 days cost RM15.",
    },
    {
      title: "Share the invitation on WhatsApp or by QR code",
      text: "Send the link in a WhatsApp message and it shows a picture of your design, or print the QR code on paper cards for older relatives.",
    },
  ],
  designs: [
    { name: "Minimalist", sub: "Neutral colours, clean type", on: false },
    { name: "Floral", sub: "Soft pastel flowers", on: true },
    { name: "Luxury", sub: "Dark and gold accents", on: false },
    { name: "Traditional", sub: "Maroon velvet and a tanjak", on: false },
    { name: "Modern", sub: "Rising sun and pampas grass", on: false },
  ],
  languages: [
    { code: "EN", title: "Wedding Reception" },
    { code: "MS", title: "Majlis Perkahwinan" },
    { code: "ID", title: "Resepsi Pernikahan" },
  ],
  calendar: {
    month: "December",
    year: "2026",
    range: "Dec 1 – 14",
    events: [
      { day: "1", title: "Invitation opens", sub: "Guests can open the link from 00:00" },
      { day: "12", title: "Wedding Reception", sub: "11:00 at Dewan Seri Kenanga" },
      { day: "14", title: "Invitation closes", sub: "At 23:59, by itself" },
    ],
  },
  notes: [
    { title: "Shared on WhatsApp", time: "now", body: "Sent to the family group" },
    { title: "QR code downloaded", time: "6m", body: "PNG, ready to print" },
    { title: "Link copied", time: "12m", body: "Your invitation's guest link" },
  ],
};
