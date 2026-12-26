import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Runs with the live data (IA_DATA=live): the file name matches the /live\.spec\.ts/ filter in playwright.config.ts.

test("/explore has no serious axe issues, no page-wide sideways scroll, and says a gap is not proof", async ({ page }) => {
  await page.goto("/explore");
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page }).analyze();
  const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.getByText("A gap is not proof of wrongdoing").first()).toBeVisible();
});

test("clicking a square lists its works, and each links to the work's page", async ({ page }) => {
  await page.goto("/explore");
  const squares = page.locator("button[data-row][data-col]");
  await expect(squares).toHaveCount(6 * 13);
  // Pick the first square that has at least one work (its label does not start with "... 0 of").
  const cell = page.locator("button[data-row][data-col]:not([aria-label^='0%'])").first();
  const label = (await cell.getAttribute("aria-label")) ?? "";
  const count = Number(label.match(/, (\d+) of /)?.[1]);
  expect(count).toBeGreaterThan(0);
  await cell.click();
  await expect(cell).toHaveAttribute("aria-pressed", "true");
  const heading = page.locator("#cell-title");
  await expect(heading).toContainText(`${count} work`);
  const links = page.locator('[aria-labelledby="cell-title"] a[href^="/work/"]');
  await expect(links).toHaveCount(Math.min(count, 40));
  await links.first().click();
  await expect(page).toHaveURL(/\/work\/[a-z]+\/.+/);
  await expect(page.getByText("A gap is not proof of wrongdoing").first()).toBeVisible();
});

test("the grid works from the keyboard: arrows move, Enter opens the list", async ({ page }) => {
  await page.goto("/explore");
  const first = page.locator('button[data-row="0"][data-col="0"]');
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('button[data-row="0"][data-col="1"]')).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('button[data-row="1"][data-col="1"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#cell-title")).toContainText("1934");
});

test("the name-match filter is kept in the URL and narrows the rows", async ({ page }) => {
  await page.goto("/explore");
  const box = page.getByRole("checkbox", { name: /ERR Project or ALIU/ });
  await box.check();
  await expect(box).toBeChecked();
  await expect(page).toHaveURL(/name=1/);
  await expect(page.getByText(/sample works match the filters/).first()).toBeVisible();
});

test("closing the list puts focus back on the square, and the menu link clears filters", async ({ page }) => {
  await page.goto("/explore?label=Has+a+gap");
  await expect(page.getByRole("button", { name: "Has a gap", pressed: true })).toBeVisible();
  const cell = page.locator('button[data-row="0"][data-col="0"]');
  await cell.click();
  await page.getByRole("button", { name: "Close list" }).click();
  await expect(cell).toBeFocused();
  await page.goto("/explore?label=Fully+documented");
  await expect(page.getByText(/every square shows 0%/)).toBeVisible();
  const nav = page.getByRole("navigation").getByRole("link", { name: "Explore" });
  if (await nav.isVisible()) {
    await nav.click();
    await expect(page).toHaveURL(/\/explore$/);
    await expect(page.getByRole("button", { name: "Every label", pressed: true })).toBeVisible();
  }
});
