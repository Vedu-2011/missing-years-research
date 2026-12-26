import { defineConfig, devices } from "@playwright/test";

// QA matrix: 3 browsers x 4 widths. Run: QA_BASE=http://localhost:3066 npx playwright test -c e2e/qa/playwright.qa.config.ts
const BASE = process.env.QA_BASE ?? "https://missing-years.vercel.app";
const widths = [375, 768, 1280, 1440];
const engines = [
  ["chromium", devices["Desktop Chrome"]],
  ["webkit", devices["Desktop Safari"]],
  ["firefox", devices["Desktop Firefox"]],
] as const;

export default defineConfig({
  testDir: ".",
  testMatch: /.*\.spec\.ts/,
  timeout: 60_000,
  retries: 0,
  workers: 4,
  reporter: [["list"], ["json", { outputFile: "out/pw-results.json" }]],
  use: { baseURL: BASE },
  projects: engines.flatMap(([name, dev]) =>
    widths.map((w) => ({ name: `${name}-${w}`, use: { ...dev, viewport: { width: w, height: 900 } } })),
  ),
});
