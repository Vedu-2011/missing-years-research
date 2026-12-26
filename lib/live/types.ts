/**
 * Shapes of the files in data/live/ (written by scripts/import-live.ts, read by lib/live/read.ts).
 * Everything the site shows about real data comes from these files, never from typed numbers.
 */
import { z } from "zod";
import { LabelResult, MuseumSlug, WorkRecord } from "../schema/index.ts";

/** A label the reader (ia3) checked with AI and that both paths agreed on (or a third pass settled). */
export const VerifiedLabel = z.object({
  result: LabelResult,
  gap_years: z.array(z.number().int()),
  how: z.string(),
  quote: z.string().nullable(), // exact sentence from the museum's text, only for seizure / gap labels
  /** "Has a gap" only: nothing recorded for all of 1933–45 ("whole") or a gap between named owners ("between"). Computed from gap_years. */
  gap_kind: z.enum(["whole", "between"]).nullable().default(null),
  /** Seizure label only: "quoted" = a sentence outside [brackets] has a seizure word; "check_wording" = it does not (listed apart). */
  seizure_check: z.enum(["quoted", "check_wording"]).nullable().default(null),
});
export type VerifiedLabel = z.infer<typeof VerifiedLabel>;

export const VerifiedWork = z.object({ record: WorkRecord, label: VerifiedLabel });
export type VerifiedWork = z.infer<typeof VerifiedWork>;

/** What the reader's free rule path guessed. Never shown as a result, only marked "unverified". */
export const RuleGuess = LabelResult;


/** One row of the search index: [object_id, title, artist, date shown, year made, rule guess, verified result | null, held whole window]. */
export const IndexRow = z.tuple([
  z.string(),
  z.string(),
  z.string(),
  z.string(),
  z.number(),
  LabelResult.nullable(), // null when no rule guess exists (Rijksmuseum)
  LabelResult.nullable(),
  z.boolean(),
  z.string(), // detail code: "w" gap, nothing recorded 1933–45 | "b" gap between owners | "c" seizure, check wording | ""
]);
export type IndexRow = z.infer<typeof IndexRow>;

export const Interval = z.object({ k: z.number().int(), n: z.number().int(), pct: z.number(), lo: z.number(), hi: z.number() });
export type Interval = z.infer<typeof Interval>;

export const MuseumStats = z.object({
  slug: MuseumSlug,
  works_total: z.number().int(), // every European work made before 1946 that has a published text
  made_1500_1945: z.number().int(),
  made_before_1500: z.number().int(),
  held_whole_window: z.number().int(), // museum's own text says it held the work through 1933–45 (1500+ only)
  other_1500_1945: z.number().int(), // the "privately held" denominator
  /** null for a museum the reader has not labelled yet (Rijksmuseum): no headline rate. */
  sample: z
    .object({
      n: z.number().int(),
      documented: Interval,
      gap: Interval,
      gap_whole: Interval, // gap works with nothing recorded for any of 1933–45
      gap_between: Interval, // gap works with a gap between named owners
      seizure: Interval, // a sentence outside [brackets] has a seizure word
      seizure_check: Interval, // marked by the AI, but no such sentence: "check wording"
      cant_tell: Interval,
      seizure_count: z.number().int(),
      /** Works the text lets us decide (everything except Can't tell), and how many of those have a gap. */
      decidable_gap: Interval,
    })
    .nullable(),
  checked_by_ai: z.number().int(), // works with a verified label (all dates)
  verified_counts: z.record(z.string(), z.number().int()),
  rule_gap_guesses_unverified: z.number().int(),
});
export type MuseumStats = z.infer<typeof MuseumStats>;

export const SeizureItem = z.object({
   museum: MuseumSlug, object_id: z.string(), title: z.string(), artist: z.string(), date_made: z.string(), quote: z.string(), url: z.string(), found_by_word_scan: z.boolean().default(false) });
export type SeizureItem = z.infer<typeof SeizureItem>;

