import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { heroNumbers, tagline } from "../lib/live/hero.ts";
import { liveStats } from "../lib/live/read.ts";

describe("hero number and tagline", () => {
  const s = liveStats();
  it("pools the sampled works from the stats file", () => {
    const h = heroNumbers(s);
    const k = s.museums.reduce((a, m) => a + (m.sample?.gap.k ?? 0), 0);
    const n = s.museums.reduce((a, m) => a + (m.sample?.gap.n ?? 0), 0);
    expect(h.gap.k).toBe(k);
    expect(h.gap.n).toBe(n);
    expect(h.gap.lo).toBeLessThanOrEqual(h.gap.pct);
    expect(h.gap.hi).toBeGreaterThanOrEqual(h.gap.pct);
  });
  it("is 15 words or fewer and carries the computed number", () => {
    const t = tagline(s);
    expect(t.split(/\s+/).length).toBeLessThanOrEqual(15);
    expect(t).toContain(`${heroNumbers(s).gap.pct}%`);
  });
  it("README shows the same tagline", () => {
    expect(readFileSync("README.md", "utf8")).toContain(tagline(s));
  });
});
