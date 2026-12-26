/**
 * Pure mapping from the data lanes' output (ia2 artworks.json, ia3 labels.json) to this site's contracts.
 * Field map is written in docs/ARCHITECTURE.md. No file access here, so it is easy to test.
 */
import { LABEL_RESULTS, MUSEUM_SLUGS, WorkRecord, type LabelResult, type MuseumSlug } from "../schema/index.ts";
import { checkSeizure, gapKind } from "./seizure.ts";
import type { Interval, IndexRow, VerifiedLabel } from "./types.ts";

export interface RawArtwork {
  id: string;
  museum: string;
  museumId: string;
  title: string | null;
  artist: string | null;
  artistDisplay?: string;
  placeOfOrigin?: string;
  dateDisplay: string | null; // Princeton leaves some empty: the start–end years are shown instead
  dateEnd?: number | null;
  dateStart: number;
  museumUrl: string;
  license: string;
  provenanceText: string;
}

export interface RawLabel {
  museum: string;
  label: LabelResult | null;
  status: string;
  rule_label: LabelResult | null; // null: no rule guess exists for this work (Rijksmuseum)
  whole_window: boolean;
  era?: string;
  made_year?: number;
  how?: string;
  gap_years?: number[];
  quote?: string | null;
}

export const FIRST_HEADLINE_YEAR = 1500;

export function museumSlug(raw: string): MuseumSlug {
  const alias: Record<string, string> = { rijksmuseum: "rijks", "princeton university art museum": "puam", "minneapolis institute of art": "mia" };
  const slug = alias[raw.toLowerCase()] ?? raw.toLowerCase();
  if (!(MUSEUM_SLUGS as readonly string[]).includes(slug)) throw new Error(`Unknown museum "${raw}"`);
  return slug as MuseumSlug;
}

/** ia2 Artwork -> WorkRecord. Events are empty: ia3 gave labels for checked works, not event lists. Throws on a contract break. */
/** The date as the museum shows it; Princeton leaves some empty, so the start–end years stand in. */
export function dateShown(raw: RawArtwork): string {
  return raw.dateDisplay?.trim() || (raw.dateEnd && raw.dateEnd !== raw.dateStart ? `${raw.dateStart}–${raw.dateEnd}` : String(raw.dateStart));
}

export function mapArtwork(raw: RawArtwork): WorkRecord {
  return WorkRecord.parse({
    artwork: {
      museum: museumSlug(raw.museum),
      object_id: raw.museumId,
      title: (raw.title ?? "").trim() || "Untitled",
      artist: (raw.artist ?? "").trim() || "Artist not named by the museum",
      date_made: dateShown(raw),
      place_made: raw.placeOfOrigin?.trim() ? raw.placeOfOrigin.trim() : null,
      url: raw.museumUrl,
      image_url: null, // ia2 data has no image links; none is shown rather than guessed
      license: museumSlug(raw.museum) === "puam" ? "Not stated" : raw.license || "Not stated", // Princeton states no licence (matches the codebook)
      provenance_text: raw.provenanceText,
    },
    events: [],
  });
}

function squash(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

/** The label's quote must be a word-for-word piece of the museum's text. Returns it, or throws. */
export function checkedQuote(label: RawLabel, text: string, id: string): string | null {
  if (!label.quote) return null;
  if (!squash(text).includes(squash(label.quote))) throw new Error(`${id}: quote is not in the museum's text`);
  return label.quote;
}

export function mapVerifiedLabel(label: RawLabel, text: string, id: string): VerifiedLabel {
  if (!label.label) throw new Error(`${id}: not a verified label`);
  const gapYears = label.gap_years ?? [];
  const quote = checkedQuote(label, text, id);
  let seizureCheck: VerifiedLabel["seizure_check"] = null;
  let shownQuote = quote;
  if (label.label === "Mentions seizure or forced sale") {
    const c = checkSeizure(text, quote);
    seizureCheck = c.ok ? "quoted" : "check_wording";
    if (c.ok) shownQuote = c.sentence;
  }
  return { result: label.label, gap_years: gapYears, how: (label.how ?? "").replace("hand-corrected from", "corrected by second check (careful AI review, not a person) from"), quote: shownQuote, gap_kind: label.label === "Has a gap" ? gapKind(gapYears) : null, seizure_check: seizureCheck };
}

/** detail: "w" gap with nothing recorded 1933–45, "b" gap between owners, "c" seizure mark to check, "" otherwise. */
export function indexRow(raw: RawArtwork, label: RawLabel, detail = ""): IndexRow {
  return [raw.museumId, (raw.title ?? "").trim() || "Untitled", (raw.artist ?? "").trim() || "Artist not named by the museum", dateShown(raw), label.made_year ?? raw.dateStart, label.rule_label, label.label, label.whole_window, detail];
}

export function wilson(k: number, n: number, z = 1.96): Interval {
  if (n === 0) return { k, n, pct: 0, lo: 0, hi: 0 };
  const p = k / n;
  const d = 1 + (z * z) / n;
  const c = p + (z * z) / (2 * n);
  const w = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  const round = (x: number) => Math.round(x * 1000) / 10;
  return { k, n, pct: round(p), lo: Math.max(0, round((c - w) / d)), hi: Math.min(100, round((c + w) / d)) };
}

export function emptyCounts(): Record<LabelResult, number> {
  return Object.fromEntries(LABEL_RESULTS.map((r) => [r, 0])) as Record<LabelResult, number>;
}
