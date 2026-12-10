// Heritage.Clo's page (src/pages/heritage-clo.astro): Metro's first partner project, a clothing shop
// with its own ERP. The page is written for a business owner deciding whether they want one like it:
// each feature says what it does in plain words, then what the business gets from it.
// The screenshots are of the finished system (its sample shop), in public/assets/heritage.

import type { Feature } from "../components/project";
import { erpText } from "./flags";

export const page = {
  title: erpText("Heritage.Clo by Metro's: an online clothing shop with its own ERP", "Heritage.Clo by Metro's: an online clothing shop with its own shirt designer"),
  description:
    erpText("Heritage.Clo is Metro's first partner project: an online clothing shop with a custom shirt designer, and a private ERP where the team runs orders, stock, customers, reports and the website itself.", "Heritage.Clo is Metro's first partner project: an online clothing shop where customers browse, pay, follow their orders and design their own shirts, on a laptop or a phone."),
};

export const hero = {
  pill: "Partner project",
  pillMuted: "Built with Heritage.Clo",
  h1: erpText("Heritage.Clo, an online shop with its own ERP", "Heritage.Clo, an online shop with its own shirt designer"),
  lead: erpText("We built Heritage.Clo together with the clothing brand of the same name. Customers shop and design their own shirts on the website, and the team runs orders, stock and the website itself from a private back office.", "We built Heritage.Clo together with the clothing brand of the same name. Customers shop, design their own shirts and follow their orders, on a laptop or a phone."),
  primary: "Build one like this",
  secondary: "See what's inside",
  windowLabel: "Heritage.Clo's home page: Shirts, and shirts made to your design, over a full-screen photo",
};

// The three things a business gets, at a glance.
export const pack = {
  label: "What you get",
  h2: erpText("A shop, a back office, and one system behind both", "A shop your customers enjoy, on any screen"),
  items: [
    { icon: "shop", title: "A website your customers shop on", text: "Browse, pick a size and colour, pay and track the order. On a laptop or a phone." },
    { erp: true, icon: "erp", title: "An ERP your team runs it from", text: "Orders, stock, customers, promotions, reports and the website's own words and photos, behind one login." },
    { erp: true, icon: "link", title: "One system, always in step", text: "A sale on the website lands in orders, stock and reports at once. Nothing is copied between apps by hand." },
    { noErp: true, icon: "pen", title: "Shirts made to their design", text: "Customers put their own words and pictures on a shirt, see it straight away and order it with the rest of their cart." },
    { noErp: true, icon: "link", title: "Your own pages and news", text: "About us, Contact us, FAQ and policy pages, plus a news page for launches and stories." },
  ],
};


export const website = {
  label: "For your customers",
  h2: "The website your customers see",
  lead: "Where customers shop, design their own shirts and follow their orders, on a laptop or a phone.",
  features: [
    {
      title: "A home page that sells",
      text: "The logo draws itself and flies into place, then full-screen photos change behind the headline and a Shop now button, followed by new arrivals, best sellers and news.",
      gain: erpText("First-time visitors meet your brand at its best, and you upload the photos yourself from the ERP.", "First-time visitors meet your brand at its best, in your own photos."),
      shot: "home", alt: "Heritage.Clo's home page: a full-screen photo behind the headline and a Shop now button",
    },
    {
      title: "A shop that's easy to search",
      text: "Every product in one place, with search and filters for size, colour and price, and sorting by newest or price.",
      gain: "Customers find the shirt they want in a few taps, instead of giving up and leaving.",
      shot: "shop", alt: "The shop page: search, size, colour and price filters beside three products",
    },
    {
      title: "Product pages with live stock",
      text: "Big photos, the price, and a button for each size and colour, showing whether that exact one is in stock before anyone pays.",
      gain: "No selling what you don't have, and no awkward refund messages.",
      shot: "product", alt: "A product page for a linen shirt with size and colour buttons and Add to cart",
    },
    {
      title: "A smooth checkout",
      text: "Discount codes, delivery charged by area, and payment by bank transfer or cash on delivery, with or without an account. Prices include SST.",
      gain: "Fewer abandoned carts, and every order arrives with the address and phone number already filled in.",
      shot: "checkout", alt: "The checkout page: contact details, delivery address and the order summary with a discount code box",
    },
    {
      title: "A custom shirt designer",
      text: "Customers pick a shirt and colour, place their text and logo, choose how many of each size and send it in. They pay nothing until they approve the quotation.",
      gain: "Group orders for clubs, companies and events arrive complete and ready to price, not in long chat threads.",
      shot: "designer", alt: "The custom shirt designer: a navy shirt with KL RUN CLUB on the front, sizes and quantities, and print positions",
    },
    {
      title: "Made for phones first",
      text: "Every page works on a phone, with buttons big enough for a thumb and a simple menu.",
      gain: "Most shoppers browse on their phones, and the shop works just as well there.",
      shot: "phone", alt: "Heritage.Clo's home page on a phone", phone: true,
    },
    {
      title: "Customer accounts",
      text: "Customers see their orders and custom orders with each one's status, and keep their addresses for next time. Every order is confirmed by email.",
      gain: "Fewer \"where is my order?\" messages, and returning customers check out faster.",
      shot: "account", alt: "A customer's account page: recent orders with their status, and account details with the saved address",
    },
    {
      title: "Your own pages and news",
      text: erpText("About us, Contact us, FAQ and policy pages, plus a news page for launches and stories, all written and updated from the ERP.", "About us, Contact us, FAQ and policy pages, plus a news page for launches and stories, all in your own words."),
      gain: "Your brand's story and answers to common questions, in your own words.",
      shot: "about", alt: "Heritage.Clo's About us page with the brand's story",
    },
  ] as Feature[],
};

