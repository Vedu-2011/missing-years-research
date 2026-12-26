/**
 * Code (not AI) turns ownership events into a year-by-year owner map for 1933–1945.
 *
 * Rules, in plain words:
 * - "exact 1920" start  -> owned from 1920.        "by 1920" -> owned in 1920 (earlier years unknown).
 * - "before 1920" start -> owned in 1919.          "after 1920" -> start unknown (only "unclear" from 1921).
 * - "circa 1920" start  -> sure from 1921; 1919–1920 are "unclear".
 * - end "exact"/"after" 1940 -> owned through 1940. end "circa 1940" -> sure through 1939; 1940–1941 "unclear".
 * - end "by"/"before" -> end unknown (no guess).
 * - No end given: the last owner still has it; an earlier owner keeps it until the next owner's EXACT start
 *   (a direct hand-over). If the next start is vague ("by", "circa", ...), the years between are a gap.
 * - A hand-over year (one owner ends the year the next begins) goes to the new owner.
 * - Two owners who both certainly hold it in the same year (not a hand-over) -> "unclear".
 * - Loans are skipped: the lender still owns the work.
 */
import { ERA_YEARS, UNCLEAR, type EventDate, type ProvEvent, type YearOwner } from "@/lib/schema";

export const CIRCA_SLACK = 1;
const FOREVER = 9999;

interface Span {
  owner: string;
  start: number | null; // first certain year
  end: number | null; // last certain year
  fuzzy: Array<[number, number]>; // year ranges where this owner might hold it
}

function certainStart(from: EventDate): number | null {
  if (from.year === null) return null;
  switch (from.qualifier) {
    case "exact":
    case "by":
      return from.year;
    case "before":
      return from.year - 1;
    case "circa":
      return from.year + CIRCA_SLACK;
    default:
      return null; // "after", "unknown"
  }
}

function certainEnd(ev: ProvEvent, next: ProvEvent | undefined): number | null {
  const { to } = ev;
  if (to.year !== null) {
    switch (to.qualifier) {
      case "exact":
      case "after":
        return to.year;
      case "circa":
        return to.year - CIRCA_SLACK;
      case "by":
      case "before":
        return null;
      default:
        return to.year; // a year is given but not how sure: use it as the end, never run past it
    }
  } else if (to.qualifier !== "unknown" && to.qualifier !== "exact") {
    return null; // e.g. qualifier "by" with no year: vague
  }
  if (!next) return FOREVER;
  if (next.from.qualifier === "exact" && next.from.year !== null) return next.from.year;
  return null;
}

function fuzzyRanges(ev: ProvEvent, start: number | null, end: number | null): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  const { from, to } = ev;
  if (from.year !== null && from.qualifier === "circa") ranges.push([from.year - CIRCA_SLACK, from.year]);
  if (from.year !== null && from.qualifier === "after") {
    const until = end ?? to.year ?? from.year + 1;
    ranges.push([from.year + 1, Math.max(from.year + 1, until)]);
  }
  if (to.year !== null && to.qualifier === "circa") ranges.push([to.year, to.year + CIRCA_SLACK]);
  if (start !== null && end !== null && start > end) ranges.push([end, start]); // contradictory dates
  return ranges;
}

/** Loans don't change who owns a work, so they are left out of the owner years. */
export function toSpans(allEvents: readonly ProvEvent[]): Span[] {
  const events = allEvents.filter((e) => e.method !== "loan");
  return events.map((ev, i) => {
    let start = certainStart(ev.from);
    let end = certainEnd(ev, events[i + 1]);
    const fuzzy = fuzzyRanges(ev, start, end);
    if (start === null && end !== null && end !== FOREVER) start = end; // only the end year is known
    if (end === null && start !== null) end = start; // only the start year is known
    if (start !== null && end !== null && start > end) {
      start = null;
      end = null;
    }
    return { owner: ev.owner, start, end, fuzzy };
  });
}

function ownerForYear(spans: readonly Span[], year: number): YearOwner {
  const holders = spans
    .map((s, idx) => ({ s, idx }))
    .filter(({ s }) => s.start !== null && s.end !== null && s.start <= year && year <= s.end);

  if (holders.length === 1) return holders[0].s.owner;
  if (holders.length === 2) {
    const [a, b] = holders;
    const handOver = b.idx === a.idx + 1 && a.s.end === year && b.s.start === year;
    if (handOver) return b.s.owner;
    if (a.s.owner === b.s.owner) return a.s.owner;
  }
  if (holders.length > 1) return UNCLEAR;
  const maybe = spans.some((s) => s.fuzzy.some(([lo, hi]) => lo <= year && year <= hi));
  return maybe ? UNCLEAR : null;
}

/** Year → owner name | null (no record) | "unclear", for every year 1933–1945. */
export function buildYears(events: readonly ProvEvent[]): Record<string, YearOwner> {
  const spans = toSpans(events);
  return Object.fromEntries(ERA_YEARS.map((y) => [String(y), ownerForYear(spans, y)]));
}
