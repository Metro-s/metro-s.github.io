// Metro's words in Bahasa Melayu, for the Malay pages (/ms and /ms-products). Each object has the same
// shape as its English twin in site.ts; change the words here, never the keys. The project pages
// (/anana, /estro, /heritage-clo, /jual-tanah, /phylla) are English only for now.

import { erpText, jualTanahText } from "./flags";
import { products as productsEn, type Product } from "./site";

export const site = {
  name: "Metro's",
  title: "Metro's: syarikat ICT yang membina aplikasi web, sistem dan laman web, untuk diri sendiri dan orang lain",
  description: jualTanahText(
    erpText(
      "Metro's ialah syarikat ICT yang ditubuhkan pada 2026. Kami membina aplikasi web, sistem dan laman web, untuk kami sendiri dan untuk perniagaan lain. Tiga aplikasi kami sendiri sudah dilancarkan: anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital, dan Estro, kedai piring hitam. Begitu juga Heritage.Clo, kedai pakaian dalam talian dengan ERP sendiri dan projek rakan kongsi pertama kami. Jual Tanah, pasaran tanah, sedang dibangunkan.",
      "Metro's ialah syarikat ICT yang ditubuhkan pada 2026. Kami membina aplikasi web, sistem dan laman web, untuk kami sendiri dan untuk perniagaan lain. Tiga aplikasi kami sendiri sudah dilancarkan: anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital, dan Estro, kedai piring hitam. Begitu juga Heritage.Clo, kedai pakaian dalam talian dan projek rakan kongsi pertama kami. Jual Tanah, pasaran tanah, sedang dibangunkan.",
    ),
    "Metro's ialah syarikat ICT yang ditubuhkan pada 2026. Kami membina aplikasi web, sistem dan laman web, untuk kami sendiri dan untuk perniagaan lain. Tiga aplikasi kami sendiri sudah dilancarkan: anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital, dan Estro, kedai piring hitam. Begitu juga Heritage.Clo, kedai pakaian dalam talian dan projek rakan kongsi pertama kami.",
  ),
  url: "https://metros.my/",
};

// Only the words change; ids, links, order and status come from the English list.
const words: Record<string, Pick<Product, "line" | "text"> & Partial<Pick<Product, "name" | "action" | "link">>> = {
  // the locked place (SHOW_JUALTANAH in flags.ts)
  "new-project": {
    name: "Projek baharu",
    line: "Akan datang",
    text: "Sesuatu yang baharu daripada Metro's. Kami akan kongsikannya apabila sudah sedia.",
  },
  estro: {
    line: "Kedai piring hitam",
    text: "Kedai dalam talian untuk piring hitam baharu dan terpakai, berpangkalan di Malaysia, untuk pembeli di seluruh Asia Tenggara.",
    action: "Lawati estro.metros.my",
    link: "Lihat Estro",
  },
  anana: {
    line: "Penjana kad kahwin",
    text: "Penjana kad kahwin dengan lapan reka bentuk dan tiga bahasa.",
    action: "Lawati anana.metros.my",
    link: "Lihat anana",
  },
  "heritage-clo": {
    line: erpText("Kedai pakaian dan ERP", "Kedai pakaian dalam talian"),
    text: erpText(
      "Kedai pakaian dalam talian dengan pereka baju tersuai, dan ERP peribadi tempat pasukannya menguruskan pesanan, stok dan laman web, dibina bersama jenama itu.",
      "Kedai pakaian dalam talian dengan pereka baju tersuai, dibina bersama jenama itu.",
    ),
    action: "Lawati heritageclo.my",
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
    line: erpText("Kad jemputan kahwin dan ERP", "Kad kahwin dan buku tetamu"),
    text: erpText(
      "Kad jemputan kahwin digital dan buku tetamu langsung: pasangan memilih reka bentuk dan berkongsi satu pautan, tetamu RSVP dan meninggalkan ucapan, dan ERP menguruskan reka bentuk, pereka dan pesanan.",
      "Kad jemputan kahwin digital dan buku tetamu langsung: pasangan memilih reka bentuk dan berkongsi satu pautan, tetamu RSVP dan meninggalkan ucapan, dan gambar mereka muncul pada skrin majlis.",
    ),
    action: "Lawati phylla.metros.my",
    link: "Lihat isinya",
  },
};
export const products: Product[] = productsEn.map((p) => ({ ...p, ...words[p.id] }));