export const erp = {
  label: "For your team",
  h2: "The ERP: a private back office for your team",
  lead: "The private back office where the team runs orders, custom orders, stock, customers and the website itself.",
  features: [
    {
      title: "Dashboard",
      text: "Sales for the last 30 days, orders waiting for payment, custom orders to review and products running low, on one screen.",
      gain: "You see how the business is doing, and what needs you today, in one look.",
      shot: "erp-dashboard", alt: "The ERP dashboard: sales for the last 30 days, a sales chart, and boxes for orders, payments, custom orders and low stock",
    },
    {
      title: "Orders",
      text: "Each order shows what was bought, the totals and its history. Staff record the payment, pack and ship it with the courier's tracking number, or refund it.",
      gain: "Every order has one clear status, so nothing is forgotten or shipped twice.",
      shot: "erp-order", alt: "An order in the ERP: items, totals, its history, and boxes to update the status or record a refund",
    },
    {
      title: "Custom orders and quotations",
      text: "Each request arrives with its design preview, sizes, files and instructions. Staff price it line by line, send the quotation and track production.",
      gain: "Quoting takes minutes, and the customer approves the price before anything is printed.",
      shot: "erp-custom-order", alt: "A custom order in the ERP: the navy shirt design, the sizes, print position and the customer's instructions",
    },
    {
      title: "Products and categories",
      text: "Add products with photos, prices, sizes and colours, sort them into categories, and choose which ones are shown on the website.",
      gain: "A new collection goes online the day it arrives, with no developer needed.",
      shot: "erp-products", alt: "The product list in the ERP with photos, categories, prices and stock",
    },
    {
      title: "Stock",
      text: "Stock for every size and colour, with low-stock warnings. Every change is recorded with who made it, when, and an optional note.",
      gain: "You know what to reorder, and you can always see where stock went.",
      shot: "erp-inventory", alt: "The stock page: each size and colour with stock on hand, reserved and available, and low-stock labels",
    },
    {
      title: "Customers",
      text: "Everyone who has bought, with their contact details, number of orders and total spent.",
      gain: "You know your best customers, and you have their details when you need to reach them.",
      shot: "erp-customers", alt: "The customer list in the ERP with orders and total spent",
    },
    {
      title: "Promotions",
      text: "Create discount codes for a percentage off, a fixed amount off or free delivery, with a minimum spend, start and end dates and a limit on uses.",
      gain: "Run a sale for a festival or a launch in a minute, and stop it on time by itself.",
      shot: "erp-promotions", alt: "The promotions page with a discount code, its value and how many times it has been used",
    },
    {
      title: "Reports",
      text: "Sales, tax, average order and refunds for any period, with a day-by-day chart. Download any report as a spreadsheet file.",
      gain: "Month-end figures for you and your accountant, without counting by hand.",
      shot: "erp-reports", alt: "The reports page: sales, tax, average order and refunds, with a sales-per-day chart",
    },
    {
      title: "Website editing, no code",
      text: "Change the home page's sections and photos, edit pages, post news, and set the logo, colours and fonts. Preview first, then publish.",
      gain: "Your website stays fresh, and you never wait on a developer to change a sentence.",
      shot: "erp-homepage", alt: "The home page editor with the hero open: three slideshow photos, each with a description, arrows to reorder and Remove, and Choose files to add more",
    },
    {
      title: "Team and permissions",
      text: "Add team members and give each a role. The owner decides exactly what each role can see and change, and can create new roles.",
      gain: "Staff get the tools they need, and only those.",
      shot: "erp-roles", alt: "Roles and permissions: Owner, Admin and Staff, with their permissions and team members",
    },
    {
      title: "Audit log",
      text: "A permanent record of every sign-in and every change: who did what, and when.",
      gain: "If something changes, you can always find out who changed it.",
      shot: "erp-audit", alt: "The audit log: a list of sign-ins and changes with who made them and when",
    },
    {
      title: "Settings",
      text: "The company's details, branding, delivery areas and charges, payment methods, custom order rules and stock warnings, all set from one page.",
      gain: "The business can change how it runs without changing the system.",
      shot: "erp-settings", alt: "The settings page with groups for website, branding, company, payment, shipping and more",
    },
  ] as Feature[],
};

export const roles = {
  label: "Who can do what",
  h2: "Three roles to start with, and room for more",
  items: [
    { title: "Owner", text: "Everything, including the team, roles, the audit log and the company's settings." },
    { title: "Admin", text: "Runs the shop day to day: orders, products, customers, promotions, reports and editing the website." },
    { title: "Staff", text: "Handles orders and stock, which is everything needed to pack and ship." },
  ],
};

// The closing statement: <strong> marks the words that turn to the accent colour as you scroll.
export const statement = {
  label: "Why it works",
  text: "Heritage.Clo runs its shop, its custom orders and its website from one place. <strong>No spreadsheets</strong>, no orders copied between apps, and nothing to code when the season changes.",
  cta: "Build one like this",
};
