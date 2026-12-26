import { LABEL_RESULTS, type LabelResult } from "@/lib/schema";
import type { WorkView } from "@/lib/data/load";

export type LabelCounts = Record<LabelResult, number>;

export function countLabels(works: readonly WorkView[]): LabelCounts {
  const zero = Object.fromEntries(LABEL_RESULTS.map((r) => [r, 0])) as LabelCounts;
  return works.reduce<LabelCounts>((acc, w) => ({ ...acc, [w.label.result]: acc[w.label.result] + 1 }), zero);
}

/** Works with at least one year 1933–1945 with no record of an owner. */
export function withMissingYears(works: readonly WorkView[]): number {
  return works.filter((w) => w.label.gap_years.length > 0).length;
}
