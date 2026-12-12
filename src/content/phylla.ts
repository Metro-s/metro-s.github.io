// PHYLLA's page (src/pages/phylla.astro): Metro's premium digital wedding invitation platform, with an
// ERP behind it. Written, like Heritage.Clo's page, for a business owner deciding whether they want one
// like it: each feature says what it does in plain words, then what the business gets from it.
// The screenshots are of the working demo (its sample couples and designs), in public/assets/phylla.
// The website is in Malay first, so its screenshots are too; visitors switch to English in one tap.

import type { Feature } from "../components/project";
import { erpText } from "./flags";

export const page = {
  title: erpText("PHYLLA by Metro's: premium digital wedding invitations, with their own ERP", "PHYLLA by Metro's: premium digital wedding invitations"),
  description:
    erpText("PHYLLA is Metro's platform for premium digital wedding invitations: couples pick a design, fill in their day and share one link, guests RSVP and leave wishes, and the team runs designs, orders, designers and royalties from a private ERP.", "PHYLLA is Metro's platform for premium digital wedding invitations: couples pick a design, fill in their day and share one link, and guests open it, RSVP and leave their wishes."),
};

export const hero = {
  pill: "Our own product",
  pillMuted: "In development",
  h1: erpText("PHYLLA, digital wedding cards with their own ERP", "PHYLLA, premium digital wedding cards"),
  lead: erpText("PHYLLA sells premium digital wedding invitations. Couples pick a design, fill in their day and send one link, and guests open it, RSVP and leave their wishes. The team and its designers run everything from a private ERP.", "PHYLLA sells premium digital wedding invitations. Couples pick a design, fill in their day and send one link, and guests open it, RSVP and leave their wishes."),
  primary: "Build one like this",
  secondary: "See what's inside",
  windowLabel: "PHYLLA's home page: Jemputan yang seistimewa hari bahagia anda, with a branch of roses",
};

// The three things a business gets, at a glance.
export const pack = {
  label: "What you get",
  h2: erpText("A shop, the invitations, and an ERP behind both", "A shop, and invitations guests remember"),
  items: [
    { icon: "shop", title: "A website couples buy from", text: "Designs to browse, live samples, packages and checkout, then an editor for their own invitation. In Malay and English." },
    { icon: "heart", title: "Invitations guests remember", text: "A cover that opens, the couple, the events, a countdown, RSVP and wishes, on one link made for phones." },
    { erp: true, icon: "erp", title: "An ERP your team runs it from", text: "Designs, invitations, orders, prices, designers and their royalties, the website's colours and every setting, behind one login." },
    { noErp: true, icon: "pen", title: "An editor for the couple", text: "Couples fill in their names, events, story and gallery, choose their address, and share a link with each guest's name." },
  ],
};

