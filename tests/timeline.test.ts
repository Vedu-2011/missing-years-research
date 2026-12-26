import { describe, expect, it } from "vitest";
import { buildYears } from "@/lib/timeline/build";
import { buildTimeline, keepVerifiedEvents, labelWork, MIN_QUOTE_LENGTH, yearRanges } from "@/lib/timeline/label";
import { Artwork, Label, ProvEvent, Timeline, type DateQualifier, type Method } from "@/lib/schema";

type D = [number | null, DateQualifier];
function ev(owner: string, from: D, to: D = [null, "unknown"], method: Method = "sale", sentence = `${owner}.`): ProvEvent {
  return ProvEvent.parse({
    owner,
    place: null,
    from: { year: from[0], qualifier: from[1] },
    to: { year: to[0], qualifier: to[1] },
    method,
    source_sentence: sentence,
  });
}
const yearsOf = (events: ProvEvent[]) => buildYears(events);
const label = (events: ProvEvent[]) => labelWork("x", events, buildTimeline("x", events));

describe("buildYears", () => {
  it("fills every year with a direct chain of exact hand-overs", () => {
    const y = yearsOf([ev("A", [1900, "exact"]), ev("B", [1937, "exact"]), ev("Museum", [1950, "exact"])]);
    expect(y["1933"]).toBe("A");
    expect(y["1936"]).toBe("A");
    expect(y["1937"]).toBe("B"); // hand-over year goes to the new owner
    expect(y["1945"]).toBe("B");
    expect(Object.keys(y)).toHaveLength(13);
  });

  it('"by 1938" leaves the years before it as a gap', () => {
    const y = yearsOf([ev("A", [1920, "exact"]), ev("B", [1938, "by"]), ev("Museum", [1960, "exact"])]);
    expect(y["1933"]).toBeNull();
    expect(y["1937"]).toBeNull();
    expect(y["1938"]).toBe("B");
    expect(y["1945"]).toBe("B");
  });

  it("circa dates make the nearby years unclear, not a gap", () => {
    const y = yearsOf([ev("A", [1910, "exact"], [1936, "circa"]), ev("B", [1936, "circa"])]);
    expect(y["1935"]).toBe("A");
    expect(y["1936"]).toBe(UNCLEAR_STR);
    expect(y["1937"]).toBe("B");
  });

  it("two owners claiming the same years are unclear", () => {
    const y = yearsOf([ev("A", [1930, "exact"], [1940, "exact"]), ev("B", [1935, "exact"], [1950, "exact"])]);
    expect(y["1934"]).toBe("A");
    expect(y["1935"]).toBe(UNCLEAR_STR);
    expect(y["1940"]).toBe(UNCLEAR_STR);
    expect(y["1941"]).toBe("B");
  });

  it("an owner that sold in 1935 and a next owner from 1937 leaves 1936 empty", () => {
    const y = yearsOf([ev("A", [1900, "exact"], [1935, "exact"]), ev("B", [1937, "exact"])]);
    expect(y["1935"]).toBe("A");
    expect(y["1936"]).toBeNull();
    expect(y["1937"]).toBe("B");
  });

  it('"after 1938" start is unclear from 1939, not owned', () => {
    const y = yearsOf([ev("A", [1900, "exact"], [1938, "exact"]), ev("B", [1938, "after"], [1942, "exact"]), ev("C", [1942, "exact"])]);
    expect(y["1938"]).toBe("A");
    expect(y["1939"]).toBe(UNCLEAR_STR);
    expect(y["1942"]).toBe("C");
  });
});

const UNCLEAR_STR = "unclear";

describe("labelWork", () => {
  it("no events -> Can't tell", () => {
    expect(label([]).result).toBe("Can't tell");
  });

  it("no dates at all -> Can't tell", () => {
    const l = label([ev("A", [null, "unknown"]), ev("B", [null, "unknown"])]);
    expect(l.result).toBe("Can't tell");
    expect(l.reason).toMatch(/no dates/);
  });

  it("chain with no gaps -> Fully documented", () => {
    const l = label([ev("A", [1900, "exact"]), ev("B", [1937, "exact"]), ev("Museum", [1950, "exact"])]);
    expect(l.result).toBe("Fully documented");
    expect(l.gap_years).toEqual([]);
  });

  it('"by 1938" -> Has a gap 1933–1937 with a plain reason', () => {
    const l = label([ev("A", [1920, "exact"]), ev("B", [1938, "by"])]);
    expect(l.result).toBe("Has a gap");
    expect(l.gap_years).toEqual([1933, 1934, 1935, 1936, 1937]);
    expect(l.reason).toBe("No record of who owned it in 1933–1937.");
  });

  it("seizure wins over a gap and quotes the museum's sentence", () => {
    const l = label([ev("A", [1920, "exact"]), ev("Agency", [1940, "by"], [null, "unknown"], "seizure", "Seized by the Agency."), ev("A heirs", [1947, "exact"], [null, "unknown"], "restitution")]);
    expect(l.result).toBe("Mentions seizure or forced sale");
    expect(l.reason).toContain('"Seized by the Agency."');
    expect(l.gap_years).toContain(1939);
  });

  it("only one dated line -> Can't tell", () => {
    const l = label([ev("A", [1939, "circa"], [1939, "circa"]), ev("B", [null, "unknown"])]);
    expect(l.result).toBe("Can't tell");
    expect(l.reason).toMatch(/only one date/);
  });

  it("only vague circa dates across the era -> Can't tell", () => {
    const l = label([ev("A", [1933, "circa"], [1934, "circa"]), ev("B", [1935, "after"], [1946, "circa"]), ev("C", [1946, "circa"])]);
    expect(l.result).toBe("Can't tell");
  });

  it("overlapping owners with no gap -> Can't tell", () => {
    const l = label([ev("A", [1920, "exact"], [1940, "exact"]), ev("B", [1935, "exact"])]);
    expect(l.result).toBe("Can't tell");
  });

  it("output passes the zod contracts", () => {
    const events = [ev("A", [1920, "exact"]), ev("B", [1938, "by"])];
    const t = buildTimeline("x", events);
    expect(() => Timeline.parse(t)).not.toThrow();
    expect(() => Label.parse(labelWork("x", events, t))).not.toThrow();
  });
});

