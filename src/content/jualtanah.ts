// Jual Tanah's page (src/pages/jual-tanah.astro): Metro's land marketplace, with an ERP that runs the
// whole website. Written, like Heritage.Clo's page, for a business owner deciding whether they want one
// like it: each feature says what it does in plain words, then what the business gets from it.
// The screenshots are of the working demo (its sample ads and accounts), in public/assets/jualtanah.
// The website is in Malay first, so its screenshots are too; English can be switched on.

import type { Feature } from "../components/project";
import { erpText } from "./flags";

export const page = {
  title: erpText("Jual Tanah by Metro's: a land marketplace for Malaysia, with its own ERP", "Jual Tanah by Metro's: a land marketplace for Malaysia"),
  description:
    erpText("Jual Tanah is Metro's land marketplace for Malaysia: land ads with document checks, a map, an experts marketplace and land tools, run from a private ERP for ads, customers, payments, reports and the website itself.", "Jual Tanah is Metro's land marketplace for Malaysia: land ads with document checks, a map of every plot, an experts marketplace and land tools, in Malay and English."),
};

export const hero = {
  pill: "Our own product",
  pillMuted: "In development",
  h1: erpText("Jual Tanah, a land marketplace with its own ERP", "Jual Tanah, a land marketplace for Malaysia"),
  lead: erpText("Jual Tanah is where people in Malaysia buy and sell land. Sellers post their own ads, buyers search, ask and compare, and experts such as surveyors and builders find work. The team runs all of it from a private ERP.", "Jual Tanah is where people in Malaysia buy and sell land. Sellers post their own ads, buyers search, ask and compare, and experts such as surveyors and builders find work."),
  primary: "Build one like this",
  secondary: "See what's inside",
  windowLabel: "Jual Tanah's home page: Platform jual tanah TERBAIK di Malaysia, beside photos of land",
};

// The three things a business gets, at a glance.
export const pack = {
  label: "What you get",
  h2: erpText("A marketplace, a back office, and one system behind both", "A marketplace for buyers, sellers and experts"),
  items: [
    { icon: "shop", title: "A marketplace buyers and sellers use", text: "Land ads, search, a map, chat and an experts marketplace, in Malay and English. On a laptop or a phone." },
    { erp: true, icon: "erp", title: "An ERP your team runs it from", text: "Ad reviews, customers, experts, payments, reports and the website's own words and settings, behind one login." },
    { erp: true, icon: "link", title: "One system, always in step", text: "An approved ad goes live, a paid order shows up in the accounts, and the reports count it, all without copying anything." },
    { noErp: true, icon: "pin", title: "Every plot on one map", text: "Buyers see where each piece of land is, next to the ads around it, before they ask a single question." },
    { noErp: true, icon: "link", title: "Experts and land tools", text: "Surveyors, builders and other experts with their own pages and quotes, plus land tools and guides for first-time buyers." },
  ],
};

