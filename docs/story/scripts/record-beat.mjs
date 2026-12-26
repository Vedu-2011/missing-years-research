#!/usr/bin/env node
// Records the two action beats for video v3: (a) Ask the museum drafting an email on the live site,
// (b) the real lens extension panel on a real Art Institute page (Sunset, artworks/61608). Output: docs/story/_video/beat/{ask,lens}.webm
// Env: EXT = folder of the unpacked extension (git archive origin/main extension), SITE.
import { chromium } from "@playwright/test";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { dirname, join, resolve } from "node:path"; import { fileURLToPath } from "node:url";
const OUT = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "_video", "beat");
const SITE = process.env.SITE ?? "https://missing-years.vercel.app", EXT = process.env.EXT;
const SIZE = { width: 1760, height: 990 };
fs.mkdirSync(OUT, { recursive: true });
const rec = async (page, ctx, name) => { const p = await page.video().path(); await ctx.close(); fs.renameSync(p, join(OUT, name + ".webm")); };
// (a) Ask the museum
{
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: SIZE, recordVideo: { dir: OUT, size: SIZE } });
  const p = await ctx.newPage(); await p.goto(SITE + "/work/cma/149041", { waitUntil: "networkidle" });
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  const ask = p.getByRole("button", { name: "Ask the museum" });
  await ask.scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, 200)); await p.waitForTimeout(2200);
  await ask.click(); await p.waitForTimeout(1200);
  await p.evaluate(() => window.scrollBy({ top: 420, behavior: "smooth" })); await p.waitForTimeout(5500);
  await rec(p, ctx, "ask"); await br.close();
}
// (b) lens on a real museum page
{
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(join(os.tmpdir(), "lens-")), {
    channel: "chromium", headless: true, viewport: SIZE, recordVideo: { dir: OUT, size: SIZE },
    args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`],
  });
  if (ctx.serviceWorkers().length === 0) await ctx.waitForEvent("serviceworker");
  // artic.edu answers headless browsers with a bot check, so the page document is a copy saved with curl (aic-sunset-saved.html, the museum's own page);
  // its styles and images still load from the museum's servers.
  const SAVED = fs.readFileSync(join(OUT, "aic-sunset-saved.html"), "utf8");
  await ctx.route("https://www.artic.edu/artworks/61608/sunset", (r) => r.fulfill({ status: 200, contentType: "text/html", body: SAVED }));
  const p = await ctx.newPage(); await p.goto("https://www.artic.edu/artworks/61608/sunset", { waitUntil: "domcontentloaded" });
  const lens = p.locator("#missing-years-lens"); await lens.waitFor({ state: "attached", timeout: 20000 });
  await p.waitForTimeout(3000); console.log("lens result:", await lens.getAttribute("data-lens-result"));
  await p.screenshot({ path: join(OUT, "lens-still.png") });
  await p.waitForTimeout(4500);
  await rec(p, ctx, "lens");
}
console.log("beats recorded in", OUT);
