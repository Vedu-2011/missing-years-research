import { AskMuseumDraft } from "@/components/AskMuseumDraft";
import { buildInquiry } from "@/lib/ask/draft";
import type { Museum } from "@/lib/museums";
import type { Artwork } from "@/lib/schema";

interface AskMuseumProps {
  museum: Museum;
  artwork: Artwork;
  result: string | null;
  gapYears: readonly number[];
  quote?: string | null;
  sample: boolean;
}

/** Offered on works labelled "Has a gap" or "Can't tell". Nothing is sent by the site. */
export function AskMuseum({ museum, artwork, result, gapYears, quote = null, sample }: AskMuseumProps) {
  if (result !== "Has a gap" && result !== "Can't tell") return null;
  if (result === "Has a gap" && gapYears.length === 0) return null;
  if (sample) {
    return (
      <div className="rounded-xl bg-card px-5 py-4 shadow-soft">
        <p className="font-medium">Ask the museum</p>
        <p className="mt-1 text-ink-soft text-sm">
          Turned off for sample works, so nobody emails {museum.name} about a made-up painting. On real works this
          shows a short, polite question you can edit and send yourself.
        </p>
      </div>
    );
  }
  const inquiry = buildInquiry({
    museumName: museum.name,
    contactEmail: museum.contactEmail,
    title: artwork.title,
    artist: artwork.artist,
    objectId: artwork.object_id,
    url: artwork.url,
    provenanceText: artwork.provenance_text,
    result,
    gapYears,
    quote,
  });
  return (
    <AskMuseumDraft initial={inquiry} museumName={museum.name} shortName={museum.shortName} contactSource={museum.contactSource} />
  );
}
