// Metro's site: a static build for GitHub Pages at https://metros.my (custom domain, the root, no base path).
import { defineConfig } from "astro/config";
import { rm } from "node:fs/promises";
import { SHOW_JUALTANAH } from "./src/content/flags.ts";

// Everything in public/ is published as it is, so a locked project's pictures are removed from the build.
const leaveOutLocked = {
  name: "leave-out-locked",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      if (!SHOW_JUALTANAH) await rm(new URL("assets/jualtanah/", dir), { recursive: true, force: true });
    },
  },
};

export default defineConfig({
  site: "https://metros.my",
  base: "/",
  output: "static",
  build: { format: "file", inlineStylesheets: "never" },
  compressHTML: false,
  integrations: [leaveOutLocked],
});
