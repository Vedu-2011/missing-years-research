import { chromium } from "@playwright/test";
import sharp from "sharp";
const B = "http://localhost:3061", out = new URL("../gallery/", import.meta.url).pathname;
const pages = [
  ["01-home", "/", null], ["02-work-timeline", "/work/cma/149041", null], ["03-method", "/method", null],
  ["04-data", "/data", null], ["05-questions", "/questions", null], ["06-search", "/", "search"],
];
const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
for (const [n, path, mode] of pages) {
  await p.goto(B + path, { waitUntil: "networkidle" });
  if (mode === "search") {
    const box = p.locator("input[type=search], input[type=text]").first();
    await box.fill("tureen"); await p.waitForTimeout(1500);
    await box.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 140));
  }
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${out}${n}.png` });
  await sharp(`${out}${n}.png`).extract({ left: 45, top: 0, width: 1350, height: 900 }).toFile(`${out}${n}-3x2.png`);
}
await br.close();