describe("keepVerifiedEvents", () => {
  const art = Artwork.parse({
    museum: "aic",
    object_id: "1",
    title: "T",
    artist: "A",
    date_made: "1900",
    place_made: null,
    url: "https://example.org/1",
    image_url: null,
    license: "CC0",
    provenance_text: "Jane  Doe, Paris, by 1920; sold to John Roe, 1937.",
  });
  it("keeps quotes found word for word (spaces normalized) and drops made-up ones", () => {
    const good = { ...ev("Jane", [1920, "by"]), source_sentence: "Jane Doe, Paris, by 1920" };
    const bad = { ...ev("Max", [1930, "exact"]), source_sentence: "Max owned it in 1930" };
    expect(keepVerifiedEvents(art, [good, bad])).toEqual([good]);
  });
});

describe("yearRanges", () => {
  it("joins runs of years", () => {
    expect(yearRanges([1933, 1934, 1935, 1940, 1942, 1943])).toBe("1933–1935, 1940, 1942–1943");
  });
});

describe("labelWork seizure with thin dates", () => {
  it("a seizure is reported even when only one line has a date", () => {
    const l = labelWork("x", [ev("A", [null, "unknown"]), ev("Agency", [1939, "exact"], [null, "unknown"], "seizure", "Confiscated by the Agency.")], buildTimeline("x", []));
    expect(l.result).toBe("Mentions seizure or forced sale");
  });
});

describe("review fixes", () => {
  it("a stated end year is never extended, even when how sure is unknown", () => {
    const y = yearsOf([ev("A", [1920, "exact"], [1940, "unknown"]), ev("B", [1945, "exact"])]);
    expect(y["1940"]).toBe("A");
    expect(y["1941"]).toBeNull();
    expect(y["1944"]).toBeNull();
    expect(y["1945"]).toBe("B");
  });

  it("a loan does not change the owner", () => {
    const y = yearsOf([
      ev("A", [1920, "exact"]),
      ev("Show", [1936, "exact"], [1937, "exact"], "loan"),
      ev("B", [1950, "exact"]),
    ]);
    expect(y["1936"]).toBe("A");
    expect(y["1945"]).toBe("A");
  });

  it("dates that go backwards -> Can't tell", () => {
    const l = label([ev("A", [1950, "exact"]), ev("B", [1920, "exact"])]);
    expect(l.result).toBe("Can't tell");
    expect(l.reason).toMatch(/not in order/);
  });

  it("the AI's seizure tag alone is not enough; the quote must say it", () => {
    const l = label([ev("A", [1920, "exact"]), ev("B", [1938, "exact"], [null, "unknown"], "seizure", "Sold to B, 1938.")]);
    expect(l.result).toBe("Fully documented");
  });

  it("forced sale is reported when the quote says so", () => {
    const l = label([ev("A", [1920, "exact"]), ev("B", [1938, "exact"], [null, "unknown"], "forced_sale", "Sold under duress to B, 1938.")]);
    expect(l.result).toBe("Mentions seizure or forced sale");
    expect(l.reason).toContain("a forced sale");
  });

  it("very short quotes are dropped even if they appear in the text", () => {
    const art = Artwork.parse({
      museum: "aic", object_id: "2", title: "T", artist: "A", date_made: "1900", place_made: null,
      url: "https://example.org/2", image_url: null, license: "CC0",
      provenance_text: "Paris. Sold to John Roe, 1937.",
    });
    const tiny = ev("X", [1937, "exact"], [null, "unknown"], "sale", "Paris");
    const ok = ev("John Roe", [1937, "exact"], [null, "unknown"], "sale", "Sold to John Roe, 1937.");
    expect("Paris".length).toBeLessThan(MIN_QUOTE_LENGTH);
    expect(keepVerifiedEvents(art, [tiny, ok])).toEqual([ok]);
  });

  it("vague-only works report no gap years", () => {
    const l = label([ev("A", [1900, "exact"], [1939, "circa"]), ev("B", [1939, "circa"])]);
    expect(l.gap_years).toEqual([]);
  });
});
