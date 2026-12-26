/**
 * What goes in a research packet. Pure functions: data in, blocks out. Every number comes from the data passed in.
 * Rule 4: "seizure" only appears when the museum's own sentence says so, and every packet says a gap is not proof.
 */
import { buildInquiry } from "../ask/draft.ts";
import type { Museum } from "../museums.ts";
import { ERA_YEARS, UNCLEAR, type Artwork, type EventDate, type LabelResult, type Method, type ProvEvent, type Timeline } from "../schema/index.ts";
import { yearRanges } from "../timeline/label.ts";
import type { Interval, NameCheck } from "../live/types.ts";
import { FOOTER_NOTE, type Block, type Packet, type StripCell } from "./render.ts";

export const GAP_NOTE = `${FOOTER_NOTE} Many gaps are just lost paperwork.`;

export interface PacketLabel {
  result: LabelResult;
  gap_years: readonly number[];
  why: string; // plain sentence: why this label
  quote: string | null; // the museum's sentence behind the label, word for word
  how: string | null; // how the label was checked
}

export interface HandCheck {
  what: string;
  n: number;
  right: number;
}

export interface WorkPacketInput {
  museum: Museum;
  artwork: Artwork;
  /** null: AI has not read this work yet. */
  label: PacketLabel | null;
  /** Shown only when label is null, marked unverified. */
  unverifiedGuess: string | null;
  /** null: no year strip (label not checked, or too vague). */
  strip: StripCell[] | null;
  /** Events the reader pulled out, each with its sentence. null when this data does not keep them. */
  events: ProvEvent[] | null;
  droppedEvents: number;
  nameChecks: readonly NameCheck[];
  handCheck: readonly HandCheck[];
  showWorkLink: boolean; // false when the museum's per-work web address could not be checked
  source: string; // "<museum> open data, pulled <date>"
  dataDate: string; // the date the packet's numbers come from
  pageUrl: string; // this work's page on Missing Years
  sample: boolean;
}

const ERA_YEAR = /\b19(3[3-9]|4[0-5])\b/;

/** Sentences of the museum's text that name a year from 1933 to 1945, word for word. */
export function eraSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.;!?])\s+(?=[A-Z"\u201c(])/) // a new sentence starts with a capital, so "Sept. 5, 1941" stays whole
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && ERA_YEAR.test(s));
}

const METHOD_WORDS: Record<Method, string> = {
  sale: "Sale",
  gift: "Gift",
  bequest: "Left in a will",
  inheritance: "Inherited",
  seizure: "Seizure, in the museum's own words",
  forced_sale: "Forced sale, in the museum's own words",
  restitution: "Returned to the owner's family",
  loan: "Loan",
  unknown: "How it changed hands is not stated",
};

function dateWords(d: EventDate): string {
  if (d.year === null) return "date not given";
  const prefix = { exact: "", by: "by ", circa: "around ", before: "before ", after: "after ", unknown: "" }[d.qualifier];
  return `${prefix}${d.year}`;
}

/** "Owner (place), 1920 to 1938. Sale." The method is only called a seizure when isSeizure says the sentence says so. */
export function eventLine(ev: ProvEvent, isSeizure: (ev: ProvEvent) => boolean): string {
  const to = ev.to.year === null ? "" : ` to ${dateWords(ev.to)}`;
  const method = (ev.method === "seizure" || ev.method === "forced_sale") && !isSeizure(ev) ? METHOD_WORDS.unknown : METHOD_WORDS[ev.method];
  return `${ev.owner}${ev.place ? ` (${ev.place})` : ""}, ${dateWords(ev.from)}${to}. ${method}.`;
}

/** Year strip cells from a full timeline (sample data: owner, no record, or too vague). */
export function stripFromTimeline(t: Timeline): StripCell[] {
  return ERA_YEARS.map((year) => {
    const v = t.years[String(year)];
    return { year, state: v === null ? "gap" : v === UNCLEAR ? "unclear" : "named" };
  });
}

