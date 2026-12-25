// Settings and site files that no other test would notice changing.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("Cloudflare gets the site only from main, in the production environment", () => {
  const job = read(".github/workflows/deploy.yml").split("\n  cloudflare:\n")[1].split("\n  build:\n")[0];
  assert.match(job, /if: vars\.CLOUDFLARE_DEPLOY == 'true' && github\.ref == 'refs\/heads\/main'/);
  assert.match(job, /environment: production/);
});

test("only /erp goes through the Worker, and a wrong address gets the 404 page", () => {
  const config = read("wrangler.jsonc");
  assert.match(config, /"run_worker_first": \["\/erp", "\/erp\/\*"\]/);
  assert.match(config, /"not_found_handling": "404-page"/);
  assert.ok(existsSync(new URL("../src/pages/404.astro", import.meta.url)));
});

test("the public pages have no link to the books", () => {
  assert.doesNotMatch(read("src/layouts/Base.astro"), /href="\/erp/);
});