export const statusLabel = { live: "Sudah dilancarkan", delivered: "Sudah dilancarkan", demo: "Sedang dibangunkan", soon: "Akan datang", idea: "Sesuatu yang baharu sedang dibuat" };

export const nav = {
  products: "Produk",
  menuLive: "Hasil kerja kami",
  menuNext: "Juga sedang dibangunkan",
  links: [
    { label: "Contoh", href: "/ms-showcase" },
    { label: "Tentang kami", href: "/ms#about" },
    { label: "Hubungi", href: "/ms#contact-form" },
  ],
  theme: { label: "Tema warna", system: "Ikut peranti", light: "Cerah", dark: "Gelap" },
};

export const games = {
  title: "Permainan",
  teaser: "Psst... nak tahu tentang permainan kami?",
  open: "Intai sikit",
  heading: "Kami juga membina permainan.",
  secret: "Tapi shh... ini rahsia 🤫",
  close: "Okey, saya diam",
  art: "Lukisan dua orang sedang bermain permainan, seorang dengan jari di bibir. Skrin menghadap ke arah lain, jadi permainannya tidak kelihatan.",
};

export const samplesPage = {
  title: "Contoh: laman web dan sistem daripada Metro's",
  description: "Jenis laman web dan sistem yang boleh Metro's bina untuk perniagaan anda, untuk dibeli atau disewa bulanan.",
  label: "Contoh",
  h1: "Laman web dan sistem yang boleh kami bina",
  lead: "Semua jenis di sini boleh jadi milik anda, sama ada dibeli atau disewa bulanan. Gambar yang ada ialah contoh buatan kami, dengan perniagaan rekaan.",
  sample: "Contoh",
  bigger: "Lihat lebih besar",
  close: "Tutup",
  cta: "Dapatkan yang seperti ini",
  ctaHref: "/ms?topic=pelanggan#contact-form",
  groups: [
    { id: "websites", title: "Laman web", text: "Apa yang pelanggan anda lihat.", items: [
      { id: "landing", title: "Laman pendaratan", text: "Satu halaman untuk satu tawaran atau promosi." },
      { id: "company", title: "Laman web syarikat", text: "Siapa anda, perkhidmatan, kerja lepas dan cara menghubungi anda." },
      { id: "portfolio", title: "Portfolio", text: "Hasil kerja anda, gambar demi gambar." },
      { id: "shop", title: "Kedai dalam talian", text: "Jual produk anda dan terima bayaran dalam talian." },
      { id: "booking", title: "Laman tempahan", text: "Pelanggan memilih tarikh dan masa." },
      { id: "invitation", title: "Laman jemputan", text: "Majlis kahwin dan acara, dengan jawapan daripada tetamu." },
      { id: "marketplace", title: "Pasaran (marketplace)", text: "Ramai penjual di satu tempat." },
      { id: "blog", title: "Blog atau berita", text: "Terbitkan artikel, berita dan kemas kini." },
    ] },
    { id: "systems", title: "Sistem", text: "Peribadi, untuk anda dan kakitangan anda.", items: [
      { id: "pos", title: "Sistem jualan (POS)", text: "Jualan di kaunter dan resit." },
      { id: "orders", title: "Pesanan", text: "Setiap pesanan, daripada diterima hingga dihantar." },
      { id: "stock", title: "Stok", text: "Apa yang ada dan apa yang hampir habis." },
      { id: "invoicing", title: "Invois", text: "Sebut harga, invois dan siapa yang belum bayar." },
      { id: "customers", title: "Pelanggan (CRM)", text: "Siapa yang perlu dihubungi semula, serta rekod mereka." },
      { id: "jobs", title: "Penjejakan kerja", text: "Setiap kerja, status dan harganya." },
      { id: "staff", title: "Kakitangan (HR)", text: "Kehadiran, cuti dan gaji." },
      { id: "membership", title: "Keahlian", text: "Ahli, mata ganjaran dan pembaharuan." },
      { id: "erp", title: "ERP", text: "Jualan, stok, akaun dan kakitangan dalam satu sistem." },
    ] },
  ],
};

