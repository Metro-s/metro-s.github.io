// An invoice or receipt as a PDF (A4). Written by hand, with no library: it is only text, a few lines and the logo,
// and the Worker's free plan allows very little work for one request.
import { kindOf, numberOf, replacedWords } from "./charges.ts";
import type { Charge, Company } from "./charges.ts";
import { niceDate, rm } from "./format.ts";
import { LOGO_HEIGHT, LOGO_JPEG, LOGO_WIDTH } from "./logo.ts";

const WIDTH = 595.28;
const HEIGHT = 841.89;
const LEFT = 48;
const RIGHT = WIDTH - 48;
/** Nothing but the footer goes lower than this, measured from the top. */
const LOWEST = HEIGHT - 72;

const INK = "0.07 0.07 0.07";
const GREY = "0.42 0.42 0.42";
const RULE = "0.85 0.85 0.85";
const FILL = "0.95 0.95 0.94";
const RED = "0.75 0.12 0.08";

// The PDF's built-in fonts show Windows-1252: these are its characters from 0x80 to 0x9F (\0 where it has none).
const EXTRA = "€\0‚ƒ„…†‡ˆ‰Š‹Œ\0Ž\0\0‘’“”•–—˜™š›œ\0žŸ";

/** The byte for a character in those fonts, or null if they cannot show it. */
function byteOf(char: string): number | null {
  const code = char.codePointAt(0)!;
  if ((code >= 32 && code <= 126) || (code >= 160 && code <= 255)) return code;
  const at = code < 32 ? -1 : EXTRA.indexOf(char);
  return at < 0 ? null : 0x80 + at;
}

/** Whether every character can be shown on an invoice or receipt. */
export const canPrint = (text: string) => [...text].every((char) => char === "\n" || byteOf(char) !== null);

/** A PDF string, in ASCII only. */
function literal(text: string): string {
  let out = "";
  for (const char of text) {
    const byte = byteOf(char) ?? 63;
    if (byte === 40 || byte === 41 || byte === 92) out += `\\${char}`;
    else if (byte >= 32 && byte <= 126) out += String.fromCharCode(byte);
    else out += `\\${byte.toString(8).padStart(3, "0")}`;
  }
  return `(${out})`;
}

// How wide the characters 32 to 126 are, in thousandths of the size (Adobe's figures for these fonts).
const WIDTHS = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];
const BOLD_WIDTHS = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611,
  975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
  333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];

function textWidth(text: string, size: number, bold: boolean): number {
  const widths = bold ? BOLD_WIDTHS : WIDTHS;
  let total = 0;
  for (const char of text) total += widths[char.charCodeAt(0) - 32] ?? 556;
  return (total * size) / 1000;
}

/** Splits text into lines that fit, keeping its own line breaks. A word longer than a line is cut. */
function wrap(text: string, size: number, bold: boolean, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const longer = line ? `${line} ${word}` : word;
      if (textWidth(longer, size, bold) <= width) {
        line = longer;
        continue;
      }
      if (line) lines.push(line);
      line = word;
      while (textWidth(line, size, bold) > width) {
        let cut = line.length - 1;
        while (cut > 1 && textWidth(line.slice(0, cut), size, bold) > width) cut--;
        lines.push(line.slice(0, cut));
        line = line.slice(cut);
      }
    }
    lines.push(line);
  }
  return lines;
}

interface Style { size?: number; bold?: boolean; colour?: string; right?: boolean }

