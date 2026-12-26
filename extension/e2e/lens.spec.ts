/**
 * Loads the real unpacked extension in Chromium and opens one work page per museum. The museum sites are never
 * contacted: every request to them is answered with a hand-made stand-in page (pages/museum.html), so the test runs
 * offline. Also saves the screenshots shown on the site's /lens page.
 */
import { chromium, expect, test, type BrowserContext, type Page } from "@playwright/test";
import { mkdirSync, mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const EXT = path.resolve(__dirname, "..");
const STAND_IN = readFileSync(path.join(__dirname, "pages", "museum.html"), "utf8");
const SHOTS = path.resolve(__dirname, "..", "..", "public", "lens");
type Row = [string, string, string, number[], string | null, string, string];
const data = (m: string) => JSON.parse(readFileSync(path.join(EXT, "data", `${m}.json`), "utf8")) as { works: Record<string, Row>; unchecked: Record<string, string>; site: string };
const firstKey = (m: string, pred: (r: Row) => boolean): [string, Row] => {
  const hit = Object.entries(data(m).works).find(([, r]) => pred(r));
  if (!hit) throw new Error(`no ${m} work for this test`);
  return hit;
};

let ctx: BrowserContext;
const outside: string[] = [];

test.beforeAll(async () => {
  ctx = await chromium.launchPersistentContext(mkdtempSync(path.join(os.tmpdir(), "lens-")), {
    channel: "chromium",
    headless: true,
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2, // sharp screenshots for the /lens page
    args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`],
  });
  // Answer every museum request with the stand-in; fail anything else that is not the extension itself.
  await ctx.route("**/*", async (route) => {
    const url = route.request().url();
    if (/^https:\/\/(www\.)?(artic\.edu|clevelandart\.org|nga\.gov)\//.test(url)) {
      return route.fulfill({ status: 200, contentType: "text/html", body: STAND_IN });
    }
    outside.push(url);
    return route.abort();
  });
  if (ctx.serviceWorkers().length === 0) await ctx.waitForEvent("serviceworker");
});

test.afterAll(async () => {
  await ctx?.close();
});

async function open(url: string): Promise<Page> {
  const page = await ctx.newPage();
  await page.goto(url);
  await expect(page.locator("#missing-years-lens")).toBeAttached({ timeout: 15_000 });
  return page;
}

test("Art Institute: a work with a gap shows the label, the year strip, the museum's line and the note", async () => {
  const [key, row] = firstKey("aic", (r) => r[1] === "g" && r[2] === "b" && !!r[4]);
  const page = await open(`https://www.artic.edu/artworks/${key}/some-title`);
  const card = page.locator("#missing-years-lens .card");
  await expect(page.locator("#missing-years-lens")).toHaveAttribute("data-lens-result", "Has a gap");
  await expect(card).toContainText("Gap between named owners");
  await expect(card).toContainText(row[5]);
  await expect(card).toContainText(row[4]!.slice(0, 40));
  await expect(card).toContainText("A gap is not proof of wrongdoing");
  await expect(card.locator(".cell")).toHaveCount(13);
  await expect(card.locator(".cell.gap")).toHaveCount(row[3].length);
  await expect(card.locator("a.link")).toHaveAttribute("href", `${data("aic").site}/work/aic/${row[0]}`);
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, "lens-aic-1440.png") });
  await card.screenshot({ path: path.join(SHOTS, "lens-panel.png") });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(SHOTS, "lens-aic-375.png") });
  await expect(page.locator("#missing-years-lens .mini")).toBeHidden();
  // Hide folds it to a small button and back.
  await card.getByRole("button", { name: "Hide" }).click();
  await expect(card).toBeHidden();
  await page.locator("#missing-years-lens .mini").click();
  await expect(card).toBeVisible();
  await page.close();
});

test("Cleveland: the accession number in the address finds the work", async () => {
  const [key, row] = firstKey("cma", (r) => r[1] === "s" && r[2] === "");
  const page = await open(`https://www.clevelandart.org/art/${key}`);
  const card = page.locator("#missing-years-lens .card");
  await expect(card).toContainText("Mentions seizure or forced sale");
  await expect(card).toContainText("The museum's sentence:");
  await expect(card).toContainText(row[4]!.slice(0, 30));
  await expect(card.locator(".cell")).toHaveCount(0);
  await expect(card).toContainText("A gap is not proof of wrongdoing");
  await page.screenshot({ path: path.join(SHOTS, "lens-cma-1440.png") });
  await page.close();
});

test("National Gallery: old and new addresses both work", async () => {
  const [key, row] = firstKey("nga", (r) => r[1] === "d" && !!r[4]);
  for (const url of [`https://www.nga.gov/artworks/${key}-some-title`, `https://www.nga.gov/collection/art-object-page.${key}.html`]) {
    const page = await open(url);
    const card = page.locator("#missing-years-lens .card");
    await expect(card).toContainText("names an owner for every year from 1933 to 1945");
    await expect(card).toContainText(row[5]);
    await expect(card.locator(".cell.gap")).toHaveCount(0);
    if (url.includes("/artworks/")) await page.screenshot({ path: path.join(SHOTS, "lens-nga-1440.png") });
    await page.close();
  }
});

test("works AI has not read yet, and works not in the data, say so plainly", async () => {
  const [uKey] = Object.entries(data("aic").unchecked)[0];
  const page = await open(`https://www.artic.edu/artworks/${uKey}`);
  await expect(page.locator("#missing-years-lens .card")).toContainText("Not checked by AI yet");
  await page.goto("https://www.artic.edu/artworks/999999999");
  await expect(page.locator("#missing-years-lens .card")).toContainText("Not in my data");
  await expect(page.locator("#missing-years-lens a.link")).toHaveCount(0);
  await page.close();
});

test("no panel on pages that are not a single work, and nothing is sent anywhere", async () => {
  const page = await ctx.newPage();
  await page.goto("https://www.artic.edu/collection");
  await page.waitForTimeout(1500);
  await expect(page.locator("#missing-years-lens")).toHaveCount(0);
  await page.close();
  expect(outside).toEqual([]);
});
