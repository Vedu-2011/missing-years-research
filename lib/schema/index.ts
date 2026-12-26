/**
 * Data contracts for Missing Years.
 * ia2 (museum data) produces Artwork[]; ia3 (reader) produces ProvEvent[] per work.
 * Timeline and Label are always computed by code (lib/timeline), never by AI.
 */
import { z } from "zod";

export const ERA_START = 1933;
export const ERA_END = 1945;
export const ERA_YEARS: readonly number[] = Object.freeze(
  Array.from({ length: ERA_END - ERA_START + 1 }, (_, i) => ERA_START + i),
);

export const MUSEUM_SLUGS = ["aic", "cma", "nga", "rijks", "puam", "mia"] as const;
export const MuseumSlug = z.enum(MUSEUM_SLUGS);
export type MuseumSlug = z.infer<typeof MuseumSlug>;

export const Artwork = z.object({
  museum: MuseumSlug,
  object_id: z.string().min(1),
  title: z.string().min(1),
  artist: z.string().min(1),
  date_made: z.string(), // as the museum writes it, e.g. "1887" or "c. 1650"
  place_made: z.string().nullable(),
  url: z.url(), // the work's page on the museum's own site
  image_url: z.url().nullable(), // only when the museum marks the image CC0 / public domain
  license: z.string().min(1), // e.g. "CC0"
  provenance_text: z.string(), // exact text from the museum's open data ("" if none)
});
export type Artwork = z.infer<typeof Artwork>;

export const DATE_QUALIFIERS = ["exact", "by", "circa", "before", "after", "unknown"] as const;
export const DateQualifier = z.enum(DATE_QUALIFIERS);
export type DateQualifier = z.infer<typeof DateQualifier>;

export const EventDate = z.object({
  year: z.number().int().min(1000).max(2100).nullable(),
  qualifier: DateQualifier,
});
export type EventDate = z.infer<typeof EventDate>;

export const METHODS = [
  "sale",
  "gift",
  "bequest",
  "inheritance",
  "seizure",
  "forced_sale",
  "restitution",
  "loan",
  "unknown",
] as const;
export const Method = z.enum(METHODS);
export type Method = z.infer<typeof Method>;

export const ProvEvent = z.object({
  owner: z.string().min(1),
  place: z.string().nullable(),
  from: EventDate,
  to: EventDate,
  method: Method, // how this owner GOT the work
  source_sentence: z.string().min(1), // must appear word for word in Artwork.provenance_text
});
export type ProvEvent = z.infer<typeof ProvEvent>;

export const UNCLEAR = "unclear" as const;
export const YearOwner = z.union([z.string().min(1), z.null()]); // owner name | null (no record) | "unclear"
export type YearOwner = string | null;

const eraYearKey = z
  .string()
  .regex(/^\d{4}$/)
  .refine((k) => Number(k) >= ERA_START && Number(k) <= ERA_END, "year outside 1933–1945");

export const Timeline = z.object({
  object_id: z.string().min(1),
  years: z
    .record(eraYearKey, YearOwner)
    .refine((y) => ERA_YEARS.every((yr) => String(yr) in y), "every year 1933–1945 must be present"),
});
export type Timeline = z.infer<typeof Timeline>;

export const LABEL_RESULTS = [
  "Fully documented",
  "Has a gap",
  "Mentions seizure or forced sale",
  "Can't tell",
] as const;
export const LabelResult = z.enum(LABEL_RESULTS);
export type LabelResult = z.infer<typeof LabelResult>;

export const Label = z.object({
  object_id: z.string().min(1),
  result: LabelResult,
  gap_years: z.array(z.number().int().min(ERA_START).max(ERA_END)),
  reason: z.string().min(1),
});
export type Label = z.infer<typeof Label>;

/** One work as ia2 + ia3 hand it to the site (data/<mode>/works.json is WorkRecord[]). */
export const WorkRecord = z.object({
  artwork: Artwork,
  events: z.array(ProvEvent),
});
export type WorkRecord = z.infer<typeof WorkRecord>;

/** data/<mode>/meta.json — where the data came from and when. Every number on screen cites this. */
export const DataMeta = z.object({
  mode: z.enum(["sample", "live"]),
  generated_at: z.string().min(1), // ISO date
  sources: z.array(z.object({ museum: MuseumSlug, url: z.url(), fetched_at: z.string().min(1) })),
  note: z.string(),
});
export type DataMeta = z.infer<typeof DataMeta>;

/** data/<mode>/validator.json (written by ia3): how often a second, independent method agreed with the labels. */
export const ValidatorResult = z.object({
  checked: z.number().int().min(0), // works labelled by both methods
  agreed: z.number().int().min(0),
  method: z.string().min(1), // one plain sentence: what the second method was
  run_at: z.string().min(1), // ISO date
});
export type ValidatorResult = z.infer<typeof ValidatorResult>;
