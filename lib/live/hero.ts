import { wilson } from "./map.ts";
import type { Interval, LiveStats } from "./types.ts";

export interface HeroNumbers {
  /** Share of all sampled works (six museums pooled) with no owner on record for some year in 1933-45, with its range. */
  gap: Interval;
  /** Number of works the site covers. */
  total: number;
  museums: number;
}

export function heroNumbers(s: LiveStats): HeroNumbers {
  const sampled = s.museums.flatMap((m) => (m.sample ? [m.sample.gap] : []));
  const n = sampled.reduce((a, i) => a + i.n, 0);
  const k = sampled.reduce((a, i) => a + i.k, 0);
  return { gap: wilson(k, n), total: s.museums.reduce((a, m) => a + m.works_total, 0), museums: s.museums.length };
}

/** One line, 15 words or fewer, with the number computed from the data. */
export function tagline(s: LiveStats): string {
  const { gap } = heroNumbers(s);
  return `${gap.pct}% of sampled museum works have no owner on record for years in 1933\u201345.`;
}
