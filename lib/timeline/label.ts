import {
  ERA_YEARS,
  UNCLEAR,
  type Artwork,
  type Label,
  type ProvEvent,
  type Timeline,
} from "@/lib/schema";
import { SEIZURE_WORDS, outsideBrackets } from "@/lib/live/seizure";
import { buildYears } from "./build";

const SEIZURE_METHODS = new Set(["seizure", "forced_sale"]);
/** The AI's "seizure"/"forced_sale" only counts if the quoted sentence itself says so (rule 4). */
export const MIN_QUOTE_LENGTH = 8;

export function isSeizureEvent(ev: ProvEvent): boolean {
  return SEIZURE_METHODS.has(ev.method) && SEIZURE_WORDS.test(outsideBrackets(ev.source_sentence));
}

function firstYear(ev: ProvEvent): number | null {
  return ev.from.year ?? ev.to.year;
}

/** Events must be oldest first; if the dated ones go backwards, the order can't be trusted. */
function outOfOrder(events: readonly ProvEvent[]): boolean {
  const years = events.map(firstYear).filter((y): y is number => y !== null);
  return years.some((y, i) => i > 0 && y < years[i - 1]);
}

function normalize(text: string): string {
  return text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\s+/g, " ").trim();
}

/** Keep only events whose quoted sentence really appears in the museum's text (rule 3). */
export function keepVerifiedEvents(artwork: Artwork, events: readonly ProvEvent[]): ProvEvent[] {
  const text = normalize(artwork.provenance_text);
  return events.filter((ev) => {
    const quote = normalize(ev.source_sentence);
    return quote.length >= MIN_QUOTE_LENGTH && text.includes(quote);
  });
}

export function buildTimeline(objectId: string, events: readonly ProvEvent[]): Timeline {
  return { object_id: objectId, years: buildYears(events) };
}

function yearRanges(years: readonly number[]): string {
  const parts: string[] = [];
  let i = 0;
  while (i < years.length) {
    let j = i;
    while (j + 1 < years.length && years[j + 1] === years[j] + 1) j++;
    parts.push(i === j ? String(years[i]) : `${years[i]}–${years[j]}`);
    i = j + 1;
  }
  return parts.join(", ");
}

function datedCount(events: readonly ProvEvent[]): number {
  return events.filter((e) => e.from.year !== null || e.to.year !== null).length;
}

export function labelWork(objectId: string, events: readonly ProvEvent[], timeline: Timeline): Label {
  const base = { object_id: objectId };
  if (events.length === 0) {
    return { ...base, result: "Can't tell", gap_years: [], reason: "There is no ownership history to read." };
  }
  const gapYears = ERA_YEARS.filter((y) => timeline.years[String(y)] === null);
  const unclearYears = ERA_YEARS.filter((y) => timeline.years[String(y)] === UNCLEAR);
  const named = ERA_YEARS.length - gapYears.length - unclearYears.length;

  const seized = events.find(isSeizureEvent);
  if (seized) {
    const word = seized.method === "seizure" ? "a seizure" : "a forced sale";
    return {
      ...base,
      result: "Mentions seizure or forced sale",
      gap_years: gapYears,
      reason: `The museum's own text mentions ${word}: "${seized.source_sentence}"`,
    };
  }
  const dated = datedCount(events);
  if (dated === 0) {
    return { ...base, result: "Can't tell", gap_years: [], reason: "The ownership history gives no dates." };
  }
  if (dated === 1) {
    return { ...base, result: "Can't tell", gap_years: [], reason: "The ownership history gives only one date." };
  }
  if (outOfOrder(events)) {
    return { ...base, result: "Can't tell", gap_years: [], reason: "The dates in the ownership history are not in order." };
  }
  if (named === 0 && unclearYears.length > 0) {
    return { ...base, result: "Can't tell", gap_years: [], reason: "The dates are too vague to place an owner in any year from 1933 to 1945." };
  }
  if (gapYears.length > 0) {
    return {
      ...base,
      result: "Has a gap",
      gap_years: gapYears,
      reason: `No record of who owned it in ${yearRanges(gapYears)}.`,
    };
  }
  if (unclearYears.length > 0) {
    return {
      ...base,
      result: "Can't tell",
      gap_years: [],
      reason: `The dates are vague around ${yearRanges(unclearYears)}.`,
    };
  }
  return { ...base, result: "Fully documented", gap_years: [], reason: "An owner is named for every year from 1933 to 1945." };
}

export { yearRanges };
