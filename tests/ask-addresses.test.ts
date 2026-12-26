import { describe, expect, it } from "vitest";
import { buildInquiry, mailtoLink } from "../lib/ask/draft";
import { verifiedWorks } from "../lib/live/read";
import { getMuseum } from "../lib/museums";
import type { MuseumSlug } from "../lib/schema";

const MAX_LINK_LENGTH = 2_000;
const APP_LINK_CAP = 1_800;
const RECORD_COUNT = 20;
const LENGTH_TEST_RECIPIENT = "provenance@example.invalid";

// Configured recipients confirmed against their museum's own page. See docs/ASK-ADDRESSES-CHECK.md.
const verifiedRecipients: ReadonlyArray<[MuseumSlug, string]> = [
  ["aic", "provenance@artic.edu"],
  ["cma", "ProvenanceResearch@clevelandart.org"],
];

describe("Ask the museum recipients", () => {
  it.each(verifiedRecipients)("%s uses the published address %s", (slug, email) => {
    expect(getMuseum(slug)?.contactEmail).toBe(email);
  });
});

const longestDrafts = verifiedWorks()
  .flatMap(({ record: { artwork }, label }) => {
    const result = label.result;
    if (result !== "Has a gap" && result !== "Can't tell") return [];
    if (result === "Has a gap" && label.gap_years.length === 0) return [];

    return [{
      id: `${artwork.museum}/${artwork.object_id}`,
      artwork,
      result,
      gapYears: label.gap_years,
      quote: label.quote,
    }];
  })
  .sort((a, b) =>
    b.artwork.provenance_text.length - a.artwork.provenance_text.length || a.id.localeCompare(b.id),
  )
  .slice(0, RECORD_COUNT);

describe("Ask the museum mailto for the longest eligible live records", () => {
  it("covers 20 checked records with a draft", () => {
    expect(longestDrafts).toHaveLength(RECORD_COUNT);
  });

  it.each(longestDrafts)("$id keeps the encoded link within the limit or offers copy only", ({
    artwork, result, gapYears, quote,
  }) => {
    const museum = getMuseum(artwork.museum);
    if (!museum) throw new Error(`Unknown museum: ${artwork.museum}`);

    const inquiry = buildInquiry({
      museumName: museum.name,
      contactEmail: LENGTH_TEST_RECIPIENT,
      title: artwork.title,
      artist: artwork.artist,
      objectId: artwork.object_id,
      url: artwork.url,
      provenanceText: artwork.provenance_text,
      result,
      gapYears,
      quote,
    });
    const link = mailtoLink(inquiry);
    expect(inquiry.body).toContain(artwork.url);
    const body = inquiry.body.replaceAll("\n", "\r\n");
    const encodedSubject = encodeURIComponent(inquiry.subject);
    const encodedBody = encodeURIComponent(body);
    const encodedLength = `mailto:${LENGTH_TEST_RECIPIENT}?subject=${encodedSubject}&body=${encodedBody}`.length;

    if (encodedLength > APP_LINK_CAP) {
      expect(link).toBeNull();
      return;
    }

    if (link === null) throw new Error("The encoded draft fits but has no mailto link");
    expect(link.length).toBeLessThan(MAX_LINK_LENGTH);
    const parsed = new URL(link);
    expect(parsed.protocol).toBe("mailto:");
    expect(parsed.pathname).toBe(LENGTH_TEST_RECIPIENT);
    expect(parsed.searchParams.get("subject")).toBe(inquiry.subject);
    expect(parsed.searchParams.get("body")).toBe(body);
  });
});
