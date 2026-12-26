/**
 * The "rule reader": plain code (no AI, no network) that turns a museum's provenance text into ownership events.
 * It is deliberately cautious: a sentence it cannot place becomes "skipped", never a guess.
 * Every event quotes the exact slice of the pasted text it came from (rule 3).
 */
import type { DateQualifier, EventDate, Method, ProvEvent } from "@/lib/schema";
import { SEIZURE_WORDS, outsideBrackets } from "@/lib/live/seizure";

export const MAX_CHARS = 5000;

const ABBREVIATIONS = /(?:\b[A-Z]|\b(?:Mr|Mrs|Ms|Dr|St|Co|Ltd|Inc|Jr|Sr|Mme|Mlle|Prof|Gen|Col|Capt|Sir|Bros|ca|c|no|nos|ed|eds|vol|fig|cat|pl|p|pp))\.$/;
const YEAR = /\b(1[4-9]\d{2}|20[0-2]\d)\b/g;
const FOOTNOTE = /\[\s*\d+(?:\s*[,–-]\s*\d+)*\s*\]/g;
const LIFE_DATES = /\((?:born |b\. |d\. |died |active |c\. |ca\. )?[\d\s.–—/?-]+\)/g;
const NO_OWNER = /^(?:unknown|unidentified|not documented|no (?:known )?provenance|location unknown|unrecorded|\?)/i;
const NOT_AN_OWNER = /^(?:by|until|till|through|from|after|before|since|to|c|ca|circa|about|around|then|later|his|her|their|its|he|she|they|unknown|anonymous gift|in possession of)\b|^(?:the nazis?|nazis?|gestapo|german authorities)$/i;
const PRONOUN_OWNER = /^(?:his|her|their|its)\s/i;

export interface Segment {
  text: string;
}

