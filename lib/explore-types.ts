/** Shape of data/live/explore.json (written by scripts/build-explore.ts, read by lib/explore.ts). */
import { z } from "zod";
import { LabelResult, MuseumSlug } from "./schema/index.ts";

export const ExploreWork = z.object({
  id: z.string().min(1),
  title: z.string(),
  artist: z.string(),
  date: z.string(),
  label: LabelResult,
  gap: z.array(z.number().int().min(1933).max(1945)), // years with no owner on record
  name: z.boolean(), // a name in the text matched the ERR Project or the 1946 ALIU red flag list
});
export type ExploreWork = z.infer<typeof ExploreWork>;

export const ExploreFile = z.object({
  generated_at: z.string(),
  pulled_at: z.string(),
  museums: z.array(z.object({ slug: MuseumSlug, works: z.array(ExploreWork) })),
});
export type ExploreFile = z.infer<typeof ExploreFile>;
