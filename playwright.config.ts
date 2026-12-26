import { defineConfig, devices } from "@playwright/test";

const PORT = 3060;

export default defineConfig({
  testDir: "e2e",
  testMatch: process.env.IA_DATA === "live" ? /live\.spec\.ts/ : /site\.spec\.ts/,
  timeout: 30_000,
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    { name: "phone-375", use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 } } },
    { name: "desktop-1440", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `npm run dev`,
    port: PORT,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
