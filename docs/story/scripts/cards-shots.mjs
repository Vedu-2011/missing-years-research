#!/usr/bin/env node
// Screenshots of the live site used inside the designed cards (docs/story/cards/shots/). Needs network.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const BASE = process.env.SITE || "https://missing-years.vercel.app";
const out = new URL("../cards/shots/", import.meta.url).pathname; mkdirSync(out, { recursive: true });
const br = await chromium.launch();
const hide = (p) => p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
const desk = await (await br.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })).newPage();
const shot = async (p, sel, file, pad = 0) => { const el = p.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: out + file }); };
await desk.goto(BASE + "/work/cma/149041", { waitUntil: "networkidle" }); await hide(desk);
await desk.screenshot({ path: out + "work-top.png", clip: { x: 150, y: 90, width: 1140, height: 700 } });
await desk.screenshot({ path: out + "work-strip.png", clip: { x: 150, y: 520, width: 1140, height: 340 } });
const ask = desk.getByText("Ask the museum", { exact: true }).first(); await ask.scrollIntoViewIfNeeded(); await ask.click().catch(() => {}); await desk.waitForTimeout(800);
await desk.screenshot({ path: out + "ask.png" });
await desk.goto(BASE + "/method", { waitUntil: "networkidle" }); await hide(desk); await desk.screenshot({ path: out + "method.png", clip: { x: 0, y: 0, width: 1440, height: 900 } });
await desk.goto(BASE + "/museum/aic", { waitUntil: "networkidle" }); await hide(desk); await desk.screenshot({ path: out + "museum.png", clip: { x: 0, y: 0, width: 1440, height: 900 } });
await desk.goto(BASE + "/data", { waitUntil: "networkidle" }); await hide(desk); await desk.screenshot({ path: out + "data.png", clip: { x: 0, y: 0, width: 1440, height: 900 } });
await desk.goto(BASE + "/explore", { waitUntil: "networkidle" }); await hide(desk); await desk.waitForTimeout(800); await desk.screenshot({ path: out + "explore.png", clip: { x: 0, y: 0, width: 1440, height: 900 } });
await desk.goto(BASE + "/questions", { waitUntil: "networkidle" }); await hide(desk); await desk.screenshot({ path: out + "questions.png", clip: { x: 0, y: 0, width: 1440, height: 900 } });
const ph = await (await br.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
await ph.goto(BASE + "/work/cma/149041", { waitUntil: "networkidle" }); await hide(ph); await ph.screenshot({ path: out + "phone-work.png" });
await ph.goto(BASE + "/", { waitUntil: "networkidle" }); await hide(ph); await ph.screenshot({ path: out + "phone-home.png" });
await br.close(); console.log("shots done");
