import { describe, expect, it } from "vitest";
import {
  NO_FILTERS, SHADES, STRIP_YEARS, buildRow, buildRows, filtersFromParams, filtersToParams, pct, shadeFor, worksInCell, type Filters,
} from "@/lib/explore";
import type { ExploreWork } from "@/lib/explore-types";
import { LABEL_RESULTS, MUSEUM_SLUGS } from "@/lib/schema";

const work = (id: string, over: Partial<ExploreWork> = {}): ExploreWork => ({
  id, title: `Work ${id}`, artist: "A. Painter", date: "1880", label: "Can't tell", gap: [], name: false, ...over,
});

const works: ExploreWork[] = [
  work("1", { label: "Has a gap", gap: [1938, 1939, 1940], name: true }),
  work("2", { label: "Has a gap", gap: [1940] }),
  work("3", { label: "Fully documented" }),
  work("4"),
];

describe("buildRow", () => {
  it("has one cell per year 1930–1950 and leaves years outside 1933–45 unchecked", () => {
    const row = buildRow("aic", works, NO_FILTERS);
    expect(row.cells.map((c) => c.year)).toEqual(STRIP_YEARS);
    expect(row.cells).toHaveLength(21);
    expect(row.cells.filter((c) => c.checked).map((c) => c.year)).toEqual([1933, 1934, 1935, 1936, 1937, 1938, 1939, 1940, 1941, 1942, 1943, 1944, 1945]);
    expect(row.cells.find((c) => c.year === 1931)).toEqual({ year: 1931, checked: false, gapCount: 0, share: 0 });
  });

  it("counts the share of shown works with a gap each year, Can't tell works included in the total", () => {
    const row = buildRow("aic", works, NO_FILTERS);
    const at = (y: number) => row.cells.find((c) => c.year === y);
    expect(at(1940)).toMatchObject({ gapCount: 2, share: 0.5 });
    expect(at(1938)).toMatchObject({ gapCount: 1, share: 0.25 });
    expect(at(1933)).toMatchObject({ gapCount: 0, share: 0 });
    expect(row.shown).toBe(4);
    expect(row.total).toBe(4);
  });

  it("applies the label and name filters to the denominator too", () => {
    const gapOnly = buildRow("aic", works, { ...NO_FILTERS, label: "Has a gap" });
    expect(gapOnly.shown).toBe(2);
    expect(gapOnly.cells.find((c) => c.year === 1940)?.share).toBe(1);
    const named = buildRow("aic", works, { ...NO_FILTERS, nameMatchOnly: true });
    expect(named.shown).toBe(1);
    expect(named.cells.find((c) => c.year === 1940)?.gapCount).toBe(1);
  });

  it("gives share 0, not NaN, when no work is left after filters", () => {
    const row = buildRow("aic", works, { ...NO_FILTERS, label: "Mentions seizure or forced sale" });
    expect(row.shown).toBe(0);
    expect(row.cells.every((c) => c.share === 0)).toBe(true);
  });
});

describe("buildRows", () => {
  const data = [{ slug: "aic" as const, works }, { slug: "cma" as const, works: [work("9")] }];
  it("shows every museum when none is picked, and only the picked ones otherwise", () => {
    expect(buildRows(data, NO_FILTERS).map((r) => r.slug)).toEqual(["aic", "cma"]);
    expect(buildRows(data, { ...NO_FILTERS, museums: ["cma"] }).map((r) => r.slug)).toEqual(["cma"]);
  });
});

describe("worksInCell", () => {
  it("lists the works with a gap that year, respecting filters", () => {
    expect(worksInCell(works, 1940, NO_FILTERS).map((w) => w.id)).toEqual(["1", "2"]);
    expect(worksInCell(works, 1940, { ...NO_FILTERS, nameMatchOnly: true }).map((w) => w.id)).toEqual(["1"]);
    expect(worksInCell(works, 1933, NO_FILTERS)).toEqual([]);
  });
  it("returns nothing for years outside 1933–45", () => {
    expect(worksInCell([work("x", { label: "Has a gap", gap: [1940] })], 1948, NO_FILTERS)).toEqual([]);
  });
});

describe("pct and shadeFor", () => {
  it("prints one decimal and 0% for none", () => {
    expect(pct(0)).toBe("0%");
    expect(pct(51 / 450)).toBe("11.3%");
    expect(pct(1)).toBe("100%");
  });
  it("gets darker as the share grows", () => {
    expect(shadeFor(0).bg).not.toBe(shadeFor(0.01).bg);
    expect(shadeFor(0.03).bg).not.toBe(shadeFor(0.2).bg);
    expect(shadeFor(0.2).fg).toBe("#ffffff");
  });
});

describe("filters in the URL", () => {
  it("round-trips and ignores unknown values", () => {
    const f: Filters = { museums: ["aic", "nga"], label: "Has a gap", nameMatchOnly: true };
    const back = filtersFromParams(filtersToParams(f), MUSEUM_SLUGS, LABEL_RESULTS);
    expect(back).toEqual(f);
    expect(filtersFromParams(new URLSearchParams("m=zzz,cma&label=bogus&name=yes"), MUSEUM_SLUGS, LABEL_RESULTS)).toEqual({
      museums: ["cma"], label: "all", nameMatchOnly: false,
    });
    expect(filtersToParams(NO_FILTERS).toString()).toBe("");
  });
});

describe("color contrast of the year squares", () => {
  const lum = (hex: string) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };

  it("keeps the printed number readable on every shade (WCAG AA, 4.5:1 for small text)", () => {
    for (const s of SHADES) expect(ratio(s.bg, s.fg), s.bg).toBeGreaterThanOrEqual(4.5);
  });
});
