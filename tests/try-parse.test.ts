import { describe, expect, it } from "vitest";
import { runRuleReader } from "@/lib/try/run";
import { splitSegments } from "@/lib/try/parse";

const r = (t: string) => runRuleReader(t);

describe("rule reader: ten tricky texts", () => {
  it("1. empty text can't be told", () => {
    expect(r("").label.result).toBe("Can't tell");
    expect(r("   \n ").events).toHaveLength(0);
  });
  it("2. one owner with one date is too little", () => {
    const o = r("J. B. Neumann");
    expect(o.label.result).toBe("Can't tell");
    expect(o.events.map((e) => e.owner)).toEqual(["J. B. Neumann"]);
  });
  it("3. AIC style: sold to the museum in 1889 holds the whole window", () => {
    const o = r("Pio Marinangeli, Rome; sold to the Art Institute of Chicago, 1889.");
    expect(o.label.result).not.toBe("Mentions seizure or forced sale");
    expect(o.events.map((e) => e.owner)).toEqual(["Pio Marinangeli", "Art Institute of Chicago"]);
  });
  it("4. AIC gap: 'July 1939' then gift in 1946 names 1939 only", () => {
    const o = r("Jean Goriany, New York, July 1939.  Given by Frank Hubachek, Chicago, 1946.");
    expect(o.label.result).toBe("Has a gap");
    expect(o.label.gap_years).toEqual([1933, 1934, 1935, 1936, 1937, 1938, 1940, 1941, 1942, 1943, 1944, 1945]);
    expect(o.timeline.years["1939"]).toBe("Jean Goriany");
  });
  it("5. CMA line style with a seizure word in the museum's own words", () => {
    const o = r(
      "The artist\n1940: Paul Rosenberg (1881-1959), Bordeaux, France\nConfiscated by Nazi ERR (Einsatzstab Reichsleiter Rosenberg), sent to Paris\n1941: Hermann Goering (1893-1946)\n1946: Recovered by Allied Forces, Munich\nabout 1947: Leigh Block, Chicago, IL",
    );
    expect(o.label.result).toBe("Mentions seizure or forced sale");
    expect(o.label.reason).toContain("Confiscated by Nazi ERR");
  });
  it("6. a seizure word only inside [brackets] does not count", () => {
    const o = r("Anna Weiss, Vienna, 1925; sold 1938 to Karl Braun, Berlin [see note: file on seizure claim]; Karl Braun by 1950.");
    expect(o.label.result).not.toBe("Mentions seizure or forced sale");
  });
  it("7. unknown owner is skipped, not guessed", () => {
    const o = r("Unknown; Hans Keller, Zurich, 1930; sold 1948 to the Museum.");
    expect(o.skipped.some((s) => /^Unknown/.test(s))).toBe(true);
    expect(o.events.map((e) => e.owner)).toContain("Hans Keller");
  });
  it("8. vague dates ('c. 1935') are unclear, never a firm owner year", () => {
    const o = r("Marie Lund, Paris, c. 1935; sold c. 1944 to Henri Roux, Lyon; Henri Roux until 1960.");
    expect(o.timeline.years["1935"]).toBe("unclear");
    expect(o.timeline.years["1940"]).not.toBe("Marie Lund");
    expect(["Has a gap", "Can't tell", "Fully documented"]).toContain(o.label.result);
  });
  it("9. a range '1930–38' gives owner years and the abbreviation 'Mr.' does not split a sentence", () => {
    expect(splitSegments("Sold to Mr. A. Smith, London, 1931. Then by descent.")).toHaveLength(2);
    const o = r("Otto Fein, Berlin, 1930–38; Lena Fein, London, 1938–1950; sold 1951 to the Museum.");
    expect(o.timeline.years["1935"]).toBe("Otto Fein");
    expect(o.timeline.years["1940"]).toBe("Lena Fein");
    expect(o.label.result).toBe("Fully documented");
  });
  it("10. long input is cut at 5,000 characters and says so", () => {
    const o = r("Anna Weiss, Vienna, 1925; ".repeat(400));
    expect(o.truncated).toBe(true);
    expect(o.used.join("").length).toBeLessThanOrEqual(5000);
  });
  it("11. every quote is word for word in the pasted text", () => {
    const text = "Otto Fein, Berlin, 1930–38; Lena Fein, London, 1938–1950";
    for (const e of r(text).events) expect(text).toContain(e.source_sentence);
  });
  it("12. text that is only a long story gives no owner and can't be told", () => {
    const o = r("This painting was probably made in a workshop and later admired by many visitors over the years.");
    expect(o.label.result).toBe("Can't tell");
  });
});

describe("rule reader: judge findings", () => {
  it("reads a dated list with no colons", () => {
    const o = r("c. 1935 Jacques Goudstikker, Amsterdam\n1940 Hermann Göring, Berlin\n1945 Allied recovery");
    expect(o.events.map((e) => e.owner)).toEqual(["Jacques Goudstikker", "Hermann Göring", "Allied recovery"]);
  });
  it("never reads a date word or pronoun as an owner", () => {
    const o = r("by 1938 Max Stern; until 1940; after 1942; his son, 1950");
    expect(o.events.map((e) => e.owner)).toEqual(["Max Stern"]);
  });
  it("reads Arabic-Indic and bold digits as years", () => {
    expect(r("Zoë Ünal, Wien, ١٩٣٦; sold 𝟏𝟗𝟑𝟖 to Karl Braun").events.map((e) => e.from.year)).toEqual([1936, 1938]);
  });
  it("rejects owners that are mostly digits", () => {
    expect(r("12345 678 9").events).toHaveLength(0);
  });
});

it("a seizure sentence that names nobody is still counted", () => {
  const o = r("Max Hirsch, Berlin, 1930; confiscated 1943; museum 1950");
  expect(o.label.result).toBe("Mentions seizure or forced sale");
});
it("no stray bracket on an owner name", () => {
  const o = r("Sold 1974 to Karl Braun (Cleveland Museum of Art)");
  expect(o.events.every((e) => !/[()]/.test(e.owner) || /\(.*\)/.test(e.owner))).toBe(true);
});

it("a seizure by a rejected 'owner' (Gestapo) still gives the seizure label", () => {
  expect(r("Anna Weiss, Vienna, until 1938; confiscated 1938 by the Gestapo; Karl Braun, 1950.").label.result).toBe("Mentions seizure or forced sale");
});
it("'Name until YEAR' keeps the name clean", () => {
  expect(r("Anna Weiss until 1938; Karl Braun, 1938").events[0].owner).toBe("Anna Weiss");
});