export const hero = {
  pill: "Ditubuhkan pada 2026",
  pillMuted: "Syarikat ICT",
  h1: "Kami membina aplikasi web, sistem dan laman web",
  lead: jualTanahText(
    erpText(
      "Metro's ialah syarikat ICT yang ditubuhkan pada 2026. Kami membina untuk diri sendiri dan untuk perniagaan lain. Tiga aplikasi kami sendiri sudah dilancarkan: anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital, dan Estro, kedai piring hitam. Begitu juga Heritage.Clo, kedai pakaian dalam talian dengan ERP sendiri, yang pertama kami bina untuk orang lain. Jual Tanah, pasaran tanah, sedang dibangunkan.",
      "Metro's ialah syarikat ICT yang ditubuhkan pada 2026. Kami membina untuk diri sendiri dan untuk perniagaan lain. Tiga aplikasi kami sendiri sudah dilancarkan: anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital, dan Estro, kedai piring hitam. Begitu juga Heritage.Clo, kedai pakaian dalam talian, yang pertama kami bina untuk orang lain. Jual Tanah, pasaran tanah, sedang dibangunkan.",
    ),
    "Metro's ialah syarikat ICT yang ditubuhkan pada 2026. Kami membina untuk diri sendiri dan untuk perniagaan lain. Tiga aplikasi kami sendiri sudah dilancarkan: anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital, dan Estro, kedai piring hitam. Begitu juga Heritage.Clo, kedai pakaian dalam talian, yang pertama kami bina untuk orang lain. Satu projek baharu akan datang.",
  ),
  primary: "Lihat produk kami",
  secondary: "Hubungi kami",
  windowLabel: "Logo Metro's, dilukis dengan tangan, di atas lanskap hijau yang dicat",
};

export const productsSection = {
  title: jualTanahText("Produk Metro's: anana, PHYLLA, Heritage.Clo, Estro dan Jual Tanah", "Produk Metro's: anana, PHYLLA, Heritage.Clo, Estro dan projek baharu"),
  description: jualTanahText(
    erpText(
      "Semua yang telah dibina oleh Metro's setakat ini. anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital, Estro, kedai piring hitam, dan Heritage.Clo, kedai pakaian dengan ERP sendiri yang dibina bersama rakan kongsi, sudah dilancarkan. Jual Tanah, pasaran tanah, sedang dibangunkan.",
      "Semua yang telah dibina oleh Metro's setakat ini. anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital, Estro, kedai piring hitam, dan Heritage.Clo, kedai pakaian yang dibina bersama rakan kongsi, sudah dilancarkan. Jual Tanah, pasaran tanah, sedang dibangunkan.",
    ),
    "Semua yang telah dibina oleh Metro's setakat ini. anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital, Estro, kedai piring hitam, dan Heritage.Clo, kedai pakaian yang dibina bersama rakan kongsi, sudah dilancarkan. Satu projek baharu akan datang.",
  ),
  h1: "Aplikasi dari Metro's, setiap satu untuk satu masalah",
  lead: jualTanahText(
    erpText(
      "anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital dengan ERP sendiri, Estro, kedai piring hitam, dan Heritage.Clo, kedai pakaian dengan ERP sendiri yang kami bina bersama rakan kongsi, sudah dilancarkan. Jual Tanah, pasaran tanah dengan ERP sendiri, sedang dibangunkan. Kami boleh membina yang serupa dengan mana-mana satu untuk perniagaan anda, untuk dibeli atau disewa secara bulanan.",
      "anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital, Estro, kedai piring hitam, dan Heritage.Clo, kedai pakaian yang kami bina bersama rakan kongsi, sudah dilancarkan. Jual Tanah, pasaran tanah, sedang dibangunkan. Kami boleh membina yang serupa dengan mana-mana satu untuk perniagaan anda, untuk dibeli atau disewa secara bulanan.",
    ),
    "anana, penjana kad kahwin, PHYLLA, kad jemputan kahwin digital, Estro, kedai piring hitam, dan Heritage.Clo, kedai pakaian yang kami bina bersama rakan kongsi, sudah dilancarkan. Satu projek baharu akan datang. Kami boleh membina yang serupa dengan mana-mana satu untuk perniagaan anda, untuk dibeli atau disewa secara bulanan.",
  ),
  pictures: {
    anana: "Halaman utama anana: Your wedding invitation, beautifully online",
    "heritage-clo": "Halaman utama Heritage.Clo: Shirts, and shirts made to your design, di atas foto sepenuh skrin",
    estro: "Halaman utama Estro, kedai piring hitam yang menjual ke seluruh Asia Tenggara",
    "jual-tanah": "Halaman utama Jual Tanah: Platform jual tanah TERBAIK di Malaysia, di sebelah gambar tanah",
    phylla: "Halaman utama PHYLLA: Jemputan yang seistimewa hari bahagia anda, dengan setangkai bunga ros",
  } as Record<string, string>,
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
    "Metro's bermula pada 2026. Kami membina aplikasi web, sistem dan laman web untuk diri sendiri dan <strong>untuk perniagaan lain</strong>, dan terus menjaganya selepas dilancarkan. anana ialah aplikasi pertama kami, dan Heritage.Clo pula yang pertama kami bina untuk orang lain.",
  work: [
    { icon: "apps", title: "Aplikasi kami sendiri", text: jualTanahText("Kami membina aplikasi sendiri, setiap satu untuk satu masalah. anana, PHYLLA dan Estro sudah dilancarkan, manakala Jual Tanah sedang dibangunkan.", "Kami membina aplikasi sendiri, setiap satu untuk satu masalah. anana, PHYLLA dan Estro sudah dilancarkan, dan satu projek baharu akan datang.") },
    { icon: "client", title: "Kerja untuk perniagaan lain", text: erpText("Kami membina laman web, aplikasi web dan sistem, termasuk ERP, untuk pelanggan dan rakan kongsi, untuk dibeli terus atau disewa secara bulanan. Heritage.Clo, kedai pakaian dengan ERP sendiri, ialah yang pertama.", "Kami membina laman web, aplikasi web dan sistem untuk pelanggan dan rakan kongsi, untuk dibeli terus atau disewa secara bulanan. Heritage.Clo, kedai pakaian, ialah yang pertama.") },
    { icon: "run", title: "Mengendalikan aplikasi yang kami lancarkan", text: "Selepas dilancarkan, kami menjadi hos aplikasi kami, membaiki apa yang rosak dan terus mengemas kininya." },
  ],
};