/** Year strip cells when only the gap years are known (live data: every other year has a named owner). */
export function stripFromGapYears(gapYears: readonly number[]): StripCell[] {
  const gaps = new Set(gapYears);
  return ERA_YEARS.map((year) => ({ year, state: gaps.has(year) ? "gap" : "named" }));
}

function contactBlocks(museum: Museum): Block[] {
  return museum.contactEmail
    ? [{ kind: "p", text: `${museum.name} publishes this address for questions: ${museum.contactEmail} (printed at ${museum.contactSource}).` }]
    : [{ kind: "p", text: `I have not found an address that ${museum.name} publishes for provenance questions, so I offer no email. The museum's site: ${museum.contactSource}.` }];
}

function citeBlocks(i: WorkPacketInput): Block[] {
  const a = i.artwork;
  const where = i.showWorkLink ? ` ${a.url}` : ` Object number ${a.object_id}.`;
  return [
    { kind: "h", text: "How to cite" },
    { kind: "p", text: "The museum's record:", bold: true },
    { kind: "p", text: `${i.museum.name}. "${a.title}," ${a.artist}, ${a.date_made}. Object ${a.object_id}. Provenance text from the museum's open data (${i.museum.dataSource}), license ${a.license}. ${i.source}.${where}` },
    { kind: "p", text: "This packet:", bold: true },
    { kind: "p", text: `Missing Years. Research packet for "${a.title}" (${i.museum.shortName}, object ${a.object_id}). Made from data dated ${i.dataDate}. ${i.pageUrl}` },
  ];
}

function labelBlocks(i: WorkPacketInput): Block[] {
  if (!i.label) {
    return [
      { kind: "h", text: "Label: not checked by AI yet" },
      { kind: "p", text: "AI has not read this work's text yet. The only label I have is a free rule-based guess, and that guess is often wrong, so it is not a result." },
      ...(i.unverifiedGuess ? [{ kind: "p", text: `Unverified: ${i.unverifiedGuess}`, small: true } as Block] : []),
    ];
  }
  const l = i.label;
  return [
    { kind: "h", text: `Label: ${l.result}` },
    { kind: "p", text: `Why: ${l.why}` },
    ...(l.quote ? [{ kind: "quote", text: l.quote } as Block, { kind: "p", text: "Copied word for word from the museum's text.", small: true } as Block] : []),
    ...(l.how ? [{ kind: "p", text: `How it was checked: ${l.how}`, small: true } as Block] : []),
  ];
}

function eventBlocks(i: WorkPacketInput, isSeizure: (ev: ProvEvent) => boolean): Block[] {
  const head: Block = { kind: "h", text: "Owners the reader found, with the museum's sentences" };
  if (i.events === null) {
    const lines = eraSentences(i.artwork.provenance_text);
    return [
      { kind: "h", text: "The museum's sentences about 1933 to 1945" },
      { kind: "p", text: "This site keeps each work's checked label, not every owner the reader pulled out. Here are the sentences of the museum's text that name a year from 1933 to 1945, word for word." },
      ...(lines.length === 0 ? [{ kind: "p", text: "No sentence of the text names a year from 1933 to 1945." } as Block] : lines.map((t): Block => ({ kind: "quote", text: t }))),
    ];
  }
  if (i.events.length === 0) return [head, { kind: "p", text: "The museum has not published an ownership history the reader could use for this work." }];
  const out: Block[] = [head];
  i.events.forEach((ev, n) => {
    out.push({ kind: "p", text: `${n + 1}. ${eventLine(ev, isSeizure)}`, bold: true }, { kind: "quote", text: ev.source_sentence });
  });
  if (i.droppedEvents > 0) {
    out.push({ kind: "p", small: true, text: `${i.droppedEvents} more ${i.droppedEvents === 1 ? "line was" : "lines were"} left out because the quote could not be found word for word in the museum's text.` });
  }
  return out;
}

