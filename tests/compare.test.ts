import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { newcombe, rowScale, verdict, wilson } from "../components/compare/stats.ts";

interface Iv { k: number; n: number; pct: number; lo: number; hi: number }
const stats = JSON.parse(readFileSync(path.join(process.cwd(), "data", "live", "stats.json"), "utf8"));

describe("wilson", () => {
  it("matches every sample range the data lane wrote into stats.json", () => {
    const all: Iv[] = stats.museums.flatMap((m: { sample: Record<string, unknown> | null }) =>
      Object.values(m.sample ?? {}).filter((v): v is Iv => typeof v === "object" && v !== null && "lo" in v),
    );
    expect(all.length).toBeGreaterThan(30);
    for (const iv of all) {
      const w = wilson(iv.k, iv.n);
      expect([w.pct, w.lo, w.hi], `${iv.k}/${iv.n}`).toEqual([iv.pct, iv.lo, iv.hi]);
    }
  });

  it("matches the Cleveland list range in stats.json", () => {
    const f = stats.cma_flags;
    const w = wilson(f.gap_or_seizure, f.ai_checked);
    expect([w.lo, w.hi]).toEqual([f.gap_or_seizure_lo, f.gap_or_seizure_hi]);
  });

  it("returns zeros for an empty sample and rejects impossible counts", () => {
    expect(wilson(0, 0)).toEqual({ k: 0, n: 0, pct: 0, lo: 0, hi: 0 });
    expect(() => wilson(5, 3)).toThrow();
    expect(() => wilson(-1, 3)).toThrow();
  });
});

describe("newcombe", () => {
  it("reproduces Princeton's listed-vs-unlisted difference range from stats.json", () => {
    const c = stats.own_lists.find((l: { slug: string }) => l.slug === "puam").compare;
    const d = newcombe(c.gap_or_seizure, c.versus.gap_or_seizure);
    expect([d.lo, d.hi]).toEqual([c.versus.diff_lo, c.versus.diff_hi]);
    expect(verdict(d)).toBe("same");
  });

  it("names the clearly higher side only when the range leaves out zero", () => {
    expect(verdict(newcombe({ k: 50, n: 100 }, { k: 10, n: 100 }))).toBe("a");
    expect(verdict(newcombe({ k: 10, n: 100 }, { k: 50, n: 100 }))).toBe("b");
    expect(verdict(newcombe({ k: 10, n: 100 }, { k: 12, n: 100 }))).toBe("same");
  });
});

describe("rowScale", () => {
  it("rounds up to a step of 5, never below 5 or above 100", () => {
    expect(rowScale(0, 1.2)).toBe(5);
    expect(rowScale(14.6, 7.3)).toBe(15);
    expect(rowScale(95.9, 92.9)).toBe(100);
  });
});
