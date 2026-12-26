import { describe, expect, it } from "vitest";
import fixture from "./fixtures/real-records.json";
import { checkedQuote, dateShown, indexRow, mapArtwork, museumSlug, mapVerifiedLabel, wilson, type RawArtwork, type RawLabel } from "@/lib/live/map";
import { IndexRow } from "@/lib/live/types";

const records = fixture as unknown as Array<{ raw: RawArtwork; label: RawLabel }>;

describe("live mapper on real records", () => {
  it("has real records from all three museums", () => {
    for (const m of ["AIC", "CMA", "NGA"]) expect(records.filter((r) => r.raw.museum === m).length).toBeGreaterThanOrEqual(10);
  });

  it("maps every real record to a valid WorkRecord that keeps the museum's text exactly", () => {
    for (const { raw } of records) {
      const rec = mapArtwork(raw);
      expect(rec.artwork.museum).toBe(raw.museum.toLowerCase());
      expect(rec.artwork.object_id).toBe(raw.museumId);
      expect(rec.artwork.provenance_text).toBe(raw.provenanceText);
      expect(rec.artwork.url).toBe(raw.museumUrl);
      expect(rec.artwork.image_url).toBeNull();
      expect(rec.events).toEqual([]);
    }
  });

  it("gives a plain placeholder when the museum names no artist", () => {
    const noArtist = records.find((r) => r.raw.artist === null);
    expect(noArtist).toBeDefined();
    expect(mapArtwork(noArtist!.raw).artwork.artist).toBe("Artist not named by the museum");
  });

  it("builds index rows that match the row contract", () => {
    for (const { raw, label } of records) expect(() => IndexRow.parse(indexRow(raw, label))).not.toThrow();
  });

  it("keeps verified labels, with quotes that are word for word in the text", () => {
    const checked = records.filter((r) => r.label.label !== null);
    expect(checked.length).toBeGreaterThan(10);
    for (const { raw, label } of checked) {
      const v = mapVerifiedLabel(label, raw.provenanceText, raw.id);
      expect(v.result).toBe(label.label);
    }
  });

  it("refuses a quote that is not in the museum's text", () => {
    const { raw, label } = records.find((r) => r.label.label !== null)!;
    expect(() => checkedQuote({ ...label, quote: "A sentence the museum never wrote." }, raw.provenanceText, raw.id)).toThrow();
  });

  it("refuses an unknown museum and a broken url", () => {
    const { raw } = records[0];
    expect(() => mapArtwork({ ...raw, museum: "MET" })).toThrow();
    expect(() => mapArtwork({ ...raw, museumUrl: "not a url" })).toThrow();
  });
});

describe("wilson range", () => {
  it("matches a known value and stays inside 0–100", () => {
    const w = wilson(4, 52);
    expect(w.pct).toBe(7.7);
    expect(w.lo).toBe(3);
    expect(w.hi).toBe(18.2);
    expect(wilson(0, 72).lo).toBe(0);
    expect(wilson(5, 5).hi).toBe(100);
    expect(wilson(0, 0)).toEqual({ k: 0, n: 0, pct: 0, lo: 0, hi: 0 });
  });
});

describe("owner initials", () => {
  it("gives two capital letters and never an empty string", async () => {
    const { initials } = await import("@/components/palette");
    expect(initials("Jakob Sternau")).toBe("JS");
    expect(initials("Dr. Anna Maria von Berg")).toBe("DB");
    expect(initials("the Duveen Brothers")).toBe("DB");
    expect(initials("(unknown)")).toBe("U");
  });
});

describe("six-museum names and dates", () => {
  const base = { id: "x-1", museumId: "1", title: "T", artist: "A", museumUrl: "https://example.org/1", license: "CC0", provenanceText: "A; B" };
  it("reads the full museum names the data lane writes", () => {
    expect(museumSlug("Princeton University Art Museum")).toBe("puam");
    expect(museumSlug("Minneapolis Institute of Art")).toBe("mia");
    expect(museumSlug("Rijksmuseum")).toBe("rijks");
    expect(() => museumSlug("Nowhere Museum")).toThrow();
  });
  it("shows start–end years when the museum leaves the display date empty", () => {
    expect(dateShown({ ...base, museum: "PUAM", dateDisplay: null, dateStart: 1841, dateEnd: 1892 })).toBe("1841–1892");
    expect(dateShown({ ...base, museum: "PUAM", dateDisplay: " ", dateStart: 1841, dateEnd: 1841 })).toBe("1841");
    expect(dateShown({ ...base, museum: "AIC", dateDisplay: "c. 1650", dateStart: 1650 })).toBe("c. 1650");
  });
  it("maps a Princeton work with no display date", () => {
    const rec = mapArtwork({ ...base, museum: "Princeton University Art Museum", dateDisplay: null, dateStart: 1841, dateEnd: 1892 });
    expect(rec.artwork.museum).toBe("puam");
    expect(rec.artwork.date_made).toBe("1841–1892");
  });
});