function nameBlocks(i: WorkPacketInput): Block[] {
  if (i.nameChecks.length === 0) return [];
  const out: Block[] = [
    { kind: "h", text: "A person should check this" },
    { kind: "p", text: "A name in this work's history also appears on a public list. A computer matched the spelling, and it can match the wrong person. This is not a finding about the work." },
  ];
  for (const c of i.nameChecks) {
    out.push(
      { kind: "p", bold: true, text: `${c.name} is on the list ${c.list} (${c.type} match).` },
      { kind: "quote", text: c.sentence },
      { kind: "p", small: true, text: `The list's entry: ${c.url}` },
    );
  }
  if (i.handCheck.length > 0) {
    out.push({ kind: "p", small: true, text: `How often these matches are right: a second check (a careful AI review, not a person) went through random matches. ${i.handCheck.map((h) => `${h.right} of ${h.n} were right (${h.what})`).join("; ")}.` });
  }
  return out;
}

function askBlocks(i: WorkPacketInput): Block[] {
  const result = i.label?.result;
  if (result !== "Has a gap" && result !== "Can't tell") return [];
  const q = buildInquiry({
    museumName: i.museum.name,
    contactEmail: i.museum.contactEmail,
    title: i.artwork.title,
    artist: i.artwork.artist,
    objectId: i.artwork.object_id,
    url: i.showWorkLink ? i.artwork.url : `${i.museum.shortName} object ${i.artwork.object_id}`,
    provenanceText: i.artwork.provenance_text,
    result,
    gapYears: result === "Has a gap" ? i.label?.gap_years ?? [] : [],
    quote: i.label?.quote ?? null,
  });
  return [
    { kind: "p", text: "A letter you can send (edit it first):", bold: true },
    { kind: "p", small: true, text: `Subject: ${q.subject}` },
    ...q.body.split("\n").filter((l) => l.trim() !== "").map((l): Block => ({ kind: "p", text: l.trim() })),
  ];
}

export function workPacket(i: WorkPacketInput, isSeizure: (ev: ProvEvent) => boolean): Packet {
  const a = i.artwork;
  const blocks: Block[] = [
    { kind: "title", text: a.title },
    { kind: "subtitle", text: `${a.artist} · ${a.date_made}${a.place_made ? ` · ${a.place_made}` : ""} · ${i.museum.name}, object ${a.object_id}` },
    ...(i.sample ? [{ kind: "note", text: "SAMPLE: this work is made up to test the site. It is not a real museum record." } as Block] : []),
    { kind: "p", small: true, text: `Source: ${i.source}. Packet made from data dated ${i.dataDate}.` },
    ...labelBlocks(i),
    ...(i.strip ? [{ kind: "h", text: "1933 to 1945, year by year" } as Block, { kind: "strip", cells: i.strip } as Block] : []),
    { kind: "note", text: GAP_NOTE },
    ...eventBlocks(i, isSeizure),
    ...nameBlocks(i),
    { kind: "h", text: "The museum's full text" },
    { kind: "p", text: a.provenance_text.trim() || "None published." },
    { kind: "p", small: true, text: i.showWorkLink ? `The museum's page for this work: ${a.url}` : `${i.museum.shortName} object number ${a.object_id}. I could not check this museum's web address for the work, so there is no link.` },
    { kind: "h", text: "Ask the museum" },
    ...contactBlocks(i.museum),
    ...askBlocks(i),
    ...citeBlocks(i),
  ];
  return { title: `${a.title} (${i.museum.shortName} ${a.object_id})`, blocks };
}

/* ---------- museum packet ---------- */

export interface GapWork {
  object_id: string;
  title: string;
  artist: string;
  date_made: string;
  gap_years: readonly number[];
  gap_kind: "whole" | "between" | null;
}

export interface SampleRows {
  n: number;
  rows: Array<[string, Interval]>;
  decidable: Interval;
  population: string; // one sentence: what the sample was drawn from
}

export interface QuotedSeizure {
  object_id: string;
  title: string;
  artist: string;
  date_made: string;
  quote: string;
}

export interface MuseumPacketInput {
  museum: Museum;
  intro: string; // one computed sentence about how many works there are
  sample: SampleRows | null; // null: no random sample for this museum
  counts: Array<[LabelResult, number]> | null; // checked-work counts (not a rate)
  countsNote: string;
  ownList: string | null;
  seizures: readonly QuotedSeizure[];
  gapWorks: readonly GapWork[];
  source: string;
  dataDate: string;
  pageUrl: string;
  workUrl: (objectId: string) => string;
  sample_mode: boolean;
}