export const website = {
  label: "For couples and their guests",
  h2: "The website couples and guests see",
  lead: "Where couples choose and make their invitation, and where their guests open it, RSVP and leave their wishes.",
  features: [
    {
      title: "A home page with its own style",
      text: "An editorial home page with roses drawn in the site's own colours, three simple steps, and a switch between Malay and English that remembers the visitor's choice.",
      gain: "Couples see a premium product from the first screen, and buy in the language they're comfortable in.",
      shot: "home", alt: "PHYLLA's home page: Jemputan yang seistimewa hari bahagia anda, with a branch of roses",
    },
    {
      title: "A catalogue of designs",
      text: "Every design with its own preview, filtered by category and style: floral, botanical, elegant, minimal, romantic and more.",
      gain: "Couples find a design that feels like them in a minute.",
      shot: "themes", alt: "Pick your design: category and style filters above design previews",
    },
    {
      title: "Designs, packages and add-ons",
      text: "Each design shows its price, the packages for how long the invitation stays online, and add-ons such as background music and help filling it in.",
      gain: "Couples choose what they need, and the extras add to every order.",
      shot: "theme", alt: "The Seri Bayu design at RM 129, with packages for three, six and twelve months online",
    },
    {
      title: "A live sample of every design",
      text: "Couples open any design as a working invitation before they pay, moving flowers and all.",
      gain: "Couples know exactly what they're buying, so they buy with confidence.",
      shot: "sample", alt: "The Seri Bayu sample on a phone: roses and leaves around a gold arch with Hana & Irfan", phone: true,
    },
    {
      title: "A cover with each guest's name",
      text: "The invitation opens on a cover with the couple's names, and the name of the guest it was sent to. Music starts when the guest taps Open.",
      gain: "Every guest feels personally invited, without the couple making a card for each.",
      shot: "cover", alt: "Aisyah & Hakim's invitation cover on a phone, addressed to Encik Rahman, with an Open button", phone: true,
    },
    {
      title: "The day, the place and a countdown",
      text: "Each event with its date, time and place, a link to the map, and a countdown to the day. Couples choose which sections to show.",
      gain: "Guests know where to go and when, and the couple answers fewer questions.",
      shot: "events", alt: "The events and countdown on a phone: Akad Nikah on 20 March 2027 at the mosque, and the days left", phone: true,
    },
    {
      title: "RSVP in one tap",
      text: "Guests say whether they're coming, how many are coming and leave a phone number. Couples see every answer in their account.",
      gain: "Couples know how many guests to cater for, without phoning everyone.",
      shot: "rsvp", alt: "The RSVP form on a phone: name, coming or not, number of guests and phone number", phone: true,
    },
    {
      title: "A wall of wishes",
      text: "Guests leave their wishes and prayers for the couple. Couples can hide any wish they don't want shown.",
      gain: "A keepsake the couple will look back on long after the day.",
      shot: "wishes", alt: "Wishes from guests on a phone, under a form to write one", phone: true,
    },
    {
      title: "An editor for the couple",
      text: "Couples fill in their names, events, story, gallery and gift details, choose the address and publish. They share links with each guest's name, by copying them or straight to WhatsApp.",
      gain: "Couples do it themselves in an evening, and your team doesn't have to.",
      shot: "editor", alt: "The couple's editor: a share box for a guest's name with Copy and WhatsApp, and the sections to show",
    },
    {
      title: "Music and the guest list",
      text: "Keep the design's music, pick from the library, upload an MP3 or turn it off. Every RSVP is listed with how many are coming.",
      gain: "One place for the couple to finish the invitation and follow the replies.",
      shot: "music", alt: "The RSVP, closing and music settings above the list of RSVPs",
    },
    {
      title: "Designs made to order",
      text: "Couples who want something unique send a brief and reference images, get a quote, pay and approve the finished design or ask for changes.",
      gain: "A premium service at a premium price, running through the same system.",
      shot: "custom-request", alt: "The form to ask for a design made to order: a title, a brief and the wedding date",
    },
    {
      title: "Designers apply to join",
      text: "A page where designers apply to sell their designs on PHYLLA and earn a share of every sale.",
      gain: "The catalogue grows with designers' work, and they're paid only when their designs sell.",
      shot: "join", alt: "The page for designers: Jadikan karya anda jemputan perkahwinan, with an Apply button",
    },
  ] as Feature[],
};

