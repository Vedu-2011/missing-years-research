#!/usr/bin/env node
// Screenshots every slide (1920x1080) into docs/story/shots/ and prints slides.pdf (backup for the talk).
// Run after fill-talk:  node docs/story/scripts/export-slides.mjs
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const STORY_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const url = pathToFileURL(join(STORY_DIR, "slides.html")).href;
const shots = join(STORY_DIR, "shots");
mkdirSync(shots, { recursive: true });

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("requestfailed", (r) => errors.push(`request failed: ${r.url().slice(0, 80)}`));
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  const count = await page.locator(".slide:not(.backup)").count();
  for (let n = 1; n <= count; n++) {
    await page.screenshot({ path: join(shots, `slide-${String(n).padStart(2, "0")}.png`) });
    // overflow check: any element sticking out of the 1920x1080 stage
    const over = await page.evaluate(() => {
      const s = document.querySelector(".slide.on");
      const box = s.getBoundingClientRect();
      return [...s.querySelectorAll("*")].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.bottom > box.bottom + 1 || r.right > box.right + 1;
      }).map((el) => el.tagName + "." + el.className).slice(0, 3);
    });
    if (over.length) errors.push(`slide ${n} overflows: ${over.join(", ")}`);
    await page.keyboard.press("ArrowRight");
  }
  // backup slide (press B) and the speaker view
  await page.keyboard.press("b");
  await page.screenshot({ path: join(shots, "slide-backup.png") });
  const sp = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await sp.goto(url + "?notes#7");
  await sp.evaluate(() => document.fonts.ready);
  await sp.screenshot({ path: join(shots, "speaker-view.png") });
  const pdfPage = await browser.newPage();
  await pdfPage.goto(url);
  await pdfPage.evaluate(() => document.fonts.ready);
  await pdfPage.pdf({ path: join(STORY_DIR, "slides.pdf"), width: "1920px", height: "1080px", printBackground: true });
  console.log(`${count} slides + backup -> shots/, slides.pdf`);
  if (errors.length) { console.error(errors.join("\n")); process.exitCode = 1; }
} finally {
  await browser.close();
}
