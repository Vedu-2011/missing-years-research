import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { clip, eraDistance, isWordForWord, pickEraQuote, provenanceLines, QUOTE_MAX } from "../extension/src/export-rules";

const require = createRequire(import.meta.url);
const L = require("../extension/src/lens-core.js") as {
  parseMuseumUrl: (href: string) => { museum: string; key: string } | null;
  lookup: (data: unknown, parsed: { museum: string; key: string } | null) => Record<string, unknown>;
  yearStrip: (gaps: number[]) => { year: number; gap: boolean }[];
  yearRanges: (years: number[]) => string;
  sentenceFor: (hit: Record<string, unknown>) => string;
  workUrl: (site: string, museum: string, id: string) => string;
};

describe("parseMuseumUrl", () => {
  it.each([
    ["https://www.artic.edu/artworks/27992/a-sunday-on-la-grande-jatte-1884", { museum: "aic", key: "27992" }],
    ["https://www.artic.edu/artworks/27992", { museum: "aic", key: "27992" }],
    ["https://artic.edu/artworks/27992?q=x#top", { museum: "aic", key: "27992" }],
    ["https://www.clevelandart.org/art/1958.31", { museum: "cma", key: "1958.31" }],
    ["https://clevelandart.org/art/1958.31/some-title", { museum: "cma", key: "1958.31" }],
    ["https://www.clevelandart.org/art/1942.1131.A", { museum: "cma", key: "1942.1131.a" }],
    ["https://www.nga.gov/artworks/46688-a-young-girl-reading", { museum: "nga", key: "46688" }],
    ["https://www.nga.gov/artworks/46688", { museum: "nga", key: "46688" }],
    ["https://www.nga.gov/collection/art-object-page.46688.html", { museum: "nga", key: "46688" }],
  ])("reads %s", (href, want) => {
    expect(L.parseMuseumUrl(href)).toEqual(want);
  });

  it.each([
    "https://www.artic.edu/collection",
    "https://www.artic.edu/artworks/abc",
    "https://www.artic.edu.evil.com/artworks/1",
    "https://evil.com/www.artic.edu/artworks/1",
    "https://www.clevelandart.org/art/",
    "https://www.nga.gov/collection/art-object-page.abc.html",
    "javascript:alert(1)",
    "not a url",
  ])("ignores %s", (href) => {
    expect(L.parseMuseumUrl(href)).toBeNull();
  });
});

describe("lookup", () => {
  const data = {
    museum: "aic",
    works: { "1": ["1", "g", "b", [1938, 1939, 1941], "Sold to X, 1946.", "A Work", "n"], "2": ["2", "s", "", [], "Seized by Y, 1938.", "B", "s"] },
    unchecked: { "3": "3" },
  };

  it("finds a checked work with its label, years and line", () => {
    expect(L.lookup(data, { museum: "aic", key: "1" })).toEqual({
      status: "checked", id: "1", result: "Has a gap", detail: "b", gapYears: [1938, 1939, 1941], quote: "Sold to X, 1946.", title: "A Work", quoteKind: "nearest",
    });
    expect(L.lookup(data, { museum: "aic", key: "2" })).toMatchObject({ result: "Mentions seizure or forced sale", quoteKind: "seizure" });
  });

  it("says unchecked or missing, and never mixes museums", () => {
    expect(L.lookup(data, { museum: "aic", key: "3" })).toEqual({ status: "unchecked", id: "3" });
    expect(L.lookup(data, { museum: "aic", key: "9" })).toEqual({ status: "missing" });
    expect(L.lookup(data, { museum: "nga", key: "1" })).toEqual({ status: "missing" });
    expect(L.lookup(data, { museum: "aic", key: "__proto__" })).toEqual({ status: "missing" });
    expect(L.lookup(null, { museum: "aic", key: "1" })).toEqual({ status: "missing" });
  });

  it("builds the 13-year strip and plain sentences", () => {
    const strip = L.yearStrip([1938, 1939]);
    expect(strip).toHaveLength(13);
    expect(strip[0]).toEqual({ year: 1933, gap: false });
    expect(strip.filter((c) => c.gap).map((c) => c.year)).toEqual([1938, 1939]);
    expect(L.yearRanges([1941, 1938, 1939, 1944])).toBe("1938–1939, 1941 and 1944");
    expect(L.sentenceFor({ result: "Has a gap", detail: "b", gapYears: [1938, 1939] })).toContain("1938–1939");
    expect(L.sentenceFor({ result: "Has a gap", detail: "w", gapYears: [] })).toBe("The museum names no owner for any year from 1933 to 1945.");
    expect(L.workUrl("https://x.app/", "cma", "135299")).toBe("https://x.app/work/cma/135299");
  });
});