export const erp = {
  label: "For your team",
  h2: "The ERP: a private back office for your team",
  lead: "The private back office where the team makes the designs, looks after every invitation, works with designers and sets the prices.",
  features: [
    {
      title: "Cover designer",
      text: "Staff place artwork and the couple's names anywhere on the cover, on a phone frame, and choose how each piece moves: sway, float, drift, pulse, bloom or falling.",
      gain: "New designs come out of the ERP, with no developer needed.",
      shot: "erp-cover-designer", alt: "The cover designer: the Seri Bayu cover on a phone frame beside its layers of artwork and text",
    },
    {
      title: "Designs",
      text: "Every design with its category, style tags and versions. Publish a design, schedule it for later or archive it. A published version never changes: edits go into a new draft.",
      gain: "You change the catalogue without breaking any couple's invitation.",
      shot: "erp-themes", alt: "The designs list: each design with its tags, category, live version and status",
    },
    {
      title: "Animated backgrounds",
      text: "A library of moving backgrounds, such as falling flowers and flying birds, that take on each design's colours.",
      gain: "Designs feel alive, and one background serves many designs.",
      shot: "erp-backgrounds", alt: "Animated backgrounds: Burung Terbang and Bunga Berguguran, with a form to add one",
    },
    {
      title: "Asset library",
      text: "Every picture used in the designs, with tags, where each one is used, and a clean-up of files nothing uses. Freelancers' artwork stays private unless they share it.",
      gain: "Designers find what they need, and the files stay tidy.",
      shot: "erp-assets", alt: "The asset library: artwork files with their tags and where they're used",
    },
    {
      title: "Invitations",
      text: "Every invitation with its address, couple, design, RSVPs, status and expiry date. Staff can create one for a couple, publish, extend or suspend it.",
      gain: "Your team can help any couple in a minute.",
      shot: "erp-invitations", alt: "The invitations list: address, customer, design, RSVPs, status and expiry",
    },
    {
      title: "Inside an invitation",
      text: "The invitation's settings, the couple's details, when it was published and when it expires, and every RSVP as it arrives.",
      gain: "Everything about one wedding, on one screen.",
      shot: "erp-invitation", alt: "One invitation in the ERP: its settings, the couple, publication dates and the RSVP list",
    },
    {
      title: "Designs made to order",
      text: "Each request with its brief and status, from waiting for a quote to approved. Staff quote it, assign a designer, deliver it and handle revisions.",
      gain: "Made-to-order work runs on a clear path, and nothing is forgotten.",
      shot: "erp-custom-designs", alt: "Custom designs: requests with their status, from waiting for a quote to approved",
    },
    {
      title: "Designers and royalties",
      text: "In-house and freelance designers, each with their share of every sale. Approving a designer's application creates their login, and royalties are paid out from the ERP.",
      gain: "Working with outside designers is fair and simple to run.",
      shot: "erp-designers", alt: "Designers: Mira Studio and Nadia Rahman with their royalty rates, and a form to add a designer",
    },
    {
      title: "Prices and packages",
      text: "Set the price of each design, the packages for how long invitations stay online, the add-ons and discount codes.",
      gain: "Change a price or run a promotion in a minute.",
      shot: "erp-pricing", alt: "Pricing: the price of each design and the three packages with their days online and prices",
    },
    {
      title: "Website colours",
      text: "Three colours style the whole customer website, with a live preview and a warning when text would be hard to read. Here the owner has made it pink.",
      gain: "Make the site your own brand, or refresh it for a season, without a developer.",
      shot: "erp-brand", alt: "Website colours: deep rose, blush pink and terracotta beside a live preview of the website in them",
    },
    {
      title: "Roles and permissions",
      text: "Seven roles to start with, from Owner to Freelance Designer, each with its own permissions. Every action is checked by the server, not just hidden.",
      gain: "Staff and freelancers get the tools they need, and only those.",
      shot: "erp-roles", alt: "Roles and permissions: Owner, Super Administrator, Operations, Finance, IT, Designer and Freelance Designer",
    },
    {
      title: "Audit log and e-mail log",
      text: "A permanent record of every change: who did what, and when. Every e-mail sent to customers is logged too, and retried if it fails.",
      gain: "If something changes, you can always find out who changed it.",
      shot: "erp-audit", alt: "The audit log: a list of changes with who made them and when",
    },
  ] as Feature[],
};

export const roles = {
  label: "Who can do what",
  h2: "Seven roles to start with, each one adjustable",
  items: [
    { title: "Owner and Super Admin", text: "Everything. The Owner can't be removed, and only the Owner manages other owners." },
    { title: "Operations", text: "Customers, orders, invitations and made-to-order designs: everything a couple needs help with." },
    { title: "Finance", text: "Payments, refunds, reports, royalties and payouts." },
    { title: "IT Admin", text: "Technical settings, the payment gateway and the audit log." },
    { title: "Designer", text: "Designs, the asset library and the made-to-order designs assigned to them." },
    { title: "Freelance Designer", text: "Only their own designs, their submissions and the work assigned to them." },
  ],
};

// The closing statement: <strong> marks the words that turn to the accent colour as you scroll.
export const statement = {
  label: "Why it works",
  text: "PHYLLA sells, builds and delivers wedding invitations from one place. <strong>No design files sent back and forth</strong>, no guest lists in spreadsheets, and nothing to code when a new design comes out.",
  cta: "Build one like this",
};
