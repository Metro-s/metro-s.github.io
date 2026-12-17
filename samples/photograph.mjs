// Photographs every sample page in this folder for the Showcase page:
// public/assets/samples/<name>.webp (1440x900, opened by "See it bigger") and <name>-s.webp (720x450, the card).
// Run from the repo root: node samples/photograph.mjs
// Playwright is not a dependency of the site. If it is installed somewhere else, point at that project:
//   PLAYWRIGHT_FROM=/path/to/project/package.json   CHROMIUM_PATH=/path/to/chrome (only if Playwright cannot find one)
import { createRequire } from "node:module";
import { mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = fileURLToPath(new URL("../public/assets/samples/", import.meta.url));
const sharp = createRequire(import.meta.url)("sharp");
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)("@playwright/test");

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const problems = [];
page.on("pageerror", (e) => problems.push(e.message));
page.on("requestfailed", (r) => problems.push("could not load " + r.url()));
for (const file of readdirSync(here).filter((f) => f.endsWith(".html")).sort()) {
  const name = file.replace(".html", "");
  await page.goto(pathToFileURL(here + file).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot();
  await sharp(png).webp({ quality: 80 }).toFile(`${out}${name}.webp`);
  await sharp(png).resize(720, 450).webp({ quality: 78 }).toFile(`${out}${name}-s.webp`);
  console.log(name);
}
await browser.close();
if (problems.length) { console.error(problems.join("\n")); process.exitCode = 1; }
