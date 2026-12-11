// Metro's words in Bahasa Melayu, for the Malay pages (/ms and /ms-products). Each object has the same
// shape as its English twin in site.ts; change the words here, never the keys. The project pages
// (/anana, /estro, /heritage-clo, /jual-tanah, /phylla) are English only for now.

import { erpText } from "./flags";
import { products as productsEn, type Product } from "./site";

export const site = {
  name: "Metro's",
  title: "Metro's: syarikat ICT yang mereka, membina dan mengendalikan aplikasi, untuk diri sendiri dan rakan kongsi",
  description: erpText(
    "Metro's ialah syarikat ICT yang ditubuhkan pada 2026. Kami membuat aplikasi sendiri, seperti anana, penjana kad kahwin, dan Jual Tanah, pasaran tanah, serta membina untuk rakan kongsi, seperti Heritage.Clo, kedai pakaian dalam talian dengan ERP sendiri.",
    "Metro's ialah syarikat ICT yang ditubuhkan pada 2026. Kami membuat aplikasi sendiri, seperti anana, penjana kad kahwin, dan Jual Tanah, pasaran tanah, serta membina untuk rakan kongsi, seperti Heritage.Clo, kedai pakaian dalam talian.",
  ),
  url: "https://metro-s.github.io/",
};

// Only the words change; ids, links, order and status come from the English list.
const words: Record<string, Pick<Product, "line" | "text" | "action" | "link">> = {
  estro: {
    line: "Kedai piring hitam",
    text: "Kedai dalam talian untuk piring hitam baharu dan terpakai, kini dibuka, berpangkalan di Malaysia dan menghantar ke seluruh Asia Tenggara.",
    action: "Lawati Estro",
    link: "Lihat Estro",
  },
  anana: {
    line: "Penjana kad kahwin",
    text: "Penjana kad kahwin dengan lapan reka bentuk dan tiga bahasa, kini sudah dilancarkan.",
    action: "Cuba anana",
    link: "Lihat anana",
  },
  "heritage-clo": {
    line: erpText("Kedai pakaian dan ERP", "Kedai pakaian dalam talian"),
    text: erpText(
      "Kedai pakaian dalam talian dengan pereka baju tersuai, dan ERP peribadi tempat pasukannya menguruskan pesanan, stok dan laman web, dibina bersama jenama itu.",
      "Kedai pakaian dalam talian dengan pereka baju tersuai, dibina bersama jenama itu.",
    ),
    link: "Lihat isinya",
  },
  "jual-tanah": {
    line: erpText("Pasaran tanah dan ERP", "Pasaran tanah"),
    text: erpText(
      "Pasaran tanah di Malaysia, dengan semakan dokumen, peta, pasaran pakar dan alatan tanah, serta ERP yang menjalankan seluruh laman web.",
      "Pasaran tanah di Malaysia, dengan semakan dokumen, peta, pasaran pakar dan alatan tanah.",
    ),
    link: "Lihat isinya",
  },
  phylla: {
    line: erpText("Kad jemputan kahwin dan ERP", "Kad jemputan kahwin"),
    text: erpText(
      "Kad jemputan kahwin digital premium: pasangan memilih reka bentuk dan berkongsi satu pautan, tetamu RSVP dan meninggalkan ucapan, dan ERP menguruskan reka bentuk, pereka dan pesanan.",
      "Kad jemputan kahwin digital premium: pasangan memilih reka bentuk dan berkongsi satu pautan, dan tetamu RSVP serta meninggalkan ucapan.",
    ),
    link: "Lihat isinya",
  },
};
export const products: Product[] = productsEn.map((p) => ({ ...p, ...words[p.id] }));

export const statusLabel = { live: "Sudah dilancarkan", delivered: "Projek rakan kongsi", demo: "Demo berfungsi", soon: "Akan datang", idea: "Sesuatu yang baharu sedang dibuat" };

export const nav = {
  products: "Produk",
  menuLive: "Sedia sekarang",
  menuNext: "Akan datang",
  links: [
    { label: "Tentang kami", href: "/ms#about" },
    { label: "Hubungi", href: "/ms#contact-form" },
  ],
  theme: { label: "Tema warna", system: "Ikut peranti", light: "Cerah", dark: "Gelap" },
};

