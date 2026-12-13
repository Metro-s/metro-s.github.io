// All of Metro's own words live in this file, so you can change text without touching layout code.
// The words about the newest live product (the hero, the product section and its features) live in
// that product's showcase folder instead: src/showcase/<product id>/content.ts.

import { erpText, jualTanahText, SHOW_JUALTANAH } from "./flags";

export const ANANA_URL = "https://anana.wedding-card-generator.workers.dev/";
export const ESTRO_URL = "https://estro.tailbfda78.ts.net/";

// The form opens the visitor's email app with this address.
// When you have a Formspree form, put its address in FORM_ENDPOINT (e.g. "https://formspree.io/f/abcd1234").
export const CONTACT_EMAIL = "metrosworkwithyou@gmail.com";
export const FORM_ENDPOINT = "";

export const site = {
  name: "Metro's",
  title: "Metro's: an ICT company that builds web apps, systems and websites, for itself and for others",
  description:
    jualTanahText(erpText("Metro's is an ICT company founded in 2026. We build web apps, systems and websites, our own and for other businesses. Our own apps, such as anana, a wedding card generator, and Jual Tanah, a land marketplace, are in development. Heritage.Clo, an online clothing shop with its own ERP, was our first partner project.", "Metro's is an ICT company founded in 2026. We build web apps, systems and websites, our own and for other businesses. Our own apps, such as anana, a wedding card generator, and Jual Tanah, a land marketplace, are in development. Heritage.Clo, an online clothing shop, was our first partner project."), "Metro's is an ICT company founded in 2026. We build web apps, systems and websites, our own and for other businesses. Our own apps, such as anana, a wedding card generator, are in development. Heritage.Clo, an online clothing shop, was our first partner project."),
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
  locked?: boolean; // keeps its place on the site, but with no name, picture or link
};

// Where a product's name links to: its own page, or the products page until it has one.
export const pageOf = (p: Product) => p.page ?? "/products";

