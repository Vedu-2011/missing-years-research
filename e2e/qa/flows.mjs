// Uses each interactive part of the site like a visitor. Never sends anything: mail links are read, not opened.
// node e2e/qa/flows.mjs <width> [baseUrl] [shotDir] [flow,flow]   (flows: search try explore compare ask keyboard)
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { mkdirSync } from "node:fs";

const width = Number(process.argv[2] ?? 375);
const BASE = process.argv[3] ?? "https://missing-years.vercel.app";
const SHOTS = process.argv[4] ?? "e2e/qa/out/flows";
mkdirSync(SHOTS, { recursive: true });
const verified = JSON.parse(readFileSync("data/live/verified.json", "utf8"));
const gapWork = (m) => verified.find((w) => w.record.artwork.museum === m && w.label.result === "Has a gap" && w.label.gap_years.length)?.record.artwork.object_id;

const browser = await chromium.launch();
const results = [];
async function flow(name, fn) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
  const page = await ctx.newPage();
  page.setDefaultTimeout(12_000);
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
  page.on("pageerror", (e) => errors.push(`crash: ${e.message.slice(0, 160)}`));
  const notes = [];
  const check = (ok, what) => notes.push(`${ok ? "ok" : "FAIL"} ${what}`);
  try {
    await fn(page, check);
  } catch (e) {
    notes.push(`FAIL stopped: ${e.message.split("\n")[0].slice(0, 200)}`);
  }
  if (errors.length) notes.push(`FAIL console: ${[...new Set(errors)].join(" | ")}`);
  await page.screenshot({ path: `${SHOTS}/flow-${name}-${width}.png` }).catch(() => {});
  results.push({ name, notes });
  await ctx.close();
}
const open = (page, p) => page.goto(BASE + p, { waitUntil: "load", timeout: 40_000 });
const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

