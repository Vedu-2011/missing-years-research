import { describe, expect, it } from "vitest";
import { ownListText } from "../lib/live/text.ts";

const iv = (k: number, n: number, lo: number, hi: number) => ({ k, n, pct: Math.round((k / n) * 1000) / 10, lo, hi });
const list = (versus: boolean) => ({
  slug: "puam" as const, list_name: "x", listed_by_museum: 746, listed_in_scope: 689,
  compare: { ai_checked: 547, read_all: 689, gap_or_seizure: iv(14, 547, 1.5, 4.2), cant_tell: 513, documented: 20, versus: versus ? { n: 261, gap_or_seizure: iv(5, 261, 0.8, 4.4), diff_lo: -2.1, diff_hi: 2.7 } : null },
});

describe("ownListText", () => {
  it("says the two groups cannot be told apart when the difference range includes zero", () => {
    const t = ownListText(list(true));
    expect(t).toContain("14 show a gap");
    expect(t).toContain("5 of 261");
    expect(t).toContain("cannot tell the two apart");
  });
  it("shows no comparison when the list was not read", () => {
    expect(ownListText({ ...list(false), compare: null })).toContain("not read");
  });
});
