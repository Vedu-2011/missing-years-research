/** Words that make a sentence a seizure or forced-sale mention (the list printed on /method). */
export const SEIZURE_WORDS = /\b(?:seiz|confiscat|forced|duress|expropriat|aryani|requisition|plunder|loot|stolen|theft|stole)/i;

/** Text inside [square brackets] is a citation or note, not the museum's statement about the work. */
export function outsideBrackets(text: string): string {
  let out = text;
  for (let prev = ""; prev !== out; ) {
    prev = out;
    out = out.replace(/\[[^\[\]]*\]/g, " ");
  }
  // A quote can be cut in the middle of a bracket: drop an opened-but-unclosed note and a closed-but-never-opened one.
  out = out.replace(/\[[^\]]*$/, " ").replace(/^[^\[]*\]/, " ");
  return out.replace(/\s+/g, " ").trim();
}

/**
 * The seizure rule (written on /method): a work counts as "mentions seizure or forced sale" only when a sentence of the museum's
 * own text, outside [square brackets], contains a word from SEIZURE_WORDS. Otherwise it is listed apart as "check wording".
 */
export function sentencesOutsideBrackets(text: string): string[] {
  return text.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+(?=[A-Z"“(])/).map((s) => s.trim()).filter(Boolean);
}

export function quoteSaysSeizure(quote: string | null | undefined): boolean {
  return !!quote && SEIZURE_WORDS.test(outsideBrackets(quote));
}

export type SeizureCheck = { ok: true; sentence: string } | { ok: false };

/** Checks the AI's quote first, then every sentence of the museum's text outside brackets. Pure code, no AI. */
export function checkSeizure(text: string, quote: string | null | undefined): SeizureCheck {
  if (quote && quoteSaysSeizure(quote)) return { ok: true, sentence: quote };
  const hit = sentencesOutsideBrackets(text).find((s) => SEIZURE_WORDS.test(outsideBrackets(s)));
  return hit ? { ok: true, sentence: hit } : { ok: false };
}

export const WHOLE_WINDOW_YEARS = 13;
/** "whole": nothing recorded for any of 1933–45. "between": at least one year named, at least one not. */
export function gapKind(gapYears: readonly number[]): "whole" | "between" {
  return gapYears.length >= WHOLE_WINDOW_YEARS ? "whole" : "between";
}

/** The one-letter detail code the badge and the search index use. */
export function labelDetail(v: { gap_kind: "whole" | "between" | null; seizure_check: "quoted" | "check_wording" | null }): "w" | "b" | "c" | "" {
  if (v.gap_kind === "whole") return "w";
  if (v.gap_kind === "between") return "b";
  return v.seizure_check === "check_wording" ? "c" : "";
}