export const LiveStats = z.object({
  generated_at: z.string(),
  pulled_at: z.string(),
  reader_made: z.string(),
  museums: z.array(MuseumStats),
  scope: z.array(z.object({ slug: MuseumSlug, with_provenance: z.number().int(), dated_before_1946: z.number().int(), no_usable_date: z.number().int(), in_scope: z.number().int(), text_mentions_1933_45_year: z.number().int() })),
  seizure: z.array(SeizureItem),
  seizure_check: z.array(SeizureItem), // marked by the AI; no museum sentence outside [brackets] has a seizure word
  method: z.object({
    heldout_n: z.number().int(),
    label_agree: z.number().int(),
    label_agree_pct: z.number(),
    kappa: z.number(),
    definite_n: z.number().int(),
    definite_agree: z.number().int(),
    note: z.string(),
  }),
  validation: z.object({
    reader_version: z.string(),
    heldout_all: z.object({ n: z.number().int(), agree: z.number().int(), pct: z.number() }),
    built_on_museums: z.array(MuseumSlug).default([]), // the museums the readers were built and held-out tested on
    heldout_by_museum: z.record(z.string(), z.object({ n: z.number().int(), pct: z.number() })),
    third_pass_run: z.number().int(),
    answer_key: z.object({
      n: z.number().int(), agree: z.number().int(), pct: z.number(), lo: z.number(), hi: z.number(), what_this_is: z.string(), sampling: z.string(),
      by_label: z.array(z.object({ label: z.string(), said: z.number().int(), agrees: z.number().int() })),
      by_museum: z.array(z.object({ museum: z.string(), n: z.number().int(), agree: z.number().int() })),
      gap_years_identical: z.number().int(), gap_years_of: z.number().int(),
    }),
    names: z.object({
      works_with_match: z.number().int(), verified_gap_works: z.number().int(), verified_gap_with_match: z.number().int(),
      hand_check: z.array(z.object({ what: z.string(), n: z.number().int(), right: z.number().int() })),
    }),
    spend_usd: z.number(),
  }),
  cma_flags: z.object({
    gap_or_seizure_lo: z.number(), gap_or_seizure_hi: z.number(), not_flagged_n: z.number().int(), not_flagged_gap_or_seizure: z.number().int(),
    listed_by_museum: z.number().int(),
    listed_in_scope: z.number().int(),
    ai_checked: z.number().int(),
    gap_or_seizure: z.number().int(),
    cant_tell: z.number().int(),
    documented: z.number().int(),
  }),
  /** How well the rule parser and the AI agreed on a museum's own sample (Rijksmuseum, and Princeton / Mia once labelled). */
  museum_agreement: z.array(z.object({ slug: MuseumSlug, n: z.number().int(), agree: z.number().int(), pct: z.number(), kappa: z.number().nullable(), note: z.string(), hand_corrected: z.number().int().default(0) })).default([]),
  /** A museum's own Nazi-era list compared with my labels. `compare` is null until the list's works have been read. */
  own_lists: z.array(z.object({
    slug: MuseumSlug,
    list_name: z.string(),
    listed_by_museum: z.number().int(),
    listed_in_scope: z.number().int(),
    compare: z.object({
      ai_checked: z.number().int(), gap_or_seizure: Interval, cant_tell: z.number().int(), documented: z.number().int(),
      /** Princeton: all listed works read (689), of which `ai_checked` are the like-for-like ones (made 1500-1945, not museum-held). */
      read_all: z.number().int().nullable().default(null),
      /** Listed vs the random sample's unlisted works, same population filter; diff range is Newcombe 95%, in points. */
      versus: z.object({ n: z.number().int(), gap_or_seizure: Interval, diff_lo: z.number(), diff_hi: z.number() }).nullable().default(null),
    }).nullable(),
  })).default([]),
  other_museum_flags: z.array(z.object({ museum: z.string(), status: z.string() })),
  prior_work: z.object({ source: z.string(), records: z.number().int(), in_our_aic_set: z.number().int(), covers_in_scope: z.number().int() }),
  ai_checked_total: z.number().int(),
});
export type LiveStats = z.infer<typeof LiveStats>;

export const NameCheck = z.object({ list: z.string(), name: z.string(), type: z.string(), sentence: z.string(), url: z.string() });
export type NameCheck = z.infer<typeof NameCheck>;