export const offer = {
  label: "Satu seperti ini, untuk perniagaan anda",
  h2: (name?: string) => (name ? `Suka ${name}? Dapatkan satu seperti itu, untuk dibeli atau disewa` : "Dapatkan yang serupa untuk perniagaan anda, untuk dibeli atau disewa"),
  lead: (_name?: string) =>
    "Kami membinanya untuk perniagaan anda, dengan jenama anda dan ciri yang anda perlukan. Kemudian anda beli terus atau sewa secara bulanan.",
  items: [
    {
      icon: "key",
      title: "Beli sistem anda",
      text: "Anda bayar sekali untuk pembinaan dan sistem itu menjadi milik anda. Jika mahu, kami boleh terus menjadi hos dan menjaganya.",
      points: ["Satu harga, bayar sekali", "Sistem itu milik anda", "Hosting dan penjagaan daripada kami, jika anda mahu"],
    },
    {
      icon: "calendar",
      title: "Sewa sistem anda",
      text: "Anda bayar secara bulanan, jadi bayaran pendahuluan jauh lebih rendah dan anda boleh mula lebih awal. Selagi anda menyewa, kami menjadi hos sistem itu, membaikinya dan mengemas kininya.",
      points: ["Bayaran pendahuluan lebih rendah", "Hosting, pembaikan dan kemas kini termasuk", "Penambahbaikan baharu apabila kami membuatnya"],
    },
  ],
  cta: "Minta harga daripada kami",
  ctaHref: "/ms?topic=sewa#contact-form",
};

export const contact = {
  h2: "Tulis kepada Metro's",
  text: "Beritahu kami apa yang anda fikirkan, sama ada sistem untuk dibeli atau disewa, perkongsian, jawatan kosong atau soalan media. Kami membalas melalui e-mel.",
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
  interest: "Saya berminat dengan:",
  direct: "Atau tulis terus kepada kami:",
  submit: "Hantar mesej anda",
  sent: "Mesej anda sedang dihantar. Kami akan membalas melalui e-mel.",
  note: "Butang hantar membuka aplikasi e-mel anda dengan mesej yang sedia untuk dihantar.",
};

export const closing = {
  h2: "Aplikasi dari Metro's",
  lede: "Syarikat ICT yang membina aplikasi web, sistem dan laman web, untuk diri sendiri dan orang lain.",
  productsTitle: "Produk",
  companyTitle: "Metro's",
  companyLinks: [
    { label: "Tentang kami", href: "/ms#about" },
    { label: "Produk", href: "/ms-products" },
    { label: "Contoh", href: "/ms-showcase" },
    { label: "Tulis kepada kami", href: "/ms#contact-form" },
    { label: "Privasi", href: "/ms-privacy" },
  ],
  copyright: "© 2026 Metro's · METROS WORLD, 202603325896 (003916023-D)",
};