export const website = {
  label: "For buyers and sellers",
  h2: "The website your users see",
  lead: "Where people buy and sell land, find experts and learn before they buy, in Malay and English.",
  features: [
    {
      title: "A home page that gets people searching",
      text: erpText("A bold headline beside photos of land, then featured ads to swipe through, experts by trade, land tools and guides. The team arranges the sections from the ERP.", "A bold headline beside photos of land, then featured ads to swipe through, experts by trade, land tools and guides."),
      gain: "Visitors see straight away what they can do here, and start looking for land.",
      shot: "home", alt: "Jual Tanah's home page: Platform jual tanah TERBAIK di Malaysia, 25 land ads for sale, and experts by trade below",
    },
    {
      title: "Search with the filters land buyers use",
      text: "Search by words, state, district, land type, price, price per square foot, size and seller type, or show only ads whose documents were checked.",
      gain: "Buyers narrow a long list down to the few plots that fit, so the enquiries you get are serious.",
      shot: "search", alt: "The search page: filters for land type, state, district, price and size beside land ads with photos and prices",
    },
    {
      title: "Ad pages buyers can trust",
      text: "Photos, the price and size, land facts explained in plain words, and the seller's details. Buyers save, share or report an ad, chat with the seller or open WhatsApp.",
      gain: "Buyers get their questions answered on the page, and contact the seller when they're ready.",
      shot: "ad", alt: "An ad for a 1.5 acre mixed orchard at RM 210,000, with its photo, the seller's panel, chat and WhatsApp buttons, and a form to ask the seller",
    },
    {
      title: "Made for phones first",
      text: "Every page works on a phone, with an app-style menu at the bottom: home, land, experts, messages and account.",
      gain: "Most people look for land on their phones, and the site works as well as an app there.",
      shot: "phone", alt: "The same land ad on a phone: its title, price, photos and size", phone: true,
    },
    {
      title: "Sellers post their own ads",
      text: "A simple form for the land type, title, price, size, location and a pin on the map. The team chooses which fields the form asks for, and every ad is reviewed before it goes live.",
      gain: "Listings fill up by themselves, and only ads that meet your rules are published.",
      shot: "sell", alt: "The form for posting a land ad: land type, ad title and description",
    },
    {
      title: "A seller's own account",
      text: "Sellers see each ad with its views and enquiries, and renew, edit or mark it sold. Notes from the team show right on the ad that needs a change.",
      gain: "Sellers keep their ads up to date themselves, so buyers aren't left looking at land that's already gone.",
      shot: "my-ads", alt: "A seller's ads: one live, one waiting for changes with a note from the team, each with Update, Mark sold and Delete",
    },
    {
      title: "Every plot on one map",
      text: "All the land for sale on a map of Malaysia, with the same filters as the search and a list of what's in view.",
      gain: "Buyers find land by where it is, the way they think about it.",
      shot: "map", alt: "The land map: numbered markers across Malaysia beside a list of the ads in view",
    },
    {
      title: "An experts marketplace",
      text: "Lawyers, surveyors, architects, builders, electricians and more, each with their trade, area, reviews and starting price. Experts join through their own sign-up page.",
      gain: "Buyers find the help they need after the sale, and the platform earns from experts' plans and jobs.",
      shot: "experts", alt: "Find an expert: icons for each trade above expert cards with ratings and starting prices",
    },
    {
      title: "Expert pages, quotes and safe payment",
      text: "Each expert has a page with their projects and reviews. Customers ask for a quote and can pay through the platform, which holds the money until the work is confirmed.",
      gain: "Customers feel safe hiring someone they found online, and experts get paid without chasing.",
      shot: "expert", alt: "An expert company's page: a building contractor with its projects, years of experience and a Request a quote button",
    },
    {
      title: "Land tools and guides",
      text: "Calculators for the costs of buying land, a loan and land-unit conversion, a checklist before buying with each state's land office, and guides from land to a finished house.",
      gain: "First-time buyers come back for answers, and trust the site where they learned.",
      shot: "tools", alt: "The land calculator: the costs of buying land and the land units converter",
    },
    {
      title: "A hardware shop directory",
      text: "Hardware and building supply shops on a map and in a list, with a button to find the ones near you.",
      gain: "One more reason for builders and landowners to come back, and one more group of businesses on the platform.",
      shot: "hardware", alt: "The hardware shops directory: a list of shops beside a map of Malaysia",
    },
    {
      title: "Galibot, an assistant that answers",
      text: "A helper in the corner of every page that answers questions about land and about the site, by text or by voice, from the site's own guides.",
      gain: "Visitors get answers at any hour, without waiting for your team to reply.",
      shot: "gali", alt: "Galibot open over the home page, with suggested questions about land",
    },
  ] as Feature[],
};

