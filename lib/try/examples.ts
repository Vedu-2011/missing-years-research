import { verifiedWorks } from "@/lib/live/read";
import { getMuseum } from "@/lib/museums";
import { runRuleReader } from "./run";

export interface TryExample {
  key: string;
  name: string;
  text: string;
  credit: string;
}

const PICKS = [
  { key: "documented", name: "An owner for every year", match: (r: string, k: string | null) => r === "Fully documented" && k === null },
  { key: "gap", name: "A gap between named owners", match: (r: string, k: string | null) => r === "Has a gap" && k === "between" },
  { key: "seizure", name: "The museum mentions a seizure", match: (r: string) => r === "Mentions seizure or forced sale" },
] as const;

/** Three real museum texts, picked by code from the verified data: the shortest with a 1930s–40s date that the rule reader labels the same as the published label. */
export function tryExamples(): TryExample[] {
  const works = verifiedWorks();
  return PICKS.flatMap((p) => {
    const hit = works
      .filter((w) => p.match(w.label.result, w.label.gap_kind))
      .filter((w) => w.label.seizure_check !== "check_wording")
      .filter((w) => w.record.artwork.provenance_text.length >= 60 && w.record.artwork.provenance_text.length <= 700)
      .filter((w) => /\b19[3-4]\d\b/.test(w.record.artwork.provenance_text))
      .sort((a, b) => a.record.artwork.provenance_text.length - b.record.artwork.provenance_text.length)
      // Only offer a text the rule reader labels the same way the published label says, so the demo agrees with the site.
      .find((w) => {
        const o = runRuleReader(w.record.artwork.provenance_text);
        return o.label.result === w.label.result && o.events.length >= 2;
      });
    if (!hit) return [];
    const a = hit.record.artwork;
    return [{ key: p.key, name: p.name, text: a.provenance_text, credit: `${a.title}, ${getMuseum(a.museum)?.name ?? a.museum}, ${a.object_id}` }];
  });
}
