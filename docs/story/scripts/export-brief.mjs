#!/usr/bin/env node
// BRIEF.md -> brief.html (pandoc) -> brief.pdf (Playwright, Letter). Run after fill-talk.
import { execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const css = `body{font:10.2pt/1.38 Georgia,'Times New Roman',serif;color:#1c1a17;max-width:7.3in;margin:0 auto}
h1.title{font-size:19pt;margin:0 0 4pt}h2{font:600 11.5pt system-ui,sans-serif;margin:10pt 0 3pt;color:#7a5a12}
p,li{margin:3pt 0}table{border-collapse:collapse;width:100%;font-size:9.2pt;margin:4pt 0}th,td{padding:3pt 6pt;text-align:left;background:#f6f2e9;border-bottom:3px solid #fff}
th{background:#e9e1cf}ol,ul{padding-left:18pt;margin:3pt 0}a{color:inherit}`;
execFileSync("pandoc", [join(DIR, "BRIEF.md"), "-s", "--metadata", "pagetitle=Missing Years brief", "-M", `css=`, "-o", join(DIR, "brief.html"), "-H", "/dev/stdin"], { input: `<style>${css}</style>` });
const b = await chromium.launch();
try {
  const p = await b.newPage();
  await p.goto(pathToFileURL(join(DIR, "brief.html")).href);
  await p.pdf({ path: join(DIR, "brief.pdf"), format: "Letter", margin: { top: "0.5in", bottom: "0.5in", left: "0.6in", right: "0.6in" }, printBackground: true });
} finally { await b.close(); }
console.log("brief.pdf written");