describe("museum line picker", () => {
  it("cuts at semicolons, line breaks and sentence ends, not after Mrs. or initials", () => {
    const text = "Mrs. Cornelius Sullivan, New York, 1939; sold to The A.W. Mellon Trust, 1936.[3] Given 1950.\nLater note.";
    expect(provenanceLines(text)).toEqual(["Mrs. Cornelius Sullivan, New York, 1939", "sold to The A.W. Mellon Trust, 1936.[3]", "Given 1950.", "Later note."]);
    expect(provenanceLines("(Duveen, London);[4] sold 1936 to X")).toEqual(["(Duveen, London)", "sold 1936 to X"]);
  });

  it("picks the line whose year is nearest to 1933–45, word for word", () => {
    const text = "Owner A, Paris, 1890; Owner B, Berlin, by 1950; given to the museum, 1972.";
    expect(eraDistance("by 1950")).toBe(5);
    expect(eraDistance("no year")).toBe(Number.POSITIVE_INFINITY);
    const q = pickEraQuote(text);
    expect(q).toBe("Owner B, Berlin, by 1950");
    expect(isWordForWord(q!, text)).toBe(true);
    expect(pickEraQuote("No years at all here.")).toBeNull();
  });

  it("ignores life dates and footnotes, and cuts after a quote with a note mark", () => {
    expect(eraDistance("Elia Volpi [1858–1938], Florence, by the early 1900s")).toBe(Number.POSITIVE_INFINITY);
    expect(eraDistance("Arthur Rubloff (1902–1986), Chicago, 1961")).toBe(16);
    const text = "It came “from San Paolino.”[2] Elia Volpi [1858–1938], Florence;[3] sold 1936 to the Trust.\n\n[1] Notes say 1940 here.";
    expect(pickEraQuote(text)).toBe("sold 1936 to the Trust.");
    expect(provenanceLines(text)[0]).toBe("It came “from San Paolino.”[2]");
  });

  it("clips long lines with … and the kept part stays word for word", () => {
    const long = `Sold in 1938 ${"to a long list of dealers ".repeat(20)}end.`;
    const c = clip(long);
    expect(c.length).toBeLessThanOrEqual(QUOTE_MAX);
    expect(c.endsWith("…")).toBe(true);
    expect(isWordForWord(c, long)).toBe(true);
  });
});

describe("exported lens data", () => {
  const read = (m: string) => JSON.parse(readFileSync(path.join(process.cwd(), "extension", "data", `${m}.json`), "utf8"));
  const verified = JSON.parse(readFileSync(path.join(process.cwd(), "data", "live", "verified.json"), "utf8")) as {
    record: { artwork: { museum: string; object_id: string; provenance_text: string } };
    label: { result: string; gap_years: number[] };
  }[];

  it.each(["aic", "cma", "nga"])("%s matches the site's verified labels exactly", (m) => {
    const data = read(m);
    const mine = verified.filter((v) => v.record.artwork.museum === m);
    const rows = Object.values(data.works) as [string, string, string, number[], string | null][];
    expect(rows).toHaveLength(mine.length);
    const byId = new Map(rows.map((r) => [r[0], r]));
    const codes: Record<string, string> = { "Fully documented": "d", "Has a gap": "g", "Mentions seizure or forced sale": "s", "Can't tell": "c" };
    for (const v of mine) {
      const r = byId.get(v.record.artwork.object_id)!;
      expect(r[1]).toBe(codes[v.label.result]);
      expect(r[3]).toEqual(v.label.gap_years);
      if (r[4]) expect(isWordForWord(r[4], v.record.artwork.provenance_text)).toBe(true);
    }
  });

  it("a real Cleveland page address finds its work by accession number", () => {
    const hit = L.lookup(read("cma"), L.parseMuseumUrl("https://www.clevelandart.org/art/1958.31"));
    expect(hit).toMatchObject({ status: "checked", id: "135299" });
  });
});