export const erp = {
  label: "For your team",
  h2: "The ERP: a private back office for your team",
  lead: "The private back office where the team reviews ads, looks after customers and experts, follows the money and edits the website.",
  features: [
    {
      title: "Dashboard",
      text: "Ads waiting for review, live ads, new enquiries, customers, experts to approve, and this month's income, expenses and profit, on one screen.",
      gain: "You see what needs you today, and how the business is doing, in one look.",
      shot: "erp-dashboard", alt: "The ERP dashboard: ads waiting for review, live ads, enquiries, customers, this month's income and expenses, and a six-month chart",
    },
    {
      title: "Ad reviews",
      text: "Every new ad lands in a review queue. Staff approve it, reject it, or ask the seller for changes with a note.",
      gain: "Only proper, honest ads go online, and sellers know exactly what to fix.",
      shot: "erp-ads", alt: "The ads list in the ERP: tabs for pending review, changes requested, live, rejected, sold and expired",
    },
    {
      title: "Customers",
      text: "Every buyer and seller with their contact details, seller type, number of ads and whether they've been checked. Staff also help people who can't sign in.",
      gain: "You know who uses your platform, and you can help them quickly.",
      shot: "erp-customers", alt: "The customer list in the ERP with phone numbers, seller type, ads and checked status",
    },
    {
      title: "Enquiries",
      text: "Every question buyers ask about an ad, with who asked, their phone number and the ad they asked about.",
      gain: "You see the demand for each piece of land, and no enquiry gets lost.",
      shot: "erp-enquiries", alt: "The enquiries list: when, who, their phone number, the ad and their question",
    },
    {
      title: "Experts",
      text: "Approve experts and companies, check their licences, give the verified tick, and see the projects, reviews and reports for each.",
      gain: "The experts on your platform are real and qualified, and users can see it.",
      shot: "erp-experts", alt: "The experts list in the ERP: each expert's field, account type and approval status, with Approve buttons",
    },
    {
      title: "Expert jobs and held payments",
      text: "Every job with its quote, status and how it's paid. Money paid through the platform is held until the customer confirms the work, then paid out to the expert.",
      gain: "You always know whose money you're holding and what you owe, and only your fee counts as income.",
      shot: "erp-expert-jobs", alt: "Expert jobs: quotes, payments held, and a Confirm finished button",
    },
    {
      title: "Adverts and top spots",
      text: "Businesses ask to advertise on the site. Staff approve each advert and choose where it shows, and experts can buy the top spot in their state.",
      gain: "More ways for the platform to earn, managed in the same place as everything else.",
      shot: "erp-adverts", alt: "Client adverts: each advertiser, how long they asked for, the places it shows and its status",
    },
    {
      title: "Orders and payments",
      text: "Every order for ad packages, professional accounts, expert plans and top spots, with who paid, how much and its status.",
      gain: "Every ringgit that comes in is recorded against what it paid for.",
      shot: "erp-orders", alt: "The orders list: order number, date, customer, package, amount and status",
    },
    {
      title: "Profit",
      text: "Income and expenses by month, with a chart for the last six months and a table for the year. Download it as a spreadsheet file.",
      gain: "You know if the business is making money, without a separate accounts app.",
      shot: "erp-profit-report", alt: "The profit report: income, expenses and profit this month, and a chart of the last six months",
    },
    {
      title: "Platform report",
      text: "Land ads published, land sold through Jual Tanah or elsewhere, new users, experts and jobs, by month or year. When a seller closes an ad, they're asked why.",
      gain: "You see if the platform really helps people sell land, with numbers you can show investors.",
      shot: "erp-platform-report", alt: "The platform report: live ads, users, agents and experts right now, and the month's ads, sales and closed ads",
    },
    {
      title: "Website editing, no code",
      text: "Arrange the home page's sections, and edit the menus, banners, pages, guides, FAQ, the land glossary and every piece of text on the site, in Malay and English.",
      gain: "Your website stays fresh, and you never wait on a developer to change a sentence.",
      shot: "erp-home-sections", alt: "The home page sections editor: each section with its title, whether it's shown, and Edit and Delete",
    },
    {
      title: "Settings",
      text: "The site's name, logo and colours, which features are switched on, and the fees, plans, top spots, hardware and chat rules, each in its own tab.",
      gain: "The business can change how it runs without changing the system.",
      shot: "erp-site-settings", alt: "Site settings: tabs for brand, contact, ads, features, expert fees and more, with the logo and colours",
    },
    {
      title: "Team and permissions",
      text: "Add team members and decide what each role can see and do, box by box. The owner can require every team member to sign in with a second step from an app on their phone.",
      gain: "Staff get the tools they need, and only those.",
      shot: "erp-role-permissions", alt: "Role permissions: what Admin and Staff can do, ticked box by box",
    },
    {
      title: "Activity log",
      text: "A permanent record of every sign-in and every change: who did what, and when.",
      gain: "If something changes, you can always find out who changed it.",
      shot: "erp-activity-logs", alt: "The activity log: a list of sign-ins and approvals with who made them and when",
    },
  ] as Feature[],
};

export const roles = {
  label: "Who can do what",
  h2: "Three roles to start with, each one adjustable",
  items: [
    { title: "Owner", text: "Everything, including the team, what each role can do, and recovering any account." },
    { title: "Admin", text: "Runs the platform day to day: ads, customers, experts, adverts, the website, settings, finance and reports." },
    { title: "Staff", text: "Reviews ads and answers enquiries and reports. Money and the activity log stay closed to staff, whatever is ticked." },
  ],
};

// The closing statement: <strong> marks the words that turn to the accent colour as you scroll.
export const statement = {
  label: "Why it works",
  text: "Jual Tanah runs its ads, its experts, its payments and its website from one place. <strong>No spreadsheets</strong>, no ads published without a check, and nothing to code when the business changes.",
  cta: "Build one like this",
};
