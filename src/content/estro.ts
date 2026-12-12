// Estro's page (src/pages/estro.astro), laid out like the other projects' (src/components/ProjectPage.astro),
// with every feature on /estro-website. Estro is Metro's own vinyl record shop, in development. The
// screenshots are of the shop itself (its sample records and sample sellers), in public/assets/estro.
// Estro has an admin behind the shop, but like the other ERPs it stays off the site for now, so there is
// no erp part here.

import type { Feature } from "../components/project";

export const page = {
  title: "Estro by Metro's: an online vinyl record shop, in development",
  description:
    "Estro is Metro's online shop for new and used vinyl records, based in Malaysia, for buyers across Southeast Asia. Members can sell their own records on it too, and Estron, a chat helper, answers questions on every page.",
};

export const hero = {
  pill: "Our own product",
  pillMuted: "In development",
  h1: "Estro, an online shop for vinyl records",
  lead: "Estro sells new and used vinyl records from Malaysia to buyers across Southeast Asia. Members can sell their own records on it too, and Estron, a chat helper, answers questions on every page.",
  primary: "Build one like this",
  secondary: "See what's inside",
  windowLabel: "Estro's home page: Sheila Majid's Legenda on red vinyl, at RM 219",
};

// The three things a business gets, at a glance.
export const pack = {
  label: "What you get",
  h2: "A record shop, a market for members, and a helper on every page",
  items: [
    { icon: "shop", title: "A shop made for records", text: "Records by format and artist, two grades on every used copy, prices in seven currencies and points on every order." },
    { icon: "pin", title: "A market for members", text: "Members apply to sell, list their records once approved, and meet buyers to be paid in cash. The team checks every listing first." },
    { icon: "chat", title: "Estron, a helper on every page", text: "A chat that answers about the records in stock, shipping, returns, grading, points and selling, from the shop's own facts." },
  ],
};

export const website = {
  label: "For record buyers and sellers",
  h2: "The shop buyers and sellers see",
  lead: "Where buyers find, check and pay for records, and where members sell their own.",
  features: [
    {
      title: "Featured records on the home page",
      text: "The home page opens on a slider of featured records, each with its cover, a line about it, its price and a Buy now button.",
      gain: "New records get the front page, one tap away from the cart.",
      shot: "home", alt: "Estro's home page: Sheila Majid's Legenda on red vinyl, RM 219, with Buy now",
    },
    {
      title: "Records by format",
      text: "Records sorted by format: LP, 2xLP, 7-inch, 12-inch and box sets. Each listing names its format, speed, label, catalogue number and pressing.",
      gain: "Collectors find the exact pressing they're after.",
      shot: "music", alt: "Records by format: LP, 2xLP, 7-inch, 12-inch and box set, beside a photo of a record shop's shelves",
    },
    {
      title: "Every used copy graded twice",
      text: "Each used copy has its own photos and two Goldmine grades, one for the record and one for the sleeve, with a note on anything we saw or heard. The page also shows the points the record earns.",
      gain: "Buyers know the condition of the copy before they pay.",
      shot: "record", alt: "Tatsuro Yamashita's For You, used, NM / VG+, RM 329, with its record and sleeve grades",
    },
    {
      title: "How the grading works",
      text: "A page that explains each step: the record looked at under a bright lamp, played on our own turntable, the sleeve graded on its own, and every used copy photographed.",
      gain: "Buyers can see how the grades are made, so they trust them.",
      shot: "grading", alt: "How we grade used records: look, listen, the sleeve, the note and photographs",
    },
    {
      title: "Made for phones",
      text: "Every page works on a phone, with search and the cart at the top and the record's price and Add to cart right under its cover.",
      gain: "Buyers shop from the phone already in their hand.",
      shot: "record-phone", alt: "Sheila Majid's Legenda on a phone: the cover and red vinyl, RM 219 and Add to cart", phone: true,
    },
    {
      title: "Estro Points on every record",
      text: "One point for every RM 1 spent, added once the order is paid and the return window has closed, and 100 points take RM 5 off. There are bonus points for signing up, a first order and a friend's first order, and three tiers by what a member spends in 12 months.",
      gain: "Customers have a reason to come back, and to bring their friends.",
      shot: "points", alt: "Estro Points: bonus points for an account, a first order and a friend's order, and the Listener, Collector and Crate Digger tiers",
    },
    {
      title: "Prices in seven currencies, paid by bank transfer",
      text: "Each price is set by hand in the buyer's own currency: MYR, SGD, THB, IDR, PHP, VND or BND, never converted at checkout. Buyers pay by bank transfer within 3 days, and an unpaid order cancels itself so the records go back on sale.",
      gain: "Buyers see a sensible price in their own money, and no record is held by an order nobody pays.",
      shot: "faq", alt: "Questions about buying from Estro: how to pay, bank transfer within 3 days, and which currency",
    },
    {
      title: "Records from members",
      text: "From sellers lists records that Estro members sell themselves. Buyers search by artist, title or label and filter by area and format. They meet the seller and pay in cash, and Estro doesn't handle the money.",
      gain: "The shop offers far more records than it keeps in stock itself.",
      shot: "market", alt: "From sellers: search, area, format and sort, above members' records with their grades",
    },
    {
      title: "A page for each member's record",
      text: "Each member's record has its photos, both grades, a note, the seller's profile and short previews of the album from Apple Music. Signed-in members message the seller from the page.",
      gain: "Buyers hear the album and ask their questions before they meet.",
      shot: "listing-phone", alt: "John Coltrane's Blue Train from a member on a phone: red vinyl, VG+ / VG, RM 180", phone: true,
    },
    {
      title: "Members apply to sell",
      text: "Members apply with their details and documents. Once the team approves them, they add records with photos, grades and a price, and each listing goes live after the team checks it.",
      gain: "Only approved sellers list records, and every listing is checked.",
      shot: "sell", alt: "Sell your records on Estro: apply, get approved, add a record, and the team checks the listing",
    },
    {
      title: "Estron, the shop's chat helper",
      text: "An Ask Estron button on every page opens a chat about the records in stock, shipping, returns, grading, points and selling. It answers only from the shop's own records and policies, shows records as cards with their cover, grade and price, and doesn't keep the chat.",
      gain: "Customers get answers at any hour. Estron runs on the shop's own computer, so there are no fees.",
      shot: "estron", alt: "Estron on a phone, answering Any jazz records? with three records: Kind of Blue, Waltz for Debby and Head Hunters", phone: true,
    },
    {
      title: "Artists in the crates",
      text: "Every artist with a record in stock, from A to Z, each one linking to their records.",
      gain: "Fans go straight to the artists they follow.",
      shot: "artists", alt: "Artists in the crates: Fleetwood Mac, Tatsuro Yamashita, Miles Davis, Herbie Hancock, Bill Evans Trio, Sade and Sheila Majid",
    },
  ] as Feature[],
};

// The closing statement: <strong> marks the words that turn to the accent colour as you scroll.
export const statement = {
  label: "Why it works",
  text: "Estro sells its own records and its members' records from one shop. <strong>Every used copy is graded twice</strong>, every member's listing is checked, and Estron answers buyers' questions at any hour.",
  cta: "Build one like this",
};
