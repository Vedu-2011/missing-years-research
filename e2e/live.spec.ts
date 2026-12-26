import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";

// Counts and ids come from the data files, so they stay right when the reader labels more works.
const LIVE = path.join(process.cwd(), "data", "live");
const verifiedWorks = JSON.parse(readFileSync(path.join(LIVE, "verified.json"), "utf8")) as { record: { artwork: { museum: string; object_id: string } }; label: { result: string } }[];
const SEIZURE_COUNT = verifiedWorks.filter((v) => v.label.result === "Mentions seizure or forced sale").length;
const checkedNga = new Set(verifiedWorks.filter((v) => v.record.artwork.museum === "nga").map((v) => v.record.artwork.object_id));
const ngaRows = JSON.parse(gunzipSync(readFileSync(path.join(LIVE, "index", "nga.json.gz"))).toString("utf8")) as [string, ...unknown[]][];
const UNCHECKED_NGA = ngaRows.find((r) => !checkedNga.has(r[0]) && r[5] !== null)?.[0] ?? "0";

// Runs against IA_DATA=live (npm run build && next start). Work ids come from data/live/verified.json.
const PAGES = ["/", "/museum/aic", "/museum/cma", "/museum/nga", "/try", "/method", "/data", "/questions", "/about", "/work/aic/188269", "/work/aic/100226", "/work/aic/10040", "/work/nga/0"];

for (const path of PAGES) {
  test(`${path} has no serious or critical axe issues`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).analyze();
    const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  test(`${path} has no sideways scroll, no SAMPLE banner, and says a gap is not proof`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.getByText("A gap is not proof of wrongdoing").first()).toBeVisible();
    await expect(page.getByText("SAMPLE DATA.")).toHaveCount(0);
  });
}

test("never uses the words looted or stolen on its own (the museum's quotes are inside quote marks)", async ({ page }) => {
  test.setTimeout(120_000);
  for (const path of PAGES) {
    await page.goto(path);
    const text = await page.evaluate(() => {
      const clone = document.body.cloneNode(true) as HTMLElement;
      clone.querySelectorAll("blockquote, details, script, style").forEach((n) => n.remove());
      return clone.innerText.toLowerCase();
    });
    const loose = text.replace(/never says (a work was )?looted or stolen/g, "").replace(/it does not mean a work was looted/g, "").replace(/seized, looted, plundered/g, "").replace(/loot, stolen, stole or theft/g, "");
    const m = loose.match(/.{0,80}\b(looted|stolen)\b.{0,40}/);
    expect(m?.[0] ?? null, path).toBeNull();
  }
});

test("home leads with the vagueness, with ranges, and says the samples are small", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("no owner on record");
  await expect(page.getByText(/too vague to tell/).first()).toBeVisible();
  await expect(page.getByText(/Likely range for all of them/).first()).toBeVisible();
  await expect(page.getByText(/do not rank the museums/)).toBeVisible();
});

test("search is server-side: finds a work, filters, and shows more", async ({ page }) => {
  await page.goto("/");
  const box = page.getByLabel("Search by title or artist");
  await box.fill("rembrandt");
  await expect(page.getByText(/works?(, showing \d+)?$/).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Self-Portrait/ }).first()).toBeVisible();
  await box.fill("");
  await page.getByRole("button", { name: "Mentions seizure or forced sale" }).click();
  await expect(page.getByText(new RegExp(`^${SEIZURE_COUNT} works`))).toBeVisible();
  await page.getByRole("button", { name: "Not checked by AI yet" }).click();
  await expect(page.getByText("Not checked by AI yet").nth(1)).toBeVisible();
  await expect(page.getByText(/showing 30$/)).toBeVisible();
  await page.getByRole("button", { name: "Show more" }).click();
  await expect(page.getByText(/showing 60$/)).toBeVisible({ timeout: 15_000 });
});

test("a verified seizure work quotes the museum and the museum page lists it", async ({ page }) => {
  await page.goto("/work/aic/100226");
  await expect(page.getByText("Mentions seizure or forced sale").first()).toBeVisible();
  await expect(page.locator("blockquote").first()).toContainText("Confiscated by the Einsatzstab");
  await page.goto("/museum/aic");
  await expect(page.locator("blockquote").first()).toBeVisible();
});

