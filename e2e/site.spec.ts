import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { namesPrivatePerson } from "../tests/private-name";

const PAGES = ["/", "/work/aic/S-101", "/work/cma/S-201", "/work/aic/S-103", "/museum/cma", "/method", "/about", "/try", "/experts", "/data", "/questions"];

for (const path of PAGES) {
  test(`${path} has no serious or critical axe issues`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  test(`${path} has no sideways scroll and says a gap is not proof`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.getByText("A gap is not proof of wrongdoing").first()).toBeVisible();
    await expect(page.getByText("SAMPLE DATA.")).toBeVisible();
  });
}

test("never uses the words looted or stolen on its own", async ({ page }) => {
  // /data is skipped: its codebook lists the keyword stems the rules look for, which includes these two words.
  for (const path of PAGES.filter((p) => p !== "/data")) {
    await page.goto(path);
    const text = (await page.locator("body").innerText()).toLowerCase();
    const loose = text.replace(/never says a work was looted or stolen/g, "");
    expect(loose, path).not.toMatch(/\blooted\b|\bstolen\b/);
  }
});

test("search and filter find a work, and the keyboard can open it", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Search by title, artist or museum").fill("harbor");
  await expect(page.getByText("1 work", { exact: true })).toBeVisible();
  await page.getByLabel("Search by title, artist or museum").fill("");
  await page.getByRole("button", { name: "Mentions seizure or forced sale" }).click();
  await expect(page.getByText("2 works", { exact: true })).toBeVisible();

  await page.getByLabel("Search by title, artist or museum").fill("mill");
  await page.getByLabel("Search by title, artist or museum").press("Tab");
  // tab through the filter buttons to the result link, then Enter
  for (let i = 0; i < 12; i++) {
    const href = await page.evaluate(() => (document.activeElement as HTMLAnchorElement | null)?.getAttribute("href"));
    if (href?.startsWith("/work/")) break;
    await page.keyboard.press("Tab");
  }
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/work\/cma\/S-201/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("River Landscape");
});

test("work page shows the quoted source sentence, the era strip and the seizure quote", async ({ page }) => {
  await page.goto("/work/cma/S-201");
  await expect(page.getByText("Mentions seizure or forced sale").first()).toBeVisible();
  await expect(page.locator("blockquote").first()).toContainText("Jakob Sternau, Berlin, by 1925.");
  await expect(page.getByRole("list", { name: /Owner each year from 1933 to 1945/ })).toBeVisible();
  // No missing years on this work, so there is nothing to ask the museum about.
  await expect(page.getByText("Ask the museum")).toHaveCount(0);
});

test("a work with missing years offers Ask the museum (turned off on sample data)", async ({ page }) => {
  await page.goto("/work/aic/S-101");
  await expect(page.getByText("Has a gap").first()).toBeVisible();
  await expect(page.getByText("Turned off for sample works")).toBeVisible();
});

test("skip link is the first stop for keyboard users", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
});

test("unknown work shows a friendly page", async ({ page }) => {
  const res = await page.goto("/work/aic/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("That page isn't here.")).toBeVisible();
});

test("/try works from the keyboard and moves focus to the result", async ({ page }) => {
  await page.goto("/try");
  await page.getByLabel("Provenance text").fill("Anna Weiss, Vienna, by 1930; sold 1938 to Karl Braun, Berlin; his son, 1950.");
  await page.getByRole("button", { name: "Read this text" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "Result" })).toBeFocused();
  await expect(page.getByRole("status")).not.toBeEmpty();
});

test("year strip on a work page describes every year", async ({ page }) => {
  await page.goto("/work/aic/S-101");
  const strip = page.getByLabel(/Owner each year from 1933 to 1945/).first();
  await expect(strip).toHaveAttribute("aria-label", /1933: .*1945: /);
});

test("still usable at 200% zoom (about 640px wide at 1280)", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 450 });
  for (const path of ["/", "/try", "/work/aic/S-101"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("/experts names nobody without written permission", async ({ page }) => {
  await page.goto("/experts");
  const text = await page.locator("main").innerText();
  expect(namesPrivatePerson(text)).toBe(false);
  await expect(page.getByText("A provenance researcher")).toBeVisible();
});

test("share tags, canonical and robots are present", async ({ page, request }) => {
  await page.goto("/work/aic/S-101");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  expect((await request.get("/robots.txt")).ok()).toBe(true);
  expect((await request.get("/sitemap.xml")).ok()).toBe(true);
});