function gapWords(g: GapWork): string {
  if (g.gap_kind === "whole") return "No owner recorded for all of 1933–45";
  return `No record in ${yearRanges([...g.gap_years])}`;
}

export function museumPacket(i: MuseumPacketInput): Packet {
  const m = i.museum;
  const blocks: Block[] = [
    { kind: "title", text: m.name },
    { kind: "subtitle", text: `${m.city} · research packet` },
    ...(i.sample_mode ? [{ kind: "note", text: "SAMPLE: these works are made up to test the site. They are not real museum records." } as Block] : []),
    { kind: "p", text: i.intro },
    { kind: "p", small: true, text: `Source: ${i.source} Packet made from data dated ${i.dataDate}.` },
  ];
  if (i.sample) {
    blocks.push(
      { kind: "h", text: "What a random sample shows" },
      { kind: "p", text: i.sample.population },
      {
        kind: "table",
        head: ["What the museum's text lets me say", "Works", "Share (likely range)"],
        rows: [...i.sample.rows.map(([label, iv]) => [label, String(iv.k), `${iv.pct}% (${iv.lo}–${iv.hi}%)`]), ["All works in the sample", String(i.sample.n), "100%"]],
        widths: [6, 1.2, 2.4],
      },
      { kind: "p", text: `Among the ${i.sample.decidable.n} works whose text lets me decide (everything except "too vague to tell"), ${i.sample.decidable.k} have a gap in 1933–45: ${i.sample.decidable.pct}% (likely range ${i.sample.decidable.lo}–${i.sample.decidable.hi}%). The sample is small, so the ranges are wide. Museums differ a lot in how many texts are too vague, so this rate is not a fair way to rank them.` },
    );
  }
  if (i.counts) {
    blocks.push(
      { kind: "h", text: "Works AI has checked" },
      { kind: "p", text: i.countsNote },
      { kind: "table", head: ["Label", "Works"], rows: i.counts.map(([r, c]) => [r, c.toLocaleString("en-US")]), widths: [6, 1.5] },
    );
  }
  if (i.ownList) blocks.push({ kind: "h", text: "Compared with the museum's own list" }, { kind: "p", text: i.ownList });
  blocks.push({ kind: "note", text: GAP_NOTE });

  blocks.push({ kind: "h", text: "Where the museum's own text mentions a seizure or forced sale" });
  if (i.seizures.length === 0) {
    blocks.push({ kind: "p", text: "None of the works I checked from this museum have a sentence like that. That covers only the works the AI read." });
  } else {
    for (const s of i.seizures) {
      blocks.push({ kind: "p", bold: true, text: `${s.title} · ${s.artist}, ${s.date_made} · object ${s.object_id}` }, { kind: "quote", text: s.quote });
    }
  }

  blocks.push({ kind: "h", text: `Works with a gap (${i.gapWorks.length.toLocaleString("en-US")})` });
  if (i.gapWorks.length === 0) {
    blocks.push({ kind: "p", text: "No checked work from this museum has a gap." });
  } else {
    blocks.push(
      { kind: "p", text: "Every checked work labelled \"Has a gap\". Each has its own packet at the address in the last column." },
      {
        kind: "table",
        head: ["Work", "Missing years", "Packet"],
        rows: i.gapWorks.map((g) => [`${g.title} · ${g.artist}, ${g.date_made} (object ${g.object_id})`, gapWords(g), i.workUrl(g.object_id)]),
        widths: [4.5, 2.2, 3.3],
      },
    );
  }
  blocks.push({ kind: "h", text: "Ask the museum" }, ...contactBlocks(m), { kind: "p", small: true, text: `Data comes from its open data: ${m.dataSource}` });
  blocks.push(
    { kind: "h", text: "How to cite" },
    { kind: "p", text: `Missing Years. Research packet for ${m.name}. Made from data dated ${i.dataDate}. ${i.pageUrl}` },
  );
  return { title: m.name, blocks };
}
