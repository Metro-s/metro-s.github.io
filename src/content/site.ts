// All of Metro's own words live in this file, so you can change text without touching layout code.
// The words about the newest live product (the hero, the product section and its features) live in
// that product's showcase folder instead: src/showcase/<product id>/content.ts.

import { erpText } from "./flags";

export const ANANA_URL = "https://anana.wedding-card-generator.workers.dev/";
export const ESTRO_URL = "https://estro.tailbfda78.ts.net/";

// Stand-in until you give us a real address: the form opens the visitor's email app with this address.
// When you have a Formspree form, put its address in FORM_ENDPOINT (e.g. "https://formspree.io/f/abcd1234").
export const CONTACT_EMAIL = "hello@metros.example";
export const FORM_ENDPOINT = "";

export const site = {
  name: "Metro's",
  title: "Metro's: an ICT company that designs, builds and runs apps, for itself and its partners",
  description:
    erpText("Metro's is an ICT company founded in 2026. We make our own apps, such as anana, a wedding card generator, and Jual Tanah, a land marketplace, and build for partners, such as Heritage.Clo, an online clothing shop with its own ERP.", "Metro's is an ICT company founded in 2026. We make our own apps, such as anana, a wedding card generator, and Jual Tanah, a land marketplace, and build for partners, such as Heritage.Clo, an online clothing shop."),
  url: "https://metro-s.github.io/",
};

// ---- Every product, newest launch first.
// status: "live" (out now), "delivered" (a partner project we built and handed over), "demo" (our own, built
// and working as a demo, not launched yet), "soon" (in development) or "idea" (not named yet).
// When a product launches:
//   1. set its status to "live", give it a url, and move it to the top of this list;
//   2. make its showcase: copy the folder src/showcase/anana to src/showcase/<its id> and change the words
//      and screens inside, then add it to the list in src/showcase/index.ts.
// The page then shows it in the hero, the product section and the features. Until step 2 is done the
// page keeps showing the last product that has a showcase.
export type Product = {
  id: string;
  name: string;
  status: "live" | "delivered" | "demo" | "soon" | "idea";
  line: string; // a few words, for the menu
  text: string; // a sentence, for the product cards
  url?: string;
  action?: string; // the button that opens it, e.g. "Try anana"
  link?: string; // the link on its card
  page?: string; // its own page on this site, e.g. "/anana" (the file src/pages/anana.astro)
};

// Where a product's name links to: its own page, or the products page until it has one.
export const pageOf = (p: Product) => p.page ?? "/products";

export const products: Product[] = [
  {
    id: "estro",
    name: "Estro",
    status: "live",
    line: "Vinyl record shop",
    text: "An online shop for new and used vinyl records, open now, based in Malaysia and shipping across Southeast Asia.",
    url: ESTRO_URL,
    action: "Visit Estro",
    link: "See Estro",
    page: "/estro",
  },
  {
    id: "anana",
    name: "anana",
    status: "live",
    line: "Wedding card generator",
    text: "A wedding card generator with eight designs and three languages, live now.",
    url: ANANA_URL,
    action: "Try anana",
    link: "See anana",
    page: "/anana",
  },
  {
    id: "heritage-clo",
    name: "Heritage.Clo",
    status: "delivered",
    line: erpText("Clothing shop and ERP", "Online clothing shop"),
    text: erpText("An online clothing shop with a custom shirt designer, and a private ERP where the team runs orders, stock and the website, built together with the brand.", "An online clothing shop with a custom shirt designer, built together with the brand."),
    link: "See what's inside",
    page: "/heritage-clo",
  },
  {
    id: "jual-tanah",
    name: "Jual Tanah",
    status: "demo",
    line: erpText("Land marketplace and ERP", "Land marketplace"),
    text: erpText("A marketplace for land in Malaysia, with document checks, a map, an experts marketplace and land tools, and an ERP that runs the whole website.", "A marketplace for land in Malaysia, with document checks, a map, an experts marketplace and land tools."),
    link: "See what's inside",
    page: "/jual-tanah",
  },
  {
    id: "phylla",
    name: "PHYLLA",
    status: "demo",
    line: erpText("Wedding invitations and ERP", "Wedding invitations"),
    text: erpText("Premium digital wedding invitations: couples pick a design and share one link, guests RSVP and leave wishes, and an ERP runs the designs, designers and orders.", "Premium digital wedding invitations: couples pick a design and share one link, and guests RSVP and leave wishes."),
    link: "See what's inside",
    page: "/phylla",
  },
];

export const statusLabel = { live: "Live", delivered: "Partner project", demo: "Working demo", soon: "Coming soon", idea: "Something new is brewing" };

// Products people can see working today: our own live apps and the partner projects we have delivered.
export const isReady = (p: Product) => p.status === "live" || p.status === "delivered";

export const nav = {
  products: "Products",
  menuLive: "Ready now",
  menuNext: "On the way",
  links: [
    { label: "About", href: "/#about" },
    { label: "Contact", href: "/#contact-form" },
  ],
  theme: { label: "Colour theme", system: "System", light: "Light", dark: "Dark" },
};

// The home page is about Metro's itself; each product has its own page (src/pages/<id>.astro).
export const hero = {
  pill: "Founded in 2026",
  pillMuted: "An ICT company",
  h1: "We design, build and run apps",
  lead: erpText("Metro's is an ICT company founded in 2026. anana, our wedding card generator, and Estro, our vinyl record shop, are live. Heritage.Clo, an online clothing shop with its own ERP, is our first partner project. Jual Tanah, a land marketplace, and PHYLLA, digital wedding invitations, are working demos.", "Metro's is an ICT company founded in 2026. anana, our wedding card generator, and Estro, our vinyl record shop, are live. Heritage.Clo, an online clothing shop, is our first partner project. Jual Tanah, a land marketplace, and PHYLLA, digital wedding invitations, are working demos."),
  primary: "See our products",
  secondary: "Get in touch",
  windowLabel: "The Metro's logo, drawn by hand, on a painted green landscape",
};

