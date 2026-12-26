import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ExploreFile } from "@/lib/explore-types";
import { LiveStats } from "@/lib/live/types";

const live = path.join(process.cwd(), "data", "live");
const explore = ExploreFile.parse(JSON.parse(readFileSync(path.join(live, "explore.json"), "utf8")));
const stats = LiveStats.parse(JSON.parse(readFileSync(path.join(live, "stats.json"), "utf8")));

describe("data/live/explore.json matches stats.json", () => {
  it.each(explore.museums.map((m) => [m.slug, m] as const))("%s: same sample size and label counts", (slug, m) => {
    const s = stats.museums.find((x) => x.slug === slug)?.sample;
    expect(s).toBeTruthy();
    if (!s) return;
    const count = (l: string) => m.works.filter((w) => w.label === l).length;
    expect(m.works).toHaveLength(s.n);
    expect(count("Has a gap")).toBe(s.gap.k);
    expect(count("Can't tell")).toBe(s.cant_tell.k);
    expect(count("Fully documented")).toBe(s.documented.k);
  });

  it("only Has-a-gap works carry gap years, and every one of them has at least one", () => {
    for (const m of explore.museums) {
      for (const w of m.works) {
        if (w.label === "Has a gap") expect(w.gap.length).toBeGreaterThan(0);
        else expect(w.gap).toEqual([]);
      }
    }
  });

  it("has no repeated work within a museum", () => {
    for (const m of explore.museums) expect(new Set(m.works.map((w) => w.id)).size).toBe(m.works.length);
  });
});