export const hero = {
  pill: "Ditubuhkan pada 2026",
  pillMuted: "Syarikat ICT",
  h1: "Kami mereka, membina dan mengendalikan aplikasi",
  lead: erpText(
    "Metro's ialah syarikat ICT yang ditubuhkan pada 2026. anana, penjana kad kahwin kami, dan Estro, kedai piring hitam kami, sudah dilancarkan. Heritage.Clo, kedai pakaian dalam talian dengan ERP sendiri, ialah projek rakan kongsi pertama kami. Jual Tanah, pasaran tanah, dan PHYLLA, kad jemputan kahwin digital, ialah demo yang berfungsi.",
    "Metro's ialah syarikat ICT yang ditubuhkan pada 2026. anana, penjana kad kahwin kami, dan Estro, kedai piring hitam kami, sudah dilancarkan. Heritage.Clo, kedai pakaian dalam talian, ialah projek rakan kongsi pertama kami. Jual Tanah, pasaran tanah, dan PHYLLA, kad jemputan kahwin digital, ialah demo yang berfungsi.",
  ),
  primary: "Lihat produk kami",
  secondary: "Hubungi kami",
  windowLabel: "Logo Metro's, dilukis dengan tangan, di atas lanskap hijau yang dicat",
};

export const productsSection = {
  title: "Produk Metro's: Estro, anana, Heritage.Clo, Jual Tanah dan PHYLLA",
  description: erpText(
    "Setiap aplikasi buatan Metro's: Estro, kedai piring hitam dalam talian, dan anana, penjana kad kahwin, kedua-duanya sudah dilancarkan; Heritage.Clo, kedai pakaian dengan ERP sendiri, dibina bersama rakan kongsi; serta Jual Tanah, pasaran tanah, dan PHYLLA, kad jemputan kahwin digital, kedua-duanya demo yang berfungsi.",
    "Setiap aplikasi buatan Metro's: Estro, kedai piring hitam dalam talian, dan anana, penjana kad kahwin, kedua-duanya sudah dilancarkan; Heritage.Clo, kedai pakaian, dibina bersama rakan kongsi; serta Jual Tanah, pasaran tanah, dan PHYLLA, kad jemputan kahwin digital, kedua-duanya demo yang berfungsi.",
  ),
  h1: "Aplikasi dari Metro's, setiap satu untuk satu masalah",
  lead: erpText(
    "Estro, kedai piring hitam dalam talian, kini dibuka. anana, penjana kad kahwin, sudah dilancarkan dengan harga dari RM5 untuk sehari. Heritage.Clo, kedai pakaian dengan ERP sendiri, ialah projek rakan kongsi pertama kami. Jual Tanah dan PHYLLA, masing-masing dengan ERP sendiri, ialah demo yang berfungsi. Kami boleh membina mana-mana satu untuk perniagaan anda, untuk dibeli atau disewa secara bulanan.",
    "Estro, kedai piring hitam dalam talian, kini dibuka. anana, penjana kad kahwin, sudah dilancarkan dengan harga dari RM5 untuk sehari. Heritage.Clo, kedai pakaian, ialah projek rakan kongsi pertama kami. Jual Tanah, pasaran tanah, dan PHYLLA, kad jemputan kahwin digital, ialah demo yang berfungsi. Kami boleh membina mana-mana satu untuk perniagaan anda, untuk dibeli atau disewa secara bulanan.",
  ),
  heads: {
    anana: "anana, penjana kad kahwin",
    "heritage-clo": erpText("Heritage.Clo, kedai pakaian dan ERP", "Heritage.Clo, kedai pakaian"),
    estro: "Estro, kedai piring hitam",
    "jual-tanah": erpText("Jual Tanah, pasaran tanah dan ERP", "Jual Tanah, pasaran tanah"),
    phylla: erpText("PHYLLA, kad jemputan kahwin dan ERP", "PHYLLA, kad jemputan kahwin"),
  } as Record<string, string>,
  third: { label: "Aplikasi ketiga Metro's", text: "Idea ketiga sedang diusahakan. <strong>Kami akan menamakannya</strong> apabila ada sesuatu untuk ditunjukkan." },
};

