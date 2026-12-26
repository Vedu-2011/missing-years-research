import { describe, expect, it } from "vitest";
import { buildInquiry, mailtoLink, quotedLines } from "../lib/ask/draft.ts";

const base = {
  museumName: "Test Museum",
  contactEmail: "prov@example.org",
  title: "A Painting",
  artist: "An Artist",
  objectId: "1900.1",
  url: "https://example.org/1900.1",
  provenanceText: "Made in 1900. Sold in 1925 to A. B. Held until 1950 by C. D. Given to the museum in 1960.",
  result: "Has a gap" as const,
  gapYears: [1933, 1934, 1935, 1940],
  quote: null,
};

describe("ask the museum draft", () => {
  it("quotes the record's own lines and names the missing years", () => {
    const q = buildInquiry(base);
    expect(q.body).toContain("1933–1935, 1940");
    expect(q.body).toContain("is not proof");
    for (const l of quotedLines(base.provenanceText)) expect(base.provenanceText).toContain(l);
  });
  it("quotes sentences that mention 1933–45 years, else the first two", () => {
    expect(quotedLines("Sold in 1938 to X. Later sold.")).toEqual(["Sold in 1938 to X."]);
    expect(quotedLines("One. Two. Three.")).toEqual(["One.", "Two."]);
  });
  it("asks about vague dates for Can't tell", () => {
    const q = buildInquiry({ ...base, result: "Can't tell", gapYears: [] });
    expect(q.body).toContain("too vague");
  });
  it("builds a mailto with CRLF and encoded fields", () => {
    const link = mailtoLink(buildInquiry(base));
    expect(link).toMatch(/^mailto:prov@example\.org\?subject=/);
    expect(link).toContain("%0D%0A");
  });
  it("gives no mailto when the museum publishes no address", () => {
    const q = buildInquiry({ ...base, contactEmail: null });
    expect(q.to).toBeNull();
    expect(mailtoLink(q)).toBeNull();
  });
  it("hides the mailto link when it is too long", () => {
    const q = buildInquiry(base);
    expect(mailtoLink({ ...q, body: q.body + "x".repeat(2000) })).toBeNull();
  });
  it("caps the quoted text", () => {
    const long = Array.from({ length: 40 }, (_, i) => `Sold in 193${i % 10} to person number ${i}.`).join(" ");
    expect(quotedLines(long).join(" ").length).toBeLessThanOrEqual(700);
  });
});
