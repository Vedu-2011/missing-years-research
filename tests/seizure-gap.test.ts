import { describe, expect, it } from "vitest";
import { checkSeizure, gapKind, labelDetail, outsideBrackets, quoteSaysSeizure } from "@/lib/live/seizure";

describe("outsideBrackets", () => {
  it("drops balanced, nested and cut-off bracket notes", () => {
    expect(outsideBrackets("Sold 1938 [note [inner] more] to X.")).toBe("Sold 1938 to X.");
    expect(outsideBrackets("Paul Rosenberg, Paris [Cultural Plunder by the ERR: Database")).toBe("Paul Rosenberg, Paris");
    expect(outsideBrackets("seized by the ERR] and sold")).toBe("and sold");
  });
});

describe("seizure rule", () => {
  it("a word only inside a citation bracket does not count", () => {
    expect(quoteSaysSeizure("Paul Rosenberg, Paris [Cultural Plunder by the ERR: Database of Art Objects")).toBe(false);
  });
  it("a word outside brackets counts and keeps the museum's own words", () => {
    expect(quoteSaysSeizure("confiscated by the ERR, 1940 [ERR card 12]")).toBe(true);
  });
  it("'In possession of the Nazis' has no list word", () => {
    expect(quoteSaysSeizure("1938-1945: In possession of the Nazis")).toBe(false);
  });
  it("falls back to another sentence outside brackets, or fails", () => {
    const text = "Paul Rosenberg [Cultural Plunder: Database]. Confiscated by the ERR, Paris [card]. Sold 1946.";
    expect(checkSeizure(text, "Paul Rosenberg [Cultural Plunder: Database")).toEqual({ ok: true, sentence: "Confiscated by the ERR, Paris [card]." });
    expect(checkSeizure("Paul Rosenberg [Plunder note]. Sold 1946.", "Paul Rosenberg [Plunder note]")).toEqual({ ok: false });
  });
});

describe("gap kind", () => {
  it("13 gap years is the whole window, fewer is a gap between owners", () => {
    expect(gapKind(Array.from({ length: 13 }, (_, i) => 1933 + i))).toBe("whole");
    expect(gapKind([1940, 1941])).toBe("between");
  });
  it("labelDetail picks one code", () => {
    expect(labelDetail({ gap_kind: "whole", seizure_check: null })).toBe("w");
    expect(labelDetail({ gap_kind: null, seizure_check: "check_wording" })).toBe("c");
    expect(labelDetail({ gap_kind: null, seizure_check: "quoted" })).toBe("");
  });
});
