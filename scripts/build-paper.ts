/** Writes docs/PAPER.md and public/paper.pdf from the same text the /method page shows. Run: node scripts/build-paper.ts */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { LiveStats } from "../lib/live/types.ts";
import { buildPaper, paperHtml, paperMarkdown } from "../lib/paper.ts";
import type { Manifest } from "../lib/dataset.ts";

const root = process.cwd();
const stats = LiveStats.parse(JSON.parse(readFileSync(path.join(root, "data/live/stats.json"), "utf8")));
const manifest = JSON.parse(readFileSync(path.join(root, "public/data/manifest.json"), "utf8")) as Manifest;
const paper = buildPaper(stats, manifest);

writeFileSync(path.join(root, "docs/PAPER.md"), paperMarkdown(paper));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(paperHtml(paper));
  await page.pdf({ path: path.join(root, "public/paper.pdf"), format: "Letter", margin: { top: "0.8in", bottom: "0.8in", left: "0.9in", right: "0.9in" }, printBackground: true });
} finally {
  await browser.close();
}
process.stdout.write("wrote docs/PAPER.md and public/paper.pdf\n");
