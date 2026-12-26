import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Runs against IA_DATA=live. The page reads ?a=&b= on the client and keeps the URL in step with the two menus.

test("/compare has no serious or critical axe issues, no sideways scroll, and says a gap is not proof", async ({ page }) => {
  await page.goto("/compare");
  await expect(page.getByRole("heading", { name: "Compare two museums" })).toBeVisible();
  const bad = (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.getByText("A gap is not proof of wrongdoing").first()).toBeVisible();
});

test("picking museums updates the numbers and the URL; a shared URL opens the same pair", async ({ page }) => {
  await page.goto("/compare");
  await expect(page.getByLabel("First museum")).toHaveValue("aic");
  await expect(page.getByLabel("Second museum")).toHaveValue("cma");
  await page.getByLabel("Second museum").selectOption("nga");
  await expect(page).toHaveURL(/[?&]a=aic&b=nga/);
  await expect(page.getByRole("heading", { name: "Works with a gap in 1933–45" })).toBeVisible();
  await expect(page.locator("section[aria-labelledby=headline]")).toContainText("National Gallery");

  await page.goto("/compare?a=puam&b=mia");
  await expect(page.getByLabel("First museum")).toHaveValue("puam");
  await expect(page.getByLabel("Second museum")).toHaveValue("mia");
  // The first menu never offers the museum picked in the second.
  await expect(page.getByLabel("First museum").locator("option[value=mia]")).toHaveCount(0);
});

test("swap trades the two museums", async ({ page }) => {
  await page.goto("/compare?a=aic&b=rijks");
  await expect(page.getByLabel("Second museum")).toHaveValue("rijks");
  await page.getByRole("button", { name: "Swap" }).click();
  await expect(page.getByLabel("First museum")).toHaveValue("rijks");
  await expect(page.getByLabel("Second museum")).toHaveValue("aic");
  await expect(page).toHaveURL(/a=rijks&b=aic/);
});

test("a bad or repeated museum in the URL falls back to a real pair", async ({ page }) => {
  await page.goto("/compare?a=nope&b=nope");
  await expect(page.getByLabel("First museum")).toHaveValue("aic");
  await expect(page.getByLabel("Second museum")).toHaveValue("cma");
  await page.goto("/compare?a=nga&b=nga");
  await expect(page.getByLabel("First museum")).toHaveValue("nga");
  await expect(page.getByLabel("Second museum")).not.toHaveValue("nga");
});

test("Princeton shows its list against the random sample; a museum without a list says so", async ({ page }) => {
  await page.goto("/compare?a=puam&b=nga");
  const lists = page.locator("section[aria-labelledby=lists]");
  await expect(lists).toContainText("On the museum's list");
  await expect(lists).toContainText("Random sample, not on the list");
  await expect(lists).toContainText("I can't tell the two apart");
  await expect(lists).toContainText("No list to compare");
});

test("an example work opens its own page", async ({ page }) => {
  await page.goto("/compare?a=aic&b=cma");
  const first = page.locator("section[aria-labelledby=examples] a").first();
  const href = await first.getAttribute("href");
  expect(href).toMatch(/^\/work\/aic\//);
  await first.click();
  await expect(page).toHaveURL(new RegExp(href!.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
});

test("the main menu links to Compare", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Compare" }).click();
  await expect(page).toHaveURL(/\/compare/);
});
