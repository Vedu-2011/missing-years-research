/** Rules the lens data export follows. Kept apart from the script so tests can check them. */
import type { LabelResult } from "../../lib/schema/index.ts";

export const LENS_MUSEUMS = ["aic", "cma", "nga"] as const;
export type LensMuseum = (typeof LENS_MUSEUMS)[number];

/** Where the lens links to. The live site address (see docs and handoffs). */
export const LENS_SITE = "https://missing-years.vercel.app";

export const RESULT_CODES: Record<LabelResult, string> = {
  "Fully documented": "d",
  "Has a gap": "g",
  "Mentions seizure or forced sale": "s",
  "Can't tell": "c",
};

const ERA_FIRST = 1933;
const ERA_LAST = 1945;
/** Longer lines are cut at a word and end with "…" so the panel stays small. The kept part is word for word. */
export const QUOTE_MAX = 280;

/** How many years a sentence's nearest year sits from 1933–45 (0 = inside). Infinity when it names no year. */
export function eraDistance(sentence: string): number {
  // Life dates ("[1858–1938]", "(1902–1986)") and notes in brackets are not ownership dates.
  const plain = sentence.replace(/\[[^\]]*\]/g, " ").replace(/\(\s*(?:b\.|d\.)?\s*\d{4}\s*[–-]\s*\d{4}\s*\)/g, " ");
  const years = [...plain.matchAll(/\b(1[5-9]\d\d|20[0-2]\d)\b/g)].map((m) => Number(m[1]));
  if (years.length === 0) return Number.POSITIVE_INFINITY;
  return Math.min(...years.map((y) => Math.max(0, y - ERA_LAST, ERA_FIRST - y)));
}

export function clip(sentence: string, max = QUOTE_MAX): string {
  if (sentence.length <= max) return sentence;
  const cut = sentence.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:]+$/, "")}…`;
}

/** Words that end with a dot but do not end a sentence ("Mrs.", "St.", initials, months, "no."). */
const ABBREVIATION =
  /(?:^|[\s([.])(?:[A-Z]|Mr|Mrs|Ms|Mme|Mlle|Dr|St|Ste|Co|Inc|Ltd|Jr|Sr|Bros|Mt|Rev|Sir|Gen|Col|Capt|Prof|Hon|no|No|nos|p|pp|vol|ed|eds|cat|ca|c|fl|b|d|inv|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|Ave|Rd)\.$/;

/**
 * The museum's text cut into ownership lines: at line breaks, at semicolons (how most histories separate owners) and
 * at sentence ends, but not after an abbreviation. Each line is copied, never changed (only spaces are tidied).
 */
export function provenanceLines(text: string): string[] {
  const t = text.replace(/\r/g, "").replace(/[^\S\n]+/g, " ");
  const out: string[] = [];
  let start = 0;
  const push = (end: number): void => {
    const line = t.slice(start, end).replace(/^\s*\[\d+\]/, "").trim(); // drop a leading footnote mark
    if (line) out.push(line);
  };
  for (const m of t.matchAll(/\n+|;\s*|(?<=[.!?]["”’)]?(?:\[\d+\])?)\s+(?=[A-Z"“(])/g)) {
    const at = m.index;
    // A dot after "Mrs." or an initial is not the end of a line; keep going (semicolons and line breaks always cut).
    if (/^\s+$/.test(m[0]) && !m[0].includes("\n") && ABBREVIATION.test(t.slice(start, at))) continue;
    push(at);
    start = at + m[0].length;
  }
  push(t.length);
  return out;
}

/** The history without its footnotes: the notes ("\n[1] In the introduction…") are research, not the ownership line. */
export function ownershipPart(text: string): string {
  return text.split(/\n\s*\[1\]/)[0];
}

/**
 * The museum's own line closest to 1933–45. Pure code: it copies one line of the museum's text (cut to QUOTE_MAX),
 * never writes text. A text that names no year gives no line. The first line wins a tie.
 */
export function pickEraQuote(provenanceText: string): string | null {
  let best: string | null = null;
  let bestD = Number.POSITIVE_INFINITY;
  for (const s of provenanceLines(ownershipPart(provenanceText))) {
    const d = eraDistance(s);
    if (d < bestD && s.length >= 8) {
      best = s;
      bestD = d;
    }
  }
  return best ? clip(best) : null;
}

/** True when the quote (without a trailing "…") appears in the museum's text, spaces aside. */
export function isWordForWord(quote: string, provenanceText: string): boolean {
  const n = (s: string): string => s.replace(/\s+/g, " ").trim();
  return n(provenanceText).includes(n(quote.replace(/…$/, "")));
}
