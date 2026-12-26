import type { Interval } from "@/lib/live/types";

export const num = (n: number): string => n.toLocaleString("en-US");

/** "84.6% (likely range 72.5–92%)": never a percentage without its range. */
export function withRange(i: Interval): string {
  return `${i.pct}% (likely range ${i.lo}–${i.hi}%)`;
}
