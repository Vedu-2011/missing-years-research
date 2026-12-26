/** Builds packet inputs from the site's data (sample or live). Same words as the work and museum pages. */
import { dataMode, findWork, loadDataset, worksFor } from "../data/load.ts";
import { liveStats, nameChecksFor, findLiveWork, verifiedWorks } from "../live/read.ts";
import { ownListText } from "../live/text.ts";
import type { VerifiedLabel } from "../live/types.ts";
import { UNVERIFIED_WORK_URLS, getMuseum, type Museum } from "../museums.ts";
import { LABEL_RESULTS, type LabelResult } from "../schema/index.ts";
import { siteUrl } from "../site.ts";
import { isSeizureEvent, yearRanges } from "../timeline/label.ts";
import { museumPacket, stripFromGapYears, stripFromTimeline, workPacket, type GapWork, type PacketLabel } from "./content.ts";
import type { Packet } from "./render.ts";

const num = (x: number): string => x.toLocaleString("en-US");

export const workPageUrl = (museum: string, id: string): string => `${siteUrl()}/work/${museum}/${encodeURIComponent(id)}`;
export const workPacketUrl = (museum: string, id: string): string => `${siteUrl()}/packet/work/${museum}/${encodeURIComponent(id)}`;

const HOW_PLAIN: Record<string, string> = {
  "rule and AI agree": "two readers, an AI and a rule-based one, that agreed",
  "third pass agrees with AI path": "an AI and a rule-based reader that disagreed, then a third pass that sided with the AI",
  "third pass agrees with rule path": "an AI and a rule-based reader that disagreed, then a third pass that sided with the rule-based one",
  "paths disagree and third pass agrees with neither": "an AI, a rule-based reader and a third pass that did not agree, so treat this label as shaky",
};

/** The same sentence the live work page shows under the label. */
export function liveWhy(v: VerifiedLabel): string {
  if (v.gap_kind === "whole") return "The museum names no owner for any year from 1933 to 1945. Its record for this work picks up after 1945.";
  if (v.gap_kind === "between") return `The museum names owners for some of these years but has no record of who owned it in ${yearRanges(v.gap_years)}.`;
  if (v.result === "Has a gap") return `No record of who owned it in ${yearRanges(v.gap_years)}.`;
  if (v.result === "Fully documented") return "The museum's text names an owner for every year from 1933 to 1945.";
  if (v.result === "Can't tell") return "The museum's text is too vague about dates to say who owned it in each year.";
  return v.seizure_check === "quoted"
    ? "The museum's own text mentions a seizure or forced sale. Its sentence is quoted below."
    : "The AI marked this one for a seizure or forced sale, but no sentence of the museum's text outside square brackets uses a seizure word. Read the full text and judge for yourself. It is not counted as a seizure mention.";
}

export function liveLabel(v: VerifiedLabel, readerMade: string): PacketLabel {
  return { result: v.result, gap_years: v.gap_years, why: liveWhy(v), quote: v.quote, how: `${HOW_PLAIN[v.how] ?? "a second method"} (labels read ${readerMade}).` };
}

/** Packet for one work, or null when the museum or work is not in the data. */
export function workPacketFor(museumSlug: string, id: string): Packet | null {
  const museum = getMuseum(museumSlug);
  if (!museum) return null;
  return dataMode() === "live" ? liveWorkPacket(museum, id) : sampleWorkPacket(museum, id);
}

function liveWorkPacket(museum: Museum, id: string): Packet | null {
  const w = findLiveWork(museum.slug, id);
  if (!w) return null;
  const s = liveStats();
  const v = w.verified;
  const showStrip = v && (v.result === "Has a gap" || v.result === "Fully documented");
  return workPacket(
    {
      museum,
      artwork: w.record.artwork,
      label: v ? liveLabel(v, s.reader_made) : null,
      unverifiedGuess: w.heldWholeWindow
        ? "the museum's text says it held this work through the whole of 1933–45."
        : w.ruleGuess ? `rule guess "${w.ruleGuess}".` : null,
      strip: showStrip ? stripFromGapYears(v.gap_years) : null,
      events: null,
      droppedEvents: 0,
      nameChecks: nameChecksFor(museum.slug, id),
      handCheck: s.validation.names.hand_check,
      showWorkLink: !UNVERIFIED_WORK_URLS.has(museum.slug),
      source: `${museum.name} open data, pulled ${s.pulled_at}`,
      dataDate: s.generated_at,
      pageUrl: workPageUrl(museum.slug, id),
      sample: false,
    },
    isSeizureEvent,
  );
}