const everyProduct: Product[] = [
  {
    id: "estro",
    name: "Estro",
    status: "live",
    line: "Vinyl record shop",
    text: "An online shop for new and used vinyl records, based in Malaysia, for buyers across Southeast Asia.",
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
    text: "A wedding card generator with eight designs and three languages.",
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

// What stands in Jual Tanah's place until it is launched (SHOW_JUALTANAH in flags.ts). Its own id, so the
// name is not in the page's source or address bar either.
const lockedProject: Product = {
  id: "new-project",
  name: "New project",
  status: "soon",
  line: "Coming soon",
  text: "Something new from Metro's. We will share it when it is ready.",
  locked: true,
};
export const products: Product[] = SHOW_JUALTANAH ? everyProduct : everyProduct.map((p) => (p.id === "jual-tanah" ? lockedProject : p));

// "live" and "demo" both read "In development" for now: none of our own apps is announced as finished.
export const statusLabel = { live: "In development", delivered: "Partner project", demo: "In development", soon: "Coming soon", idea: "Something new is brewing" };
// The apps whose label reads "In development", so that they all get the same colour.
export const inDevelopment = (p: Product) => p.status === "live" || p.status === "demo";

// Products people can see working today: our own live apps and the partner projects we have delivered.
export const isReady = (p: Product) => p.status === "live" || p.status === "delivered";

export const nav = {
  products: "Products",
  menuLive: "Our work",
  menuNext: "Also in development",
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
  h1: "We build web apps, systems and websites",
  lead: jualTanahText(erpText("Metro's is an ICT company founded in 2026. We build for ourselves and for other businesses. Our own apps are in development: Estro, a vinyl record shop; anana, a wedding card generator; Jual Tanah, a land marketplace; and PHYLLA, digital wedding invitations. Heritage.Clo, an online clothing shop with its own ERP, was the first one we built for someone else.", "Metro's is an ICT company founded in 2026. We build for ourselves and for other businesses. Our own apps are in development: Estro, a vinyl record shop; anana, a wedding card generator; Jual Tanah, a land marketplace; and PHYLLA, digital wedding invitations. Heritage.Clo, an online clothing shop, was the first one we built for someone else."), "Metro's is an ICT company founded in 2026. We build for ourselves and for other businesses. Our own apps are in development: Estro, a vinyl record shop; anana, a wedding card generator; PHYLLA, digital wedding invitations; and a new project coming soon. Heritage.Clo, an online clothing shop, was the first one we built for someone else."),
  primary: "See our products",
  secondary: "Get in touch",
  windowLabel: "The Metro's logo, drawn by hand, on a painted green landscape",
};

export const productsSection = {
  title: jualTanahText("Products from Metro's: Estro, anana, Heritage.Clo, Jual Tanah and PHYLLA", "Products from Metro's: Estro, anana, Heritage.Clo, PHYLLA and a new project"),
  description: jualTanahText(erpText("Everything Metro's has built so far. Four of our own apps are in development: Estro, a vinyl record shop; anana, a wedding card generator; Jual Tanah, a land marketplace; and PHYLLA, digital wedding invitations. Heritage.Clo, a clothing shop with its own ERP, was built with a partner.", "Everything Metro's has built so far. Four of our own apps are in development: Estro, a vinyl record shop; anana, a wedding card generator; Jual Tanah, a land marketplace; and PHYLLA, digital wedding invitations. Heritage.Clo, a clothing shop, was built with a partner."), "Everything Metro's has built so far. Four of our own apps are in development: Estro, a vinyl record shop; anana, a wedding card generator; PHYLLA, digital wedding invitations; and a new project coming soon. Heritage.Clo, a clothing shop, was built with a partner."),
  h1: "Apps from Metro's, one problem each",
  lead: jualTanahText(erpText("Estro, anana, Jual Tanah and PHYLLA are our own apps, all in development, and Jual Tanah and PHYLLA each have their own ERP. Heritage.Clo, a clothing shop with its own ERP, was our first partner project. We can build one like any of them for your business, to buy or to rent by the month.", "Estro, a vinyl record shop, anana, a wedding card generator, Jual Tanah, a land marketplace, and PHYLLA, digital wedding invitations, are our own apps, all in development. Heritage.Clo, a clothing shop, was our first partner project. We can build one like any of them for your business, to buy or to rent by the month."), "Estro, a vinyl record shop, anana, a wedding card generator, and PHYLLA, digital wedding invitations, are our own apps, all in development, and a new project is coming soon. Heritage.Clo, a clothing shop, was our first partner project. We can build one like any of them for your business, to buy or to rent by the month."),
  heads: { anana: "anana, the wedding card generator", "heritage-clo": erpText("Heritage.Clo, the clothing shop and ERP", "Heritage.Clo, the clothing shop"), estro: "Estro, the vinyl record shop", "jual-tanah": erpText("Jual Tanah, the land marketplace and ERP", "Jual Tanah, the land marketplace"), phylla: erpText("PHYLLA, the wedding invitations and ERP", "PHYLLA, the wedding invitations") } as Record<string, string>,
  third: { label: "Metro's third app", text: "A third idea is in the works. <strong>We will name it</strong> when there is something to show." },
};

export const about = {
  label: "About Metro's",
  // <strong> marks the words that turn to the accent colour as you scroll.
  statement:
    "Metro's started in 2026. We build web apps, systems and websites for ourselves and <strong>for other businesses</strong>, and we keep them running after launch. anana was our first app, and Heritage.Clo was the first one we built for someone else.",
  work: [
    { icon: "apps", title: "Our own apps", text: jualTanahText("We build our own apps, each one for a single problem. Estro, anana, Jual Tanah and PHYLLA are all in development.", "We build our own apps, each one for a single problem. Estro, anana and PHYLLA are in development, and a new project is coming soon.") },
    { icon: "client", title: "Work for other businesses", text: erpText("We build websites, web apps and systems, ERPs included, for clients and partners, to buy outright or rent by the month. Heritage.Clo, a clothing shop with its own ERP, was the first.", "We build websites, web apps and systems for clients and partners, to buy outright or rent by the month. Heritage.Clo, a clothing shop, was the first.") },
    { icon: "run", title: "Running the apps we launch", text: "After launch we host our apps, fix what breaks and keep them up to date." },
  ],
};

// How a client gets a system like the ones on the project pages: bought outright, or rented by the month.
// Shown on every project page and the home page. No prices here: each system is priced for its client.
// "Like this? Get one like it": a client doesn't buy our app, they get one built like it for their own
// business, then buy it or rent it by the month. On a project page the words name the project.
export const offer = {
  label: "One like this, for your business",
  h2: (name?: string) => (name ? `Like ${name}? Get one like it, yours to buy or rent` : "Get one like ours for your business, to buy or to rent"),
  lead: (name?: string) =>
    `We build ${name ? "one like it" : "it"} for your business, in your brand and with the features you need. Then you buy it outright or rent it by the month.`,
  items: [
    {
      icon: "key",
      title: "Buy yours",
      text: "You pay once for the build and the system is yours. We can keep hosting and looking after it if you want.",
      points: ["One price, paid once", "The system is yours", "Hosting and care from us, if you want it"],
    },
    {
      icon: "calendar",
      title: "Rent yours",
      text: "You pay by the month, so there is much less to pay up front and you can start sooner. For as long as you rent, we host the system and keep it fixed and up to date.",
      points: ["Less to pay up front", "Hosting, fixes and updates included", "New improvements as we make them"],
    },
  ],
  cta: "Ask us for a price",
  ctaHref: "/?topic=rent#contact-form",
};

export const contact = {
  h2: "Write to Metro's",
  text: "Tell us what you have in mind, whether it's a system to buy or rent, a partnership, a job or a press question. We answer by email.",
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
  direct: "Or write to us directly:",
  submit: "Send your message",
  sent: "Your message is on its way. We answer by email.",
  note: "Sending opens your email app with your message ready to go.",
};

export const closing = {
  h2: "Apps from Metro's",
  lede: "An ICT company building web apps, systems and websites, for ourselves and for others.",
  productsTitle: "Products",
  companyTitle: "Metro's",
  companyLinks: [
    { label: "About", href: "/#about" },
    { label: "Products", href: "/products" },
    { label: "Write to us", href: "/#contact-form" },
  ],
  copyright: "© 2026 Metro's · METROS WORLD, 202603325896 (003916023-D)",
};