export function documentPdf(charge: Charge, company: Company): Uint8Array {
  const receipt = kindOf(charge) === "receipt";
  const number = numberOf(charge);
  const pages: string[][] = [[]];
  /** How far down the page we are. PDF measures from the bottom, so the drawing functions turn it over. */
  let y = 0;

  const draw = (op: string) => pages[pages.length - 1].push(op);
  const at = (down: number) => (HEIGHT - down).toFixed(2);
  const text = (x: number, down: number, value: string, { size = 10, bold = false, colour = INK, right = false }: Style = {}) => {
    const from = right ? x - textWidth(value, size, bold) : x;
    draw(`BT /F${bold ? 2 : 1} ${size} Tf ${colour} rg ${from.toFixed(2)} ${at(down)} Td ${literal(value)} Tj ET`);
  };
  const rule = (down: number, colour = RULE) => draw(`${colour} RG 0.75 w ${LEFT} ${at(down)} m ${RIGHT.toFixed(2)} ${at(down)} l S`);
  const newPage = () => {
    pages.push([]);
    y = 56;
  };
  /** Starts a new page if `height` more would not fit. */
  const room = (height: number) => {
    if (y + height <= LOWEST) return false;
    newPage();
    return true;
  };
  /** Writes lines one under the other from where we are. */
  const write = (lines: string[], step: number, style: Style = {}, x = LEFT) => {
    for (const line of lines) {
      room(step);
      y += step;
      text(x, y, line, style);
    }
  };
  const label = (value: string) => write([value.toUpperCase()], 24, { size: 8, bold: true, colour: GREY });

  // The logo and who it is from, on the left; what it is, on the right.
  const logoWidth = 120;
  const logoHeight = (logoWidth * LOGO_HEIGHT) / LOGO_WIDTH;
  draw(`q ${logoWidth} 0 0 ${logoHeight.toFixed(2)} ${LEFT} ${at(40 + logoHeight)} cm /Logo Do Q`);

  text(RIGHT, 62, receipt ? "RECEIPT" : "INVOICE", { size: 24, bold: true, right: true });
  text(RIGHT, 82, number, { size: 11, right: true });
  text(RIGHT, 100, `Date: ${niceDate(receipt ? charge.paid_on! : charge.issued_on)}`, { colour: GREY, right: true });

  y = 92;
  write(wrap(company.name, 11, true, 280), 14, { size: 11, bold: true });
  const about = [company.reg_no, company.address, company.email, company.phone].filter(Boolean).join("\n");
  if (about) write(wrap(about, 9, false, 280), 12, { size: 9, colour: GREY });
  y += 6;

  label(receipt ? "Received from" : "Bill to");
  write(wrap(charge.client_name, 12, true, 320), 16, { size: 12, bold: true });
  if (charge.client_address) write(wrap(charge.client_address, 10, false, 320), 13);

  // The table.
  const QTY = 362;
  const PRICE = 456;
  const AMOUNT = RIGHT - 8;
  const headings = () => {
    draw(`${FILL} rg ${LEFT} ${at(y + 22)} ${(RIGHT - LEFT).toFixed(2)} 22 re f`);
    const style = { size: 8, bold: true, colour: GREY };
    text(LEFT + 8, y + 14, "DESCRIPTION", style);
    text(QTY, y + 14, "QTY", { ...style, right: true });
    text(PRICE, y + 14, "PRICE (RM)", { ...style, right: true });
    text(AMOUNT, y + 14, "AMOUNT (RM)", { ...style, right: true });
    y += 22;
  };
  y += 24;
  room(60);
  headings();
  for (const item of charge.items) {
    const lines = wrap(item.description, 10, false, QTY - 44 - LEFT);
    const height = lines.length * 13 + 12;
    if (room(height)) headings();
    lines.forEach((line, i) => text(LEFT + 8, y + 16 + i * 13, line));
    text(QTY, y + 16, String(item.qty), { right: true });
    text(PRICE, y + 16, rm(item.unitSen).slice(3), { right: true });
    text(AMOUNT, y + 16, rm(item.qty * item.unitSen).slice(3), { right: true });
    y += height;
    rule(y);
  }

  room(48);
  y += 28;
  text(PRICE, y, receipt ? "TOTAL PAID" : "AMOUNT DUE", { size: 10, bold: true, right: true });
  text(AMOUNT, y, rm(charge.total_sen), { size: 16, bold: true, right: true });
  if (charge.replaces) {
    y += 8;
    write([`Replaces ${replacedWords(charge)}.`], 16);
  }

  if (receipt) {
    y += 8;
    write([`Paid by ${charge.method} on ${niceDate(charge.paid_on!)}.`], 16);
    if (charge.invoice_no) write([`For invoice ${charge.invoice_no}.`], 14);
    write(["Thank you."], 14);
  } else {
    room(90);
    label("How to pay");
    const bank = [company.bank_name, company.bank_holder, company.bank_account].filter(Boolean).join("\n");
    if (bank) write(wrap(bank, 10, false, 320), 14);
    write([`Please use ${number} as the payment reference.`], 14);
  }

  if (charge.note) {
    label("Note");
    write(wrap(charge.note, 10, false, RIGHT - LEFT), 14);
  }

  // On every page: the footer, and the stamp of a cancelled one.
  pages.forEach((ops, i) => {
    y = 0;
    const onThis = (op: string) => ops.push(op);
    const small = (x: number, down: number, value: string, right = false) =>
      onThis(`BT /F1 8 Tf ${GREY} rg ${(right ? x - textWidth(value, 8, false) : x).toFixed(2)} ${at(down)} Td ${literal(value)} Tj ET`);
    onThis(`${RULE} RG 0.75 w ${LEFT} ${at(HEIGHT - 50)} m ${RIGHT.toFixed(2)} ${at(HEIGHT - 50)} l S`);
    small(LEFT, HEIGHT - 36, `This ${receipt ? "receipt" : "invoice"} was made by computer and needs no signature.`);
    small(RIGHT, HEIGHT - 36, `${number} · Page ${i + 1} of ${pages.length}`, true);
    if (charge.cancelled_on) onThis(`q /Faded gs BT /F2 80 Tf ${RED} rg 0.866 0.5 -0.5 0.866 112 300 Tm (CANCELLED) Tj ET Q`);
  });

  return assemble(pages.map((ops) => ops.join("\n")), `${receipt ? "Receipt" : "Invoice"} ${number}`);
}

