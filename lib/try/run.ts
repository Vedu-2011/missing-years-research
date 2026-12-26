import { buildTimeline, keepVerifiedEvents, labelWork } from "@/lib/timeline/label";
import type { Label, ProvEvent, Timeline } from "@/lib/schema";
import { MAX_CHARS, readProvenance } from "./parse";

export interface TryOutcome {
  events: ProvEvent[];
  used: string[];
  skipped: string[];
  timeline: Timeline;
  label: Label;
  truncated: boolean;
  normalized: boolean;
}

/** Text in, label out. Pure and offline: the pasted text is never sent anywhere. */
const ARABIC_INDIC = /[\u0660-\u0669\u06F0-\u06F9]/g;

/** Fancy and non-Latin digits become plain digits (and full-width / bold forms are flattened) so years can be found. */
function plainDigits(input: string): string {
  return input.normalize("NFKC").replace(ARABIC_INDIC, (d) => String(d.charCodeAt(0) & 0xf));
}

export function runRuleReader(rawInput: string): TryOutcome {
  const input = plainDigits(rawInput);
  const normalized = input !== rawInput;
  const truncated = input.length > MAX_CHARS;
  const text = input.slice(0, MAX_CHARS);
  const read = readProvenance(text);
  // Same rule-3 check the AI path goes through: each quote must be found word for word in the text.
  const events = keepVerifiedEvents({ provenance_text: text } as never, read.events);
  const timeline = buildTimeline("try", events);
  const label = labelWork("try", events, timeline);
  return { events, used: read.used, skipped: read.skipped, timeline, label, truncated, normalized };
}
