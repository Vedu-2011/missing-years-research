import { defineConfig } from "@playwright/test";

/** Loads the unpacked extension in Chromium. Run: npx playwright test -c extension/e2e/playwright.config.ts */
export default defineConfig({
  testDir: ".",
  testMatch: /lens\.spec\.ts/,
  timeout: 60_000,
  workers: 1,
});