export const about = {
  label: "Tentang Metro's",
  // <strong> marks the words that turn to the accent colour as you scroll.
  statement:
    "Metro's ialah syarikat ICT yang bermula pada 2026. Kami mereka, membina dan mengendalikan aplikasi, milik kami sendiri dan milik rakan kongsi kami. anana yang pertama, Heritage.Clo ialah <strong>projek rakan kongsi pertama kami</strong>, Estro, kedai piring hitam kami, kini dibuka, dan Jual Tanah serta PHYLLA ialah demo yang berfungsi.",
  work: [
    { icon: "apps", title: "Aplikasi kami sendiri", text: "Kami mereka dan membina aplikasi sendiri, satu masalah pada satu masa. anana yang pertama, kemudian Estro, kedai piring hitam; Jual Tanah, pasaran tanah, dan PHYLLA, kad jemputan kahwin, menyusul selepas ini." },
    { icon: "client", title: "Aplikasi untuk pelanggan", text: erpText("Kami juga membina untuk pelanggan dan rakan kongsi: laman web dengan ERP sendiri, aplikasi web dan alatan digital. Beli terus, atau sewa secara bulanan. Heritage.Clo, kedai pakaian dengan ERP sendiri, ialah yang pertama.", "Kami juga membina untuk pelanggan dan rakan kongsi: laman web, aplikasi web dan alatan digital. Beli terus, atau sewa secara bulanan. Heritage.Clo, kedai pakaian, ialah yang pertama.") },
    { icon: "run", title: "Mengendalikan aplikasi yang kami lancarkan", text: "Kami mengendalikan apa yang kami lancarkan: hosting, pembaikan dan kemas kini." },
  ],
};

export const offer = {
  label: "Satu seperti ini, untuk perniagaan anda",
  h2: (name?: string) => (name ? `Suka ${name}? Dapatkan satu seperti itu, untuk dibeli atau disewa` : "Suka apa yang kami bina? Dapatkan satu seperti itu, untuk dibeli atau disewa"),
  lead: (_name?: string) =>
    "Kami membinanya untuk perniagaan anda, dengan jenama anda, kata-kata anda dan ciri yang anda perlukan. Kemudian anda pilih cara memilikinya: beli terus, atau sewa secara bulanan.",
  items: [
    {
      icon: "key",
      title: "Beli sistem anda",
      text: "Bayar sekali untuk pembinaan, dan sistem itu menjadi milik anda. Jika mahu, kami terus menjadi hos dan menjaganya untuk anda.",
      points: ["Satu harga untuk pembinaan", "Jenama, kata-kata dan ciri anda sendiri", "Hosting dan penjagaan daripada kami, jika anda mahu"],
    },
    {
      icon: "calendar",
      title: "Sewa sistem anda",
      text: "Bayar secara bulanan dan mula lebih cepat, dengan bayaran pendahuluan yang jauh lebih rendah. Kami membinanya, menjadi hos, memastikannya berjalan, membaiki dan mengemas kininya selagi anda menyewa.",
      points: ["Bayaran pendahuluan lebih rendah", "Hosting, pembaikan dan kemas kini termasuk", "Sistem yang terus bertambah baik"],
    },
  ],
  cta: "Minta harga daripada kami",
  ctaHref: "/ms?topic=sewa#contact-form",
};

export const contact = {
  h2: "Tulis kepada Metro's",
  text: "Sistem untuk dibeli atau disewa, perkongsian, jawatan kosong atau media: beritahu kami apa yang anda fikirkan dan kami akan membalas melalui e-mel.",
  fields: {
    name: "Nama anda",
    nameError: "Tulis nama untuk kami gunakan semasa membalas.",
    email: "E-mel",
    emailError: "Tulis alamat e-mel dengan @, seperti nama@example.com.",
    topic: "Tentang apa",
    topics: ["Perkongsian", "Kerja untuk pelanggan", "Menyewa sistem", "Jawatan kosong", "Media"],
    message: "Mesej",
    messageError: "Tulis beberapa patah perkataan supaya kami tahu cara membantu.",
  },
  submit: "Hantar mesej anda",
  sent: "Mesej anda sedang dihantar. Kami akan membalas melalui e-mel.",
  note: "Butang hantar membuka aplikasi e-mel anda dengan mesej yang sedia untuk dihantar.",
};

export const closing = {
  h2: "Aplikasi dari Metro's",
  lede: "Syarikat ICT yang membina aplikasi, milik kami sendiri dan milik rakan kongsi kami.",
  productsTitle: "Produk",
  companyTitle: "Metro's",
  companyLinks: [
    { label: "Tentang kami", href: "/ms#about" },
    { label: "Produk", href: "/ms-products" },
    { label: "Tulis kepada kami", href: "/ms#contact-form" },
  ],
  copyright: "© 2026 Metro's",
};
