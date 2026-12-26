/**
 * Builds the small, serializable data the /compare page needs, from data/live/stats.json and verified.json
 * at build time. Server only (reads files). Every number comes from those files or from k/n through wilson().
 */
import { liveStats, museumIndex, verifiedWorks } from "@/lib/live/read";
import type { LiveStats, VerifiedWork } from "@/lib/live/types";
import { MUSEUMS, type Museum } from "@/lib/museums";
import type { LabelResult, MuseumSlug } from "@/lib/schema";
import { wilson, type Share } from "./stats";
import type { CompareData, CompareMuseum, Example, ListCompare, ListSide } from "./types";

type OwnList = LiveStats["own_lists"][number];

function listFor(s: LiveStats, slug: MuseumSlug, own: OwnList | undefined): ListCompare | null {
  const c = own?.compare;
  if (!own || !c) return null;
  const listed = { label: "On the museum's list", share: wilson(c.gap_or_seizure.k, c.gap_or_seizure.n) };
  let notListed: ListSide | null = null;
  if (c.versus) {
    notListed = { label: "Random sample, not on the list", share: wilson(c.versus.gap_or_seizure.k, c.versus.gap_or_seizure.n) };
  } else if (slug === "cma") {
    // stats.json keeps Cleveland's "not on the list" counts in cma_flags; the range is computed from those counts.
    const f = s.cma_flags;
    notListed = { label: "Random sample, not on the list", share: wilson(f.not_flagged_gap_or_seizure, f.not_flagged_n) };
  }
  return { name: own.list_name, listedInScope: own.listed_in_scope, listed, notListed };
}

function listNoteFor(s: LiveStats, m: Museum, own: OwnList | undefined): string {
  if (own && !own.compare) return `${own.list_name} has not been read yet, so there is nothing to compare.`;
  if (own) return "";
  const status = s.other_museum_flags.find((f) => f.museum.toLowerCase() === m.slug)?.status;
  return status
    ? `No list to compare: ${status.replace(/\.$/, "")}.`
    : `This site has no ${m.name} list of works under Nazi-era research to compare with.`;
}

const EXAMPLE_KINDS: ReadonlyArray<{ result: LabelResult; detail: "w" | "b" | "" }> = [
  { result: "Mentions seizure or forced sale", detail: "" },
  { result: "Has a gap", detail: "b" },
  { result: "Has a gap", detail: "w" },
  { result: "Fully documented", detail: "" },
];

const SAMPLE_FIRST_YEAR = 1500;
const SAMPLE_LAST_YEAR = 1945;

/** Up to one work of each kind, in file order, so the same works show on every build. Only works made 1500–1945, like the sample. */
function examplesFor(slug: MuseumSlug, works: readonly VerifiedWork[]): Example[] {
  const yearOf = new Map(museumIndex(slug).map((r) => [r.id, r.year]));
  const inRange = (id: string): boolean => {
    const y = yearOf.get(id);
    return y !== undefined && y >= SAMPLE_FIRST_YEAR && y <= SAMPLE_LAST_YEAR;
  };
  return EXAMPLE_KINDS.flatMap(({ result, detail }) => {
    const w = works.find(
      (x) =>
        inRange(x.record.artwork.object_id) &&
        x.label.result === result &&
        (result !== "Has a gap" || (detail === "w" ? x.label.gap_kind === "whole" : x.label.gap_kind === "between")) &&
        (result !== "Mentions seizure or forced sale" || x.label.seizure_check === "quoted"),
    );
    if (!w) return [];
    const a = w.record.artwork;
    return [{ id: a.object_id, title: a.title, artist: a.artist, dateMade: a.date_made, result, detail, quote: w.label.quote }];
  });
}

export function buildCompareData(): CompareData {
  const s = liveStats();
  const verified = verifiedWorks();
  const museums = MUSEUMS.flatMap((m): CompareMuseum[] => {
    const st = s.museums.find((x) => x.slug === m.slug);
    const sm = st?.sample;
    if (!st || !sm) return [];
    const own = s.own_lists.find((l) => l.slug === m.slug);
    const share = (iv: { k: number; n: number }): Share => wilson(iv.k, iv.n);
    return [
      {
        slug: m.slug,
        name: m.name,
        shortName: m.shortName,
        sampleN: sm.n,
        pool: st.other_1500_1945,
        shares: {
          gap: share(sm.gap),
          documented: share(sm.documented),
          gap_whole: share(sm.gap_whole),
          gap_between: share(sm.gap_between),
          seizure: share(sm.seizure),
          seizure_check: share(sm.seizure_check),
          cant_tell: share(sm.cant_tell),
        },
        decidable: share(sm.decidable_gap),
        list: listFor(s, m.slug, own),
        listNote: listNoteFor(s, m, own),
        examples: examplesFor(m.slug, verified.filter((w) => w.record.artwork.museum === m.slug)),
      },
    ];
  });
  return { museums, pulledAt: s.pulled_at, readerMade: s.reader_made };
}