const jobs = {
  search: async (page, check) => {
    await open(page, "/");
    const box = page.getByLabel("Search by title or artist");
    await box.scrollIntoViewIfNeeded();
    const status = page.locator("#search p[aria-live]");
    await page.waitForFunction(() => /works?|not working/.test(document.querySelector("#search p[aria-live]")?.textContent ?? ""));
    check(/works/.test(await status.innerText()), `first list: "${await status.innerText()}"`);
    // Wait for the answer to this very question, so an old list can't pass for a new one.
    const answer = (key, value) => page.waitForResponse((r) => r.url().includes("/api/search") && new URL(r.url()).searchParams.get(key) === value);
    let reply = answer("q", "rembrandt");
    await box.fill("rembrandt");
    check((await reply).ok(), "the search for rembrandt answers");
    await page.waitForTimeout(400);
    check(/^[\d,]+ works/.test(await status.innerText()), `"rembrandt": "${await status.innerText()}"`);
    const before = await page.locator("#search li").count();
    await page.getByRole("button", { name: "Show more" }).click();
    await page.waitForTimeout(2000);
    check((await page.locator("#search li").count()) > before, `Show more: ${before} -> ${await page.locator("#search li").count()}`);
    for (const [chip, key, value] of [["Has a gap (either kind)", "status", "Has a gap"], ["Not checked by AI yet", "status", "not-checked"], ["Older objects (before 1500)", "made", "before-1500"]]) {
      reply = answer(key, value);
      await page.locator("#search").getByRole("button", { name: chip, exact: true }).click();
      const total = (await (await reply).json()).total;
      await page.waitForTimeout(400);
      check((await status.innerText()).startsWith(`${total.toLocaleString("en-US")} work`), `filter ${chip}: "${await status.innerText()}"`);
      if (value === "not-checked") {
        const href = await page.locator("#search li a").first().getAttribute("href");
        const r = await page.request.get(BASE + href);
        check(r.ok(), `an unchecked result opens: ${href} ${r.status()}`);
      }
    }
    await box.fill("zzzz qqqq");
    await page.waitForTimeout(1500);
    check(/^0 works/.test(await status.innerText()), `no match: "${await status.innerText()}"`);
    check(await noSideways(page), "no sideways scroll");
  },
  try: async (page, check) => {
    await open(page, "/try");
    const examples = page.locator("section ul button");
    const n = await examples.count();
    check(n > 0, `${n} examples`);
    for (let i = 0; i < n; i++) {
      await examples.nth(i).click();
      await page.waitForTimeout(400);
      check((await page.getByTestId("try-reason").innerText()).length > 10, `example ${i + 1}: ${(await page.getByTestId("try-reason").innerText()).slice(0, 90)}`);
    }
    const box = page.getByLabel("Provenance text");
    for (const [name, text] of [["empty", ""], ["nonsense", "???? 🙂 <b>x</b>"], ["one long word", "x".repeat(3000)], ["gap", "Anna Weiss, Vienna, by 1930; sold 1950 to Karl Braun, Berlin."]]) {
      await box.fill(text);
      await page.getByRole("button", { name: "Read this text" }).click();
      await page.waitForTimeout(400);
      const said = (await page.getByTestId("try-reason").count()) ? await page.getByTestId("try-reason").innerText() : "(no result shown)";
      check(!/undefined|NaN|\[object/.test(said) && said !== "(no result shown)", `${name}: ${said.slice(0, 110)}`);
      check(await noSideways(page), `${name}: no sideways scroll`);
    }
  },
  explore: async (page, check) => {
    await open(page, "/explore");
    const cells = page.getByRole("region", { name: /Year grid/ }).getByRole("button");
    await cells.first().waitFor();
    check((await cells.count()) > 50, `${await cells.count()} year cells`);
    await cells.nth(3).click();
    await page.waitForTimeout(800);
    check(await page.locator("#cell-title").isVisible(), `cell opens: ${await page.locator("#cell-title").innerText()}`);
    const first = page.locator("section[aria-labelledby=cell-title] a").first();
    if (await first.count()) {
      const href = await first.getAttribute("href");
      const r = await page.request.get(BASE + href);
      check(r.ok(), `first work in the cell ${href} ${r.status()}`);
    }
    await cells.nth(3).focus();
    await page.keyboard.press("ArrowRight");
    check(await cells.nth(4).evaluate((e) => e === document.activeElement), "arrow key moves to the next year");
    const chips = page.locator("section[aria-labelledby=filters] button");
    const n = await chips.count();
    for (let i = 0; i < Math.min(n, 11); i++) {
      const c = page.locator("section[aria-labelledby=filters] button").nth(i);
      if (await c.count()) await c.click();
      await page.waitForTimeout(150);
    }
    check(!/NaN|undefined/.test(await page.locator("main").innerText()), `${n} filters pressed, no NaN`);
    check(await noSideways(page), "no sideways scroll");
  },
  compare: async (page, check) => {
    await open(page, "/compare");
    const menus = page.locator("select");
    check((await menus.count()) === 2, `${await menus.count()} menus`);
    const values = await menus.first().locator("option").evaluateAll((o) => o.map((x) => x.value).filter(Boolean));
    for (let i = 0; i < values.length; i++) {
      // Each menu turns off the museum picked in the other one, so choose a museum that is still open.
      if ((await menus.nth(1).inputValue()) === values[i]) await menus.nth(1).selectOption(values.find((v) => v !== values[i] && v !== values[i - 1]));
      await menus.nth(0).selectOption(values[i]);
      const b = await menus.nth(1).inputValue();
      await page.waitForTimeout(250);
      const t = await page.locator("main").innerText();
      check(!/NaN|undefined/.test(t) && (await noSideways(page)), `${values[i]} vs ${b}: ${page.url().split("?")[1] ?? "no query"}`);
    }
  },
  ask: async (page, check) => {
    for (const m of ["aic", "cma", "nga", "rijks", "puam", "mia"]) {
      const id = gapWork(m);
      if (!id) { check(false, `${m}: no gap work found`); continue; }
      await open(page, `/work/${m}/${encodeURIComponent(id)}`);
      await page.getByRole("button", { name: "Ask the museum" }).click();
      const body = page.getByLabel(/Your message/);
      const text = await body.inputValue();
      check(text.length > 100 && !/undefined|null|NaN/.test(text), `${m}/${id}: draft ${text.length} characters`);
      check(!/looted|stolen/i.test(text), `${m}: no looted/stolen in the draft`);
      await body.fill(`${text}\nQA edit`);
      const mail = page.getByRole("link", { name: "Open in my email app" });
      if (await mail.count()) {
        const href = await mail.getAttribute("href");
        check(href.startsWith("mailto:") && decodeURIComponent(href).includes("QA edit"), `${m}: email link holds the edit (${href.length} characters, not opened)`);
      } else check((await page.getByText(/does not publish a provenance email|too long for an email link/).count()) > 0, `${m}: no email link, and the page says why`);
      await page.getByRole("button", { name: "Copy the message" }).click();
      await page.waitForTimeout(200);
      check((await page.locator("p[role=status]", { hasText: /Copied|Could not copy/ }).innerText()) === "Copied.", `${m}: copy works`);
      check(await noSideways(page), `${m}: no sideways scroll`);
    }
  },
  keyboard: async (page, check) => {
    for (const p of ["/", "/explore", "/try", "/compare", "/packet", "/data", "/lens", `/work/aic/${gapWork("aic")}`]) {
      await open(page, p);
      await page.evaluate(() => { document.activeElement?.blur(); scrollTo(0, 0); });
      const seen = [];
      let hidden = 0, noRing = [];
      for (let i = 0; i < 30; i++) {
        await page.keyboard.press("Tab");
        const s = await page.evaluate(() => {
          const e = document.activeElement;
          if (!e || e === document.body) return null;
          const c = getComputedStyle(e), r = e.getBoundingClientRect();
          return { t: `${e.tagName.toLowerCase()}:${(e.getAttribute("aria-label") ?? e.innerText ?? e.id ?? "").trim().slice(0, 28)}`, ring: (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0) || c.boxShadow.includes("3px") || c.boxShadow.includes("2px"), size: r.width > 0 && r.height > 0, on: r.bottom > 0 && r.top < innerHeight };
        });
        if (!s) break;
        seen.push(s.t);
        if (!s.size || !s.on) hidden++;
        if (!s.ring) noRing.push(s.t);
      }
      check(seen.length > 3 && !hidden && !noRing.length, `${p}: ${seen.length} stops, off-screen ${hidden}, no visible focus ${noRing.length ? [...new Set(noRing)].slice(0, 4).join(", ") : 0}; starts ${seen.slice(0, 3).join(" > ")}`);
    }
    await open(page, `/work/aic/${gapWork("aic")}`);
    const b = page.getByRole("button", { name: "Ask the museum" });
    await b.focus();
    await page.keyboard.press("Enter");
    check(await page.getByLabel(/Your message/).isVisible(), "Enter opens the Ask draft");
  },
};
const names = process.argv[5] ? process.argv[5].split(",") : Object.keys(jobs);
for (let i = 0; i < names.length; i += 2) await Promise.all(names.slice(i, i + 2).map((n) => flow(n, jobs[n])));
await browser.close();
process.exitCode = results.some((r) => r.notes.some((n) => n.startsWith("FAIL"))) ? 1 : 0;
for (const r of results) console.log(`## ${r.name} ${width}\n${r.notes.map((n) => `  ${n}`).join("\n")}`);
