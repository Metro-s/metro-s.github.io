// Estro's page (src/pages/estro.astro). Estro is open: every line says what the live shop does today.
// Card payments through Stripe are built but not yet switched on in the live shop, so the page says
// bank transfer now and cards next; change that card when they are switched on.

export const page = {
  title: "Estro by Metro's: an online vinyl record shop, in development",
  description: "Estro is Metro's second app: an online shop for new and used vinyl records, based in Malaysia and selling across Southeast Asia. In development.",
};

export const hero = {
  pill: "In development",
  pillMuted: "Metro's second app",
  h1: "Estro, an online shop for vinyl records",
  lead: "Estro sells new and used records from Malaysia to customers across Southeast Asia. Every record is bought by hand, from crate digging, collectors and distributors.",
  primary: "Build one like this",
  url: "/#contact-form",
  secondary: "See every product",
  windowLabel: "The seven countries Estro sells to, each with its own currency",
};

export const regions = {
  title: "Where Estro sells",
  meta: "7 countries",
  list: [
    { code: "MY", name: "Malaysia", currency: "MYR" },
    { code: "SG", name: "Singapore", currency: "SGD" },
    { code: "TH", name: "Thailand", currency: "THB" },
    { code: "ID", name: "Indonesia", currency: "IDR" },
    { code: "PH", name: "Philippines", currency: "PHP" },
    { code: "VN", name: "Vietnam", currency: "VND" },
    { code: "BN", name: "Brunei", currency: "BND" },
  ],
};

export const features = {
  h2: "What Estro offers record buyers",
  cards: [
    {
      title: "Used records graded twice",
      text: "Each used copy gets its own photos and two grades on the Goldmine scale, one for the record and one for the sleeve.",
      panel: { title: "Goldmine grades", meta: "Media and sleeve", rows: [["M", "Mint"], ["NM", "Near Mint"], ["VG+", "Very Good Plus"], ["VG", "Very Good"], ["G+", "Good Plus"]] },
    },
    {
      title: "Prices in your own currency",
      text: "Each country gets prices set in its own currency, rounded to sensible numbers instead of converted live.",
      panel: { title: "Currencies", meta: "Set by hand", rows: [["MYR", "Malaysia"], ["SGD", "Singapore"], ["THB", "Thailand"], ["IDR", "Indonesia"], ["PHP", "Philippines"]] },
    },
    {
      title: "Pay by bank transfer, cards next",
      text: "Pay by bank transfer within 3 days of ordering: the order waits until the money arrives, then it is packed. Cards and wallets through Stripe are coming next.",
      panel: { title: "At checkout", meta: "Now and next", rows: [["Now", "Bank transfer, 3 days to pay"], ["Next", "Cards"], ["Next", "Apple Pay and Google Pay"], ["Next", "FPX and GrabPay"]] },
    },
    {
      title: "Estro Points on every order",
      text: "Customers earn a point for every RM 1 they spend and take points off the price of the next order. Points last 12 months.",
      panel: { title: "Estro Points", meta: "Earn and spend", rows: [["+", "A paid order, 1 point per RM 1"], ["+", "A new account"], ["+", "Your first order"], ["+", "A friend's first paid order"], ["−", "100 points take RM 5 off"]] },
    },
  ],
};