function sampleWorkPacket(museum: Museum, id: string): Packet | null {
  const w = findWork(museum.slug, id);
  if (!w) return null;
  const ds = loadDataset();
  const seized = w.events.find(isSeizureEvent);
  return workPacket(
    {
      museum,
      artwork: w.artwork,
      label: { result: w.label.result, gap_years: w.label.gap_years, why: w.label.reason, quote: seized?.source_sentence ?? null, how: "code built the year-by-year timeline from the quoted events." },
      unverifiedGuess: null,
      strip: w.events.length > 0 ? stripFromTimeline(w.timeline) : null,
      events: w.events,
      droppedEvents: w.droppedEvents,
      nameChecks: [],
      handCheck: [],
      showWorkLink: true,
      source: `Sample data (made up), ${ds.meta.generated_at}`,
      dataDate: ds.meta.generated_at,
      pageUrl: workPageUrl(museum.slug, id),
      sample: true,
    },
    isSeizureEvent,
  );
}

/** Packet for one museum, or null when the slug is unknown. */
export function museumPacketFor(slug: string): Packet | null {
  const museum = getMuseum(slug);
  if (!museum) return null;
  return dataMode() === "live" ? liveMuseumPacket(museum) : sampleMuseumPacket(museum);
}

function liveMuseumPacket(museum: Museum): Packet | null {
  const s = liveStats();
  const m = s.museums.find((x) => x.slug === museum.slug);
  if (!m) return null;
  const mine = verifiedWorks().filter((w) => w.record.artwork.museum === museum.slug);
  const sm = m.sample;
  const gapWorks: GapWork[] = mine
    .filter((w) => w.label.result === "Has a gap")
    .map((w) => ({ object_id: w.record.artwork.object_id, title: w.record.artwork.title, artist: w.record.artwork.artist, date_made: w.record.artwork.date_made, gap_years: w.label.gap_years, gap_kind: w.label.gap_kind }));
  const ownList = s.own_lists.find((l) => l.slug === museum.slug);
  return museumPacket({
    museum,
    intro: `${num(m.works_total)} European works made before 1946 have a published ownership text: ${num(m.made_1500_1945)} made 1500–1945 and ${num(m.made_before_1500)} older objects, counted separately.`,
    sample: sm
      ? {
          n: sm.n,
          population: `I checked ${sm.n} works picked at random from the ${num(m.other_1500_1945)} made 1500–1945 that the museum does not say it held all through 1933–45 (${num(m.held_whole_window)} others are held by the museum through the whole window, by its own text).`,
          rows: [
            ["Fully documented", sm.documented],
            ["No owner recorded for all of 1933–45", sm.gap_whole],
            ["Gap between named owners", sm.gap_between],
            ["Mentions seizure or forced sale (a museum sentence outside brackets says so)", sm.seizure],
            ["Mentions seizure, check wording (AI marked it, no such sentence)", sm.seizure_check],
            ["Text too vague to tell", sm.cant_tell],
          ],
          decidable: sm.decidable_gap,
        }
      : null,
    counts: LABEL_RESULTS.map((r): [LabelResult, number] => [r, mine.filter((w) => w.label.result === r).length]),
    countsNote: `${num(m.checked_by_ai)} of ${num(m.works_total)} works have a label that two readers agreed on. Some were chosen on purpose (for example every work with a seizure word), so these counts are not a rate for the whole museum.`,
    ownList: ownList ? `${ownList.list_name} has ${num(ownList.listed_in_scope)} works in this data (${num(ownList.listed_by_museum)} in all). ${ownListText(ownList)} A list entry means the museum researched the work, not that it was taken.` : null,
    seizures: s.seizure.filter((x) => x.museum === museum.slug),
    gapWorks,
    source: `${museum.name} open data, pulled ${s.pulled_at}. Labels read ${s.reader_made}.`,
    dataDate: s.generated_at,
    pageUrl: `${siteUrl()}/museum/${museum.slug}`,
    workUrl: (id) => workPacketUrl(museum.slug, id),
    sample_mode: false,
  });
}

function sampleMuseumPacket(museum: Museum): Packet {
  const ds = loadDataset();
  const works = worksFor(museum.slug);
  return museumPacket({
    museum,
    intro: `${works.length} ${works.length === 1 ? "work" : "works"} in this data, each with a published ownership history.`,
    sample: null,
    counts: LABEL_RESULTS.map((r): [LabelResult, number] => [r, works.filter((w) => w.label.result === r).length]),
    countsNote: "Every work in this data was labelled.",
    ownList: null,
    seizures: works.flatMap((w) => {
      const ev = w.events.find(isSeizureEvent);
      return ev ? [{ object_id: w.artwork.object_id, title: w.artwork.title, artist: w.artwork.artist, date_made: w.artwork.date_made, quote: ev.source_sentence }] : [];
    }),
    gapWorks: works
      .filter((w) => w.label.result === "Has a gap")
      .map((w) => ({ object_id: w.artwork.object_id, title: w.artwork.title, artist: w.artwork.artist, date_made: w.artwork.date_made, gap_years: w.label.gap_years, gap_kind: null })),
    source: `Sample data (made up), ${ds.meta.generated_at}.`,
    dataDate: ds.meta.generated_at,
    pageUrl: `${siteUrl()}/museum/${museum.slug}`,
    workUrl: (id) => workPacketUrl(museum.slug, id),
    sample_mode: true,
  });
}
