import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";

// The live site was built with IA_DATA=live but served without it, so search and work packets answered 404.
// The mode must be part of the build, not something the server has to be told again.
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function builtMode(value: string | undefined): Promise<string | undefined> {
  vi.resetModules();
  vi.stubEnv("IA_DATA", value);
  return (await import("../next.config.ts")).default.env?.IA_DATA;
}

it("bakes live mode into a live build", async () => {
  expect(await builtMode("live")).toBe("live");
});

it("bakes sample mode into any other build", async () => {
  expect(await builtMode(undefined)).toBe("sample");
  expect(await builtMode("LIVE ")).toBe("sample");
});

it("reads the mode in the one form Next can write into the build", () => {
  // Next replaces the exact text process.env.IA_DATA; process.env["IA_DATA"] or destructuring would be read on the server again.
  expect(readFileSync("lib/data/load.ts", "utf8")).toContain('process.env.IA_DATA === "live"');
});