/** Cuts the text at line breaks, semicolons and sentence ends, keeping each piece as an exact slice of the input. */
export function splitSegments(input: string): string[] {
  const cuts: number[] = [];
  const re = /\n+|;\s*|(?<=[.!?])\s+(?=[A-Z"“(\[])/g;
  for (const m of input.matchAll(re)) {
    const before = input.slice(0, m.index);
    if (m[0].trim() === "" && !m[0].includes("\n") && ABBREVIATIONS.test(before)) continue;
    cuts.push(m.index, m.index + m[0].length);
  }
  const pieces: string[] = [];
  let start = 0;
  for (let i = 0; i < cuts.length; i += 2) {
    pieces.push(input.slice(start, cuts[i]));
    start = cuts[i + 1];
  }
  pieces.push(input.slice(start));
  return pieces.map((p) => p.trim()).filter((p) => p.length > 0);
}

function qualifierBefore(context: string): DateQualifier {
  const c = context.toLowerCase();
  if (/(?:\bc\.|\bca\.?|\bcirca|\babout|\baround|\bapprox\w*|\bprobably|\bpossibly|\bperhaps)\s*(?:in\s+|the\s+|\w+\s+)?$/.test(c)) return "circa";
  if (/\b(?:before|prior to)\s+(?:\w+\s+)?$/.test(c)) return "before";
  if (/\bby\s+(?:\w+\s+)?$/.test(c)) return "by";
  if (/\b(?:after|since)\s+(?:\w+\s+)?$/.test(c)) return "after";
  return "exact";
}

const UNKNOWN_DATE: EventDate = { year: null, qualifier: "unknown" };

interface Dates {
  from: EventDate;
  to: EventDate;
}

/** Reads the first date group of a segment: "1930", "by 1930", "c. 1930", "1930–38", "until 1938". */
function readDates(seg: string, endOnly: boolean): Dates {
  const clean = seg.replace(FOOTNOTE, " ").replace(LIFE_DATES, " ");
  const range = clean.match(/\b(1[4-9]\d{2})\s*(?:–|—|-|to|until|through)\s*(\d{4}|\d{2})\b/);
  if (range) {
    const y1 = Number(range[1]);
    const raw = range[2];
    const y2 = raw.length === 2 ? Math.floor(y1 / 100) * 100 + Number(raw) : Number(raw);
    if (y2 >= y1 && y2 <= 2030) {
      const before = clean.slice(0, range.index);
      return { from: { year: y1, qualifier: qualifierBefore(before) }, to: { year: y2, qualifier: "exact" } };
    }
  }
  YEAR.lastIndex = 0;
  const m = YEAR.exec(clean);
  if (!m) return { from: UNKNOWN_DATE, to: UNKNOWN_DATE };
  const before = clean.slice(Math.max(0, m.index - 24), m.index);
  const year = Number(m[1]);
  if (endOnly || /\b(?:until|through|till)\s+(?:\w+\s+)?$/i.test(before)) {
    return { from: UNKNOWN_DATE, to: { year, qualifier: endOnly ? "exact" : "exact" } };
  }
  return { from: { year, qualifier: qualifierBefore(before) }, to: UNKNOWN_DATE };
}

function methodOf(seg: string): Method {
  const outside = outsideBrackets(seg);
  if (SEIZURE_WORDS.test(outside)) return /forced|duress/i.test(outside) ? "forced_sale" : "seizure";
  if (/\brestitut|\breturned to|\brestored to/i.test(seg)) return "restitution";
  if (/\bbequea|\bbequest/i.test(seg)) return "bequest";
  if (/\bgift\b|\bgiven\b|\bdonat|\bpresented/i.test(seg)) return "gift";
  if (/by descent|inherit|\bheir|\bwidow\b|\bhis (?:son|daughter|wife|brother)|\bher (?:son|daughter|husband)/i.test(seg)) return "inheritance";
  if (/\bsold\b|\bsale\b|\bpurchas|\bbought|\bacquired|\bdealer|\bexchanged|\btraded/i.test(seg)) return "sale";
  if (/\bloan|\blent\b|\bon deposit/i.test(seg)) return "loan";
  return "unknown";
}

function tidyOwner(raw: string): string {
  return raw
    .replace(FOOTNOTE, " ")
    .replace(LIFE_DATES, " ")
    .replace(/[\[\]]/g, "")
    .replace(/\)(?![^(]*\()/g, "")
    .replace(/\((?![^)]*\))/g, "")
    .replace(/\s+/g, " ")
    .replace(/^(?:the\s+)?(?=the artist)/i, "")
    .replace(/[\s,.;:?]+$/, "")
    .trim();
}

function ownerUpToStop(rest: string): string {
  const stop = rest.search(/,|\(|\b(?:until|from|by|after|before)\b\s|\d{4}|\bin\b\s+\d|\band\b\s+(?:sold|then|later)|\bthen\b/);
  return tidyOwner(stop >= 0 ? rest.slice(0, stop) : rest);
}

/** Who is named in this segment, and whether the date is when they got it or when they gave it up. */
function readOwner(seg: string): { owner: string; endOnly: boolean } | null {
  const text = seg.replace(FOOTNOTE, " ").replace(/^\s*(?:until|from|c\.|ca\.?|about|around|by|before|after)?\s*\d{4}(?:\s*[–—-]\s*(?:\d{2,4})?)?(?:\s*[:.,]|\s)\s*/i, "");
  const donor = text.match(/\b(?:gift of|given by|donated by|presented by|bequest of|bequeathed by|gift from|donated to the [^,]+ by)\s+(.+)$/i);
  if (donor) {
    const owner = ownerUpToStop(donor[1]);
    return owner ? { owner, endOnly: true } : null;
  }
  const verb = text.match(/\b(?:sold|sale|purchased|bought|acquired|transferred|passed|by descent|by inheritance|inherited|bequeathed|confiscated|seized|restituted|returned|consigned|exchanged|traded|loaned|lent)\b/i);
  if (verb) {
    const after = text.slice(verb.index! + verb[0].length);
    const to = after.match(/\b(?:to|by)\s+(?:the\s+)?(.+)$/i);
    if (to && !/^(?:descent|inheritance)\b/i.test(to[1])) {
      const owner = ownerUpToStop(to[1]);
      if (owner) return { owner, endOnly: false };
    }
    if (verb.index! > 0 && !/^\(/.test(text)) {
      // "Name, place, sold 1938" style: the named person is the one who held it.
      const owner = ownerUpToStop(text.slice(0, verb.index!));
      if (owner) return { owner, endOnly: false };
    }
    return null;
  }
  if (/^\(/.test(text.trim())) return null;
  const lead = ownerUpToStop(text);
  return lead ? { owner: lead, endOnly: false } : null;
}

export interface ReadResult {
  events: ProvEvent[];
  used: string[];
  skipped: string[];
}

/** One sentence in, one event out (or null when the sentence names nobody or is too unclear to place). */
export function readSegment(seg: string): ProvEvent | null {
  let found = readOwner(seg);
  if (found && (NOT_AN_OWNER.test(found.owner) || PRONOUN_OWNER.test(found.owner)) && SEIZURE_WORDS.test(outsideBrackets(seg))) found = null;
  if (!found) {
    // A seizure sentence that names nobody still counts, so it is never silently dropped.
    if (!SEIZURE_WORDS.test(outsideBrackets(seg))) return null;
    const d = readDates(seg, false);
    return { owner: "party not named in the sentence", place: null, from: d.from, to: d.to, method: methodOf(seg), source_sentence: seg };
  }
  const owner = found.owner;
  if (owner.length < 2 || owner.length > 120 || NO_OWNER.test(owner) || /^\d/.test(owner)) return null;
  const method = methodOf(seg);
  const dates = readDates(seg, found.endOnly);
  if (NOT_AN_OWNER.test(owner) || PRONOUN_OWNER.test(owner)) return null;
  const letters = (owner.match(/\p{L}/gu) ?? []).length;
  if (letters < 2 || letters < owner.length / 2) return null;
  return { owner, place: null, from: dates.from, to: dates.to, method, source_sentence: seg };
}

export function readProvenance(input: string): ReadResult {
  const text = input.slice(0, MAX_CHARS);
  const events: ProvEvent[] = [];
  const used: string[] = [];
  const skipped: string[] = [];
  for (const seg of splitSegments(text)) {
    const ev = readSegment(seg);
    if (ev) {
      events.push(ev);
      used.push(seg);
    } else skipped.push(seg);
  }
  return { events, used, skipped };
}