/** Puts the drawn pages into a PDF file. */
function assemble(pages: string[], title: string): Uint8Array {
  const encoder = new TextEncoder();
  const logo = Uint8Array.from(atob(LOGO_JPEG), (char) => char.charCodeAt(0));
  // 1 catalogue, 2 page list, 3 and 4 fonts, 5 logo, 6 title, then each page and its drawing.
  const objects: (string | [string, Uint8Array])[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${pages.map((_, i) => `${7 + i * 2} 0 R`).join(" ")}] /Count ${pages.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    [`<< /Type /XObject /Subtype /Image /Width ${LOGO_WIDTH} /Height ${LOGO_HEIGHT} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.length} >>`, logo],
    `<< /Title ${literal(title)} /Producer (metros.my) >>`,
  ];
  pages.forEach((drawing, i) => {
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${WIDTH} ${HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Logo 5 0 R >> /ExtGState << /Faded << /ca 0.3 >> >> >> /Contents ${8 + i * 2} 0 R >>`);
    // The drawing is ASCII, so its length in letters is its length in bytes.
    objects.push([`<< /Length ${drawing.length} >>`, encoder.encode(drawing)]);
  });

  const parts: Uint8Array[] = [];
  let size = 0;
  const put = (part: string | Uint8Array) => {
    const bytes = typeof part === "string" ? encoder.encode(part) : part;
    parts.push(bytes);
    size += bytes.length;
  };
  put("%PDF-1.4\n%");
  put(new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3, 0x0a])); // tells programs the file is not plain text
  const offsets = objects.map((object, i) => {
    const start = size;
    const [head, stream] = typeof object === "string" ? [object, null] : object;
    put(`${i + 1} 0 obj\n${head}\n`);
    if (stream) {
      put("stream\n");
      put(stream);
      put("\nendstream\n");
    }
    put("endobj\n");
    return start;
  });
  const table = size;
  put(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("")}`);
  put(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${table}\n%%EOF\n`);

  const file = new Uint8Array(size);
  let to = 0;
  for (const part of parts) {
    file.set(part, to);
    to += part.length;
  }
  return file;
}
