/**
 * Logged-out page sweep. For each page at 375 and 1440: status, console errors, failed requests, one h1, sideways scroll,
 * clipped text, broken images, axe (every impact), tap-target size, load times, screenshot, links, rendered text.
 * Split it to run parts at the same time: node e2e/qa/sweep.mjs <part> <parts> [baseUrl] [shotDir]
 * Writes sweep-<part>.json to e2e/qa/out (or QA_OUT). QA_ONLY=<text> keeps only paths with that text.
 * Read-only: it only opens pages. Exits 1 when a page has a problem.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const part = Number(process.argv[2] ?? 0);
const parts = Number(process.argv[3] ?? 1);
const BASE = (process.argv[4] ?? "https://missing-years.vercel.app").replace(/\/$/, "");
const SHOTS = process.argv[5] ?? "e2e/qa/out/shots";
mkdirSync(SHOTS, { recursive: true });
const OUT = process.env.QA_OUT ?? "e2e/qa/out";
mkdirSync(OUT, { recursive: true });

const works = JSON.parse(readFileSync("data/live/verified.json", "utf8"));
const pick = new Map();
for (const w of works) {
  const a = w.record.artwork;
  const key = `${a.museum}|${w.label.result}|${w.label.gap_kind ?? ""}`;
  if (!pick.has(key)) pick.set(key, `/work/${a.museum}/${encodeURIComponent(a.object_id)}`);
}
const longest = (f) => {
  const a = works.reduce((m, w) => (f(w.record.artwork).length > f(m.record.artwork).length ? w : m)).record.artwork;
  return `/work/${a.museum}/${encodeURIComponent(a.object_id)}`;
};
// Works AI has not checked are made on the first visit, not at build time, so they can break on their own: take one per museum.
const checked = new Set(works.map((w) => `${w.record.artwork.museum}/${w.record.artwork.object_id}`));
const unchecked = ["aic", "cma", "nga", "rijks", "puam", "mia"].flatMap((m) => {
  const row = JSON.parse(gunzipSync(readFileSync(`data/live/index/${m}.json.gz`)).toString("utf8")).find((r) => !checked.has(`${m}/${r[0]}`));
  return row ? [`/work/${m}/${encodeURIComponent(row[0])}`] : [];
});
const MISSING = "/work/aic/does-not-exist";
const all = [...new Set([
  "/", "/explore", "/try", "/lens", "/compare", "/packet", "/data", "/questions", "/method", "/experts", "/about",
  "/museum/aic", "/museum/cma", "/museum/nga", "/museum/rijks", "/museum/puam", "/museum/mia", MISSING, ...unchecked,
  "/work/cma/149041", ...pick.values(), longest((a) => a.title), longest((a) => a.provenance_text), longest((a) => a.artist),
])].filter((p) => p.includes(process.env.QA_ONLY ?? ""));
const mine = all.filter((_, i) => i % parts === part);
const name = (p) => (p === "/" ? "home" : p.slice(1).replace(/[^\w.-]+/g, "_"));

const browser = await chromium.launch();
const out = [];
for (const path of mine) {
  for (const width of [375, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 375 ? 812 : 900 }, isMobile: width === 375, hasTouch: width === 375 });
    const page = await ctx.newPage();
    const r = { base: BASE, path, width, console: [], failed: [] };
    page.on("pageerror", (e) => r.console.push(`pageerror: ${e.message}`));
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && r.console.push(`${m.type()}: ${m.text()}`));
    page.on("response", (s) => s.status() >= 400 && r.failed.push(`${s.status()} ${s.url()}`));
    await page.addInitScript(() => {
      window.__q = { lcp: 0, cls: 0 };
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__q.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__q.cls += e.value; })).observe({ type: "layout-shift", buffered: true });
    });
    try {
      const res = await page.goto(BASE + path, { timeout: 45_000, waitUntil: "load" });
      r.status = res?.status();
      await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => (r.neverIdle = true));
      Object.assign(r, await page.evaluate((wide) => {
        const nav = performance.getEntriesByType("navigation")[0];
        const vis = (e) => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 1 && b.height > 1 && s.visibility !== "hidden" && s.display !== "none"; };
        const label = (e) => `${e.tagName.toLowerCase()} "${(e.innerText || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 60)}"`;
        const scroller = (e) => { for (let p = e.parentElement; p; p = p.parentElement) if (/(auto|scroll|hidden)/.test(getComputedStyle(p).overflowX)) return true; return false; };
        const els = [...document.querySelectorAll("main *, header *, footer *")].slice(0, 6000);
        const clipped = els.filter((e) => { const s = getComputedStyle(e); return vis(e) && /(hidden|clip)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 2 && e.innerText?.trim() && !e.classList.contains("sr-only"); }).slice(0, 8).map(label);
        const outside = els.filter((e) => vis(e) && e.getBoundingClientRect().right > wide + 1 && !scroller(e)).slice(0, 8).map(label);
        const small = wide < 500 ? [...document.querySelectorAll("a,button,input,select,summary")].slice(0, 3000).filter((e) => vis(e) && !e.closest("p,li p,td") && e.getBoundingClientRect().height < 24).map(label) : [];
        const links = [...new Set([...document.querySelectorAll("a[href]")].map((a) => a.href))];
        return {
          title: document.title, desc: document.querySelector('meta[name="description"]')?.content, h1: [...document.querySelectorAll("h1")].map((h) => h.innerText),
          overflow: document.documentElement.scrollWidth - wide, outside, clipped, small: { n: small.length, first: [...new Set(small)].slice(0, 6) },
          brokenImg: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src), dom: document.querySelectorAll("*").length,
          ttfb: Math.round(nav.responseStart), dcl: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), htmlBytes: nav.decodedBodySize, wire: nav.encodedBodySize,
          lcp: Math.round(window.__q.lcp), cls: Math.round(window.__q.cls * 1000) / 1000, height: document.documentElement.scrollHeight,
          links: links.length > 400 ? [...links.filter((l) => !/\/work\//.test(l)), ...links.filter((l) => /\/work\//.test(l)).slice(0, 10)] : links,
          text: document.body.innerText.slice(0, 150_000),
        };
      }, width)); // the asked-for width: on a phone view innerWidth grows with wide content and would hide the problem
      await page.screenshot({ path: `${SHOTS}/${name(path)}-${width}.png`, clip: { x: 0, y: 0, width, height: Math.min(r.height, 6000) }, fullPage: true });
      // Big museum lists are thousands of identical rows inside closed <details>; axe times out on them, so keep three of each.
      if (r.dom > 8000) { r.axeTrimmed = true; await page.evaluate(() => document.querySelectorAll("details ul").forEach((u) => [...u.children].slice(3).forEach((c) => c.remove()))); }
      const axe = await new AxeBuilder({ page }).analyze();
      r.axe = axe.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, target: v.nodes.slice(0, 3).map((x) => x.target.join(" ")), html: v.nodes[0].html.slice(0, 200) }));
    } catch (e) { r.crash = String(e).slice(0, 300); }
    out.push(r);
    await ctx.close();
  }
}
await browser.close();
writeFileSync(`${OUT}/sweep-${part}.json`, JSON.stringify(out, null, 1));
const problems = out.flatMap((r) => {
  const p = [];
  if (r.crash) p.push(`crash ${r.crash}`);
  if (r.status !== (r.path === MISSING ? 404 : 200)) p.push(`status ${r.status}`);
  if (r.path !== MISSING && (r.failed.length || r.console.some((c) => !c.startsWith("warning")))) p.push(`console/requests ${[...r.failed, ...r.console].join(" | ").slice(0, 200)}`);
  if (r.h1?.length !== 1) p.push(`${r.h1?.length} h1`);
  if (r.overflow > 0 || r.outside?.length) p.push(`${r.overflow} px too wide ${r.outside?.[0] ?? ""}`);
  if (r.clipped?.length) p.push(`cut off: ${r.clipped[0]}`);
  if (r.brokenImg?.length) p.push(`broken image ${r.brokenImg[0]}`);
  if (/SAMPLE DATA/.test(r.text ?? "")) p.push("SAMPLE DATA banner");
  if (r.axe?.length) p.push(`axe ${r.axe.map((a) => a.id).join(", ")}`);
  return p.map((x) => `  ${r.path} ${r.width}: ${x}`);
});
console.log([`part ${part}: ${mine.length} pages, ${out.length} views, ${problems.length} problems`, ...problems].join("\n"));
process.exitCode = problems.length ? 1 : 0;