export const productsSection = {
  title: "Products from Metro's: Estro, anana, Heritage.Clo, Jual Tanah and PHYLLA",
  description: erpText("Every app Metro's makes: Estro, an online vinyl record shop, and anana, a wedding card generator, both live now; Heritage.Clo, a clothing shop with its own ERP, built with a partner; and Jual Tanah, a land marketplace, and PHYLLA, digital wedding invitations, both working demos.", "Every app Metro's makes: Estro, an online vinyl record shop, and anana, a wedding card generator, both live now; Heritage.Clo, a clothing shop, built with a partner; and Jual Tanah, a land marketplace, and PHYLLA, digital wedding invitations, both working demos."),
  h1: "Apps from Metro's, one problem each",
  lead: erpText("Estro, an online vinyl record shop, is open now. anana, a wedding card generator, is live from RM5 for one day. Heritage.Clo, a clothing shop with its own ERP, is our first partner project. Jual Tanah and PHYLLA, each with its own ERP, are working demos. We build any of them for your business, to buy or to rent by the month.", "Estro, an online vinyl record shop, is open now. anana, a wedding card generator, is live from RM5 for one day. Heritage.Clo, a clothing shop, is our first partner project. Jual Tanah, a land marketplace, and PHYLLA, digital wedding invitations, are working demos. We build any of them for your business, to buy or to rent by the month."),
  heads: { anana: "anana, the wedding card generator", "heritage-clo": erpText("Heritage.Clo, the clothing shop and ERP", "Heritage.Clo, the clothing shop"), estro: "Estro, the vinyl record shop", "jual-tanah": erpText("Jual Tanah, the land marketplace and ERP", "Jual Tanah, the land marketplace"), phylla: erpText("PHYLLA, the wedding invitations and ERP", "PHYLLA, the wedding invitations") } as Record<string, string>,
  third: { label: "Metro's third app", text: "A third idea is in the works. <strong>We will name it</strong> when there is something to show." },
};

export const about = {
  label: "About Metro's",
  // <strong> marks the words that turn to the accent colour as you scroll.
  statement:
    "Metro's is an ICT company that started in 2026. We design, build and run apps, our own and our partners'. anana came first, Heritage.Clo was <strong>our first partner project</strong>, Estro, our vinyl record shop, is open now, and Jual Tanah and PHYLLA are working demos.",
  work: [
    { icon: "apps", title: "Our own apps", text: "We design and build apps of our own, one problem at a time. anana came first, then Estro, a vinyl record shop; Jual Tanah, a land marketplace, and PHYLLA, wedding invitations, are next." },
    { icon: "client", title: "Apps for clients", text: erpText("We also build for clients and partners: websites with their own ERP, web apps and digital tools. Buy one outright, or rent it by the month. Heritage.Clo, a clothing shop with its own ERP, was our first.", "We also build for clients and partners: websites, web apps and digital tools. Buy one outright, or rent it by the month. Heritage.Clo, a clothing shop, was our first.") },
    { icon: "run", title: "Running the apps we launch", text: "We run what we launch: hosting, fixes and updates." },
  ],
};

// How a client gets a system like the ones on the project pages: bought outright, or rented by the month.
// Shown on every project page and the home page. No prices here: each system is priced for its client.
// "Like this? Get one like it": a client doesn't buy our app, they get one built like it for their own
// business, then buy it or rent it by the month. On a project page the words name the project.
export const offer = {
  label: "One like this, for your business",
  h2: (name?: string) => (name ? `Like ${name}? Get one like it, yours to buy or rent` : "Like what we build? Get one like it, yours to buy or rent"),
  lead: (name?: string) =>
    `We build ${name ? "one like it" : "it"} for your business, with your brand, your words and the features you need. Then you choose how to have it: buy it outright, or rent it by the month.`,
  items: [
    {
      icon: "key",
      title: "Buy yours",
      text: "Pay once for the build, and the system is yours to run. If you like, we keep hosting and looking after it for you.",
      points: ["One price for the build", "Your brand, your words, your features", "Hosting and care from us, if you want it"],
    },
    {
      icon: "calendar",
      title: "Rent yours",
      text: "Pay by the month and start sooner, with much less to pay up front. We build it, host it, keep it running, fix it and update it for as long as you rent.",
      points: ["Less to pay up front", "Hosting, fixes and updates included", "A system that keeps improving"],
    },
  ],
  cta: "Ask us for a price",
  ctaHref: "/?topic=rent#contact-form",
};

export const contact = {
  h2: "Write to Metro's",
  text: "A system to buy or rent, a partnership, hiring or press: tell us what you have in mind and we answer by email.",
  fields: {
    name: "Your name",
    nameError: "Write the name we should answer to.",
    email: "Email",
    emailError: "Write an email address with an @, like name@example.com.",
    topic: "What it is about",
    topics: ["Partnerships", "Client work", "Renting a system", "Hiring", "Press"],
    message: "Message",
    messageError: "Write a few words so we know how to help.",
  },
  submit: "Send your message",
  sent: "Your message is on its way. We answer by email.",
  note: "Sending opens your email app with your message ready to go.",
};

export const closing = {
  h2: "Apps from Metro's",
  lede: "An ICT company building apps, our own and our partners'.",
  productsTitle: "Products",
  companyTitle: "Metro's",
  companyLinks: [
    { label: "About", href: "/#about" },
    { label: "Products", href: "/products" },
    { label: "Write to us", href: "/#contact-form" },
  ],
  copyright: "© 2026 Metro's",
};
