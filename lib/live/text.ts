import type { LiveStats } from "./types.ts";

const num = (x: number): string => x.toLocaleString("en-US");
const joinAnd = (xs: string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** The museums the two readers were built and held-out tested on, computed from the validation data (not typed). */
export function builtOnMuseums(s: LiveStats, name: (slug: string) => string): string {
  return joinAnd(s.validation.built_on_museums.map(name));
}

type OwnList = LiveStats["own_lists"][number];
const pct = (i: { pct: number; lo: number; hi: number }): string => `${i.pct}%, likely range ${i.lo}–${i.hi}%`;

/** One computed paragraph about a museum's own list. Princeton's is a like-for-like comparison with the unlisted works of the random sample. */
export function ownListText(l: OwnList): string {
  const c = l.compare;
  if (!c) return "I have not read those works yet, so there is no comparison to show.";
  const base = `I checked ${num(c.read_all ?? c.ai_checked)} of them with AI. ${c.read_all ? `${num(c.ai_checked)} of those are made 1500–1945 and not held by the museum all through 1933–45, the same kind of work as my random sample. ` : ""}Of those ${num(c.ai_checked)}, ${c.gap_or_seizure.k} show a gap or a seizure mention (${pct(c.gap_or_seizure)}), ${c.cant_tell} can't be told, and ${c.documented} are fully documented.`;
  if (!c.versus) return base;
  const v = c.versus;
  const spans0 = c.versus.diff_lo <= 0 && c.versus.diff_hi >= 0;
  return `${base} In my random sample, the works not on the list had a gap or a seizure mention in ${v.gap_or_seizure.k} of ${v.n} (${pct(v.gap_or_seizure)}). The difference is ${v.diff_lo.toString().replace("-", "−")} to +${v.diff_hi} percentage points${spans0 ? ", a range that includes zero, so I cannot tell the two apart" : ""}.`;
}
