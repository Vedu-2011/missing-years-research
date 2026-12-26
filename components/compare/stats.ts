/**
 * Small, pure math for the /compare page. No typed numbers: every range comes from a count (k of n).
 * wilson() reproduces the 95% ranges the data lane wrote into data/live/stats.json (tests/compare.test.ts checks this),
 * so a range computed here matches the ones read from the file.
 */

const Z = 1.959964; // 95%
const round1 = (x: number): number => Math.round(x * 10) / 10;

export interface Share {
  k: number;
  n: number;
  pct: number;
  lo: number;
  hi: number;
}

interface Raw {
  p: number;
  lo: number;
  hi: number;
}

/** Wilson score interval as fractions (0–1), unrounded. */
function wilsonRaw(k: number, n: number): Raw {
  if (n <= 0) return { p: 0, lo: 0, hi: 0 };
  const p = k / n;
  const z2 = Z * Z;
  const mid = (p + z2 / (2 * n)) / (1 + z2 / n);
  const half = (Z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / (1 + z2 / n);
  return { p, lo: Math.max(0, mid - half), hi: Math.min(1, mid + half) };
}

/** k of n as a share in percent with its 95% likely range, rounded to one decimal like stats.json. */
export function wilson(k: number, n: number): Share {
  if (!Number.isInteger(k) || !Number.isInteger(n) || k < 0 || n < 0 || k > n) {
    throw new Error(`wilson: need whole numbers with 0 <= k <= n, got k=${k} n=${n}`);
  }
  const r = wilsonRaw(k, n);
  return { k, n, pct: round1(r.p * 100), lo: round1(r.lo * 100), hi: round1(r.hi * 100) };
}

export interface Diff {
  /** a minus b, in percentage points */
  points: number;
  lo: number;
  hi: number;
}

/** Newcombe's 95% range for the difference of two shares (a − b), in percentage points, from the raw counts. */
export function newcombe(a: { k: number; n: number }, b: { k: number; n: number }): Diff {
  const A = wilsonRaw(a.k, a.n);
  const B = wilsonRaw(b.k, b.n);
  const d = A.p - B.p;
  const lo = d - Math.sqrt((A.p - A.lo) ** 2 + (B.hi - B.p) ** 2);
  const hi = d + Math.sqrt((A.hi - A.p) ** 2 + (B.p - B.lo) ** 2);
  return { points: round1(d * 100), lo: round1(lo * 100), hi: round1(hi * 100) };
}

export type Verdict = "a" | "b" | "same";

/** Which museum is clearly higher, or "same" when the range of the difference includes zero. */
export function verdict(diff: Diff): Verdict {
  if (diff.lo > 0) return "a";
  if (diff.hi < 0) return "b";
  return "same";
}

/** Bar scale for one row: the bigger of the two upper ends, rounded up to a step of 5 (at least 5). */
export function rowScale(...his: number[]): number {
  const top = Math.max(0, ...his);
  return Math.min(100, Math.max(5, Math.ceil(top / 5) * 5));
}
