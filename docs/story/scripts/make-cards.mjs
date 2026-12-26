#!/usr/bin/env node
// cards.html -> one 1600x900 PNG per card in docs/story/cards/. Run after fill-talk.mjs.
import { chromium } from "@playwright/test";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const STORY = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1600, height: 900 } });
await p.goto(pathToFileURL(join(STORY, "cards.html")).href); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
const cards = await p.locator(".card").all();
import { mkdirSync } from "node:fs";
const VID = join(STORY, "_video", "frames"); mkdirSync(VID, { recursive: true });
for (const c of cards) { const id = await c.getAttribute("id"), name = await c.getAttribute("data-name"); if (!(await c.getAttribute("class")).includes("vid")) await c.screenshot({ path: join(STORY, "cards", `${id.slice(1)}-${name}.png`) }); }
// video frames: same cards at 1760x990 (x1.1) so they fit a 1920x1080 frame with a caption strip underneath
const hd = await (await br.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.1 })).newPage();
await hd.goto(pathToFileURL(join(STORY, "cards.html")).href); await hd.evaluate(() => document.fonts.ready); await hd.waitForTimeout(500);
for (const c of await hd.locator(".card").all()) { const id = await c.getAttribute("id"); await c.screenshot({ path: join(VID, `${id}.png`) }); }
console.log("cards", cards.length); await br.close();
