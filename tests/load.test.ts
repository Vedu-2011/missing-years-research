import { describe, expect, it } from "vitest";
import { loadDataset } from "@/lib/data/load";
import { countLabels } from "@/lib/stats";

describe("sample dataset", () => {
  const ds = loadDataset();
  it("loads, passes the contracts and keeps every sample quote", () => {
    expect(ds.mode).toBe("sample");
    expect(ds.works.length).toBeGreaterThanOrEqual(9);
    expect(ds.works.every((w) => w.droppedEvents === 0)).toBe(true);
    expect(ds.works.every((w) => w.artwork.title.startsWith("SAMPLE"))).toBe(true);
  });
  it("shows all four labels so every page state can be seen", () => {
    const c = countLabels(ds.works);
    expect(Object.values(c).every((n) => n > 0)).toBe(true);
  });
});

describe("parseRecords", () => {
  it("skips broken and repeated records instead of failing", async () => {
    const { parseRecords } = await import("@/lib/data/load");
    const good = JSON.parse(JSON.stringify((await import("@/data/sample/works.json")).default[0]));
    const { records, skipped } = parseRecords([good, good, { artwork: { title: 1 } }]);
    expect(records).toHaveLength(1);
    expect(skipped).toBe(2);
  });
});