test("a verified gap work shows the gap years and Ask the museum", async ({ page }) => {
  await page.goto("/work/aic/188269");
  await expect(page.getByText("No owner recorded for all of 1933–45").first()).toBeVisible();
  await expect(page.getByText("The museum names no owner for any year from 1933 to 1945").first()).toBeVisible();
  await page.getByRole("button", { name: "Ask the museum" }).click();
  await expect(page.getByLabel(/Your message/)).toContainText("The record says:");
  await expect(page.getByRole("link", { name: "Open in my email app" })).toHaveAttribute("href", /^mailto:provenance@artic\.edu/);
  await expect(page.getByRole("button", { name: "Copy the message" })).toBeVisible();
});

test("a Can't tell work offers Ask the museum, and a museum with no address says so", async ({ page }) => {
  await page.goto("/work/aic/100060");
  await page.getByRole("button", { name: "Ask the museum" }).click();
  await expect(page.getByLabel(/Your message/)).toContainText("too vague");
  await page.goto("/work/rijks/200109290");
  await page.getByRole("button", { name: "Ask the museum" }).click();
  await expect(page.getByText(/does not publish a provenance email address/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Open in my email app" })).toHaveCount(0);
});

test("home hero: one big number with its range, two buttons", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/\d+(\.\d+)?%/);
  await expect(page.getByText(/Likely range for these museums/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Try a record" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Search an artist" })).toBeVisible();
});

test("an unchecked work says so, shows an unverified guess and no National Gallery link", async ({ page }) => {
  await page.goto(`/work/nga/${UNCHECKED_NGA}`);
  await expect(page.getByText("Not checked by AI yet").first()).toBeVisible();
  await expect(page.getByText(/Unverified rule guess|Unverified: the museum/)).toBeVisible();
  await expect(page.locator('a[href*="nga.gov/artworks"]')).toHaveCount(0);
});

test("method page is a paper with the real round 2 numbers and the caveats", async ({ page }) => {
  await page.goto("/method");
  await expect(page.getByRole("heading", { name: "6. Validation" })).toBeVisible();
  await expect(page.getByText(/kappa 0\.821/).first()).toBeVisible();
  await expect(page.getByText(/58 of 60/).first()).toBeVisible();
  await expect(page.getByText(/not a human expert key/).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Download as PDF" })).toHaveAttribute("href", "/paper.pdf");
});

test("data page links work and the CSV opens", async ({ page, request }) => {
  await page.goto("/data");
  const hrefs = await page.locator('a[href^="/data/"]').evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).getAttribute("href")!));
  expect(hrefs.length).toBeGreaterThanOrEqual(7);
  for (const h of new Set(hrefs)) expect((await request.get(h)).status(), h).toBe(200);
  const csv = await (await request.get("/data/works-checked.csv")).text();
  expect(csv.split("\n")[0]).toContain("work_id,museum,object_id");
  expect((await request.get("/paper.pdf")).status()).toBe(200);
});

test("a work with a name match says 'A person should check this' and gives the second-check rate", async ({ page }) => {
  await page.goto("/work/aic/100226");
  await expect(page.getByRole("heading", { name: "A person should check this" })).toBeVisible();
  await expect(page.getByText("The museum's sentence").first()).toBeVisible();
  await expect(page.getByText(/of 40 were right/).first()).toBeVisible();
});

test("questions page has the invitation with a mailto", async ({ page }) => {
  await page.goto("/questions");
  await expect(page.getByRole("heading", { name: "Work with this data" })).toBeVisible();
  await expect(page.locator('a[href^="mailto:"]').first()).toBeVisible();
});

test("unknown work shows a friendly page", async ({ page }) => {
  await page.goto("/work/aic/does-not-exist");
  await expect(page.getByText("That page isn't here.")).toBeVisible();
});

test("/try: paste a text, get a label with the sentences quoted and the rule-reader note", async ({ page }) => {
  await page.goto("/try");
  await page.getByLabel("Provenance text").fill("Anna Weiss, Vienna, 1925; sold 1938 to Karl Braun, Berlin, until 1950.");
  await page.getByRole("button", { name: "Read this text" }).click();
  await expect(page.getByText(/Rule reader only/)).toBeVisible();
  await expect(page.getByText("Sentences I used (2)")).toBeVisible();
  await expect(page.getByRole("blockquote").first()).toContainText("Anna Weiss, Vienna, 1925");
  await expect(page.getByText("Has a gap").or(page.getByText("Fully documented")).first()).toBeVisible();
});

test("/try: a real example works and sends nothing to the server", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (r) => { if (r.method() !== "GET") posts.push(r.url()); });
  await page.goto("/try");
  await page.getByRole("button", { name: "The museum mentions a seizure" }).click();
  await expect(page.getByText("Mentions seizure or forced sale").first()).toBeVisible();
  expect(posts).toEqual([]);
});
