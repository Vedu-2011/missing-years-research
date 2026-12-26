import { expect, test } from "@playwright/test";

const LONG_5001 = "Anna Weiss, Vienna, by 1930; sold 1938 to Karl Braun, Berlin; ".repeat(100).slice(0, 5001);
const TEXTS: Record<string, string> = {
  empty: "",
  whitespace: "   \n\t  \n ",
  plain: "Anna Weiss, Vienna, by 1930; sold 1938 to Karl Braun, Berlin; his son, 1950; sold 1962 to the museum.",
  seizure: "Jacob Levi, Paris, until 1940. Confiscated by the Einsatzstab Reichsleiter Rosenberg, 1941. Returned 1946. Sold 1951 to the museum.",
  chars5001: LONG_5001,
  cyrillic: "Анна Вайс, Вена, до 1930; продано в 1938 Карлу Брауну, Берлин; 1950 его сын.",
  cjkArabic: "山田太郎，东京，1930年；1938年卖给李明。 محمد علي، القاهرة، حتى 1935؛ بيع عام 1945.",
  htmlInjection: "<script>window.__pwned=1</script><img src=x onerror=\"window.__pwned=1\"> Smith, London, 1930; sold 1940 to Jones.",
  fancy: "ﬁne art: Ａｎｎａ Ｗｅｉｓｓ, Vienna, ｂｙ １９３０; 🎨🎨 sold １９３８ to Karl Braun ✨.",
  noise: "1933 1934 1935 1936 1937 1938 1939 1940 1941 1942 1943 1944 1945 ??? ;;; ,,, ... " + "x".repeat(300),
};
const RAW_ERROR = /TypeError|ReferenceError|Unhandled|undefined is not|Application error|at Object\.|\.tsx?:\d+/;

for (const [name, text] of Object.entries(TEXTS)) {
  test(`/try handles: ${name}`, async ({ page }, info) => {
    test.skip(!/-(375|1440)$/.test(info.project.name), "/try texts run at 375 and 1440 only (machine load)");
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/try");
    await page.getByLabel("Provenance text").fill(text);
    await page.getByRole("button", { name: "Read this text" }).click();
    await page.waitForTimeout(300);
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(RAW_ERROR);
    expect(errors).toEqual([]);
    expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();
    // something friendly is on screen after the click: a result heading or a result line
    await expect(page.getByTestId("try-reason")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "sideways scroll").toBeLessThanOrEqual(0);
    if (name === "chars5001") {
      const counter = await page.getByText(/of 5,000 characters/).innerText();
      expect(counter).toMatch(/^(5,000|5,001) of 5,000/);
    }
  });
}

test("/try example buttons each give a result", async ({ page }, info) => {
  test.skip(!/-(375|1440)$/.test(info.project.name), "375 and 1440 only");
  await page.goto("/try");
  const examples = page.locator("section ul li button");
  const n = await examples.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    await examples.nth(i).click();
    await expect(page.getByTestId("try-reason")).toBeVisible();
  }
});

const PAGES = ["/", "/method", "/data", "/questions", "/about", "/try", "/museum/aic", "/museum/puam", "/museum/mia"];
for (const path of PAGES) {
  test(`page ${path}: no console errors, one h1, no sideways scroll, gap-is-not-proof line`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await page.waitForLoadState("networkidle");
    expect(await page.locator("h1").count()).toBe(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "sideways scroll").toBeLessThanOrEqual(0);
    await expect(page.getByText("A gap is not proof of wrongdoing").first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}
