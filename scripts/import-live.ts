/**
 * Copies the data lanes' finished output into data/live/ in the shapes the site reads.
 *   node scripts/import-live.ts            (reads ~/Hackathons/_data/innovart, or IA_DATA_ROOT)
 * Fails loudly (exit 1) on any record that breaks the contract. Nothing is written until all checks pass.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { z } from "zod";
import { LABEL_RESULTS, MUSEUM_SLUGS, type MuseumSlug, type WorkRecord } from "../lib/schema/index.ts";
import {
  FIRST_HEADLINE_YEAR, emptyCounts, indexRow, mapArtwork, mapVerifiedLabel, museumSlug, wilson,
  type RawArtwork, type RawLabel,
} from "../lib/live/map.ts";
import { SHARDS, shardOf } from "../lib/live/shard.ts";
import { LiveStats, type IndexRow, type MuseumStats, type SeizureItem, type VerifiedWork } from "../lib/live/types.ts";


const root = process.env.IA_DATA_ROOT ?? path.join(homedir(), "Hackathons", "_data", "innovart");
const out = path.join(import.meta.dirname, "..", "data", "live");
const readOptional = <T>(...p: string[]): T | null => { try { return JSON.parse(readFileSync(path.join(root, ...p), "utf8")) as T; } catch { return null; } };
const readJson = <T>(...p: string[]): T => JSON.parse(readFileSync(path.join(root, ...p), "utf8")) as T;

interface LabelBlock { n: number; final_label_counts: Record<string, number>; has_gap_or_seizure: number }
interface ReaderStats {
  made: string; version: string; ai_checked_total: number; ai_spend_usd_logged: number;
  museums: Record<string, { random_sample: { population: number; n: number; final_label_counts: Record<string, number> } }>;
  puam_nazi_list?: {
    all_listed: { n: number }; like_for_like_listed: LabelBlock; random_sample_unlisted: LabelBlock;
    difference_listed_minus_unlisted_points: { has_gap_or_seizure: [number, number] };
  };
  names_join: Record<string, unknown> & { works_with_any_match_not_museum_held_whole_window: number; verified_has_a_gap_works: number; verified_has_a_gap_with_any_name_match: number; look_closer_works: number };
}
interface KeyFile {
  what_this_is: string; n: number; sampling: string;
  product_vs_final_key: { agree: number; pct: number; wilson_95_pct: [number, number] };
  by_product_label: Record<string, { product_said: number; key_agrees: number }>;
  by_museum: Record<string, { n: number; agree: number }>;
  gap_years_when_both_say_gap: { identical: number; of: number };
}
interface NameMatch { objectId: string; list: string; matchedName: string; matchType: string; provenanceSentence: string; sourceUrl: string }
interface Agreement { heldout_all_90: { n: number; label_agree: number; label_agreement_pct: number }; headline_spec_set_random_60: { third_pass: { run: number }; by_museum: Record<string, { n: number; label_agree_pct: number }>; n: number; label_agreement_pct: number; cohens_kappa: number; definite_labels_agree: number; works_where_either_path_gave_definite_label: number } }
interface FlagsCompare {
  cma_flagged_in_scope: number; ai_checked: number; final_label_counts: Record<string, number>; has_gap_or_seizure: number;
  has_gap_or_seizure_pct: number; has_gap_or_seizure_95ci_pct: [number, number];
  cma_random_sample_not_flagged: { n: number; has_gap_or_seizure: number };
}
interface RijksAgreement { n: number; agree: number; agree_pct: number; kappa: number | null; compare_other_museums?: string }
interface DataStats {
  generated: string;
  museums: Record<string, { with_provenance: number; dated_before_1946: number; no_usable_date?: number; in_scope: number; in_scope_text_mentions_1933_1945_year?: number }>;
  museum_flags: Record<string, { status?: string; listed_in_scope?: number; listed_by_museum?: number; union_listed?: number; union_in_scope?: number }>;
  prior_work: { source: string; records: number; ids_also_in_our_aic_set: number; our_aic_in_scope_covered_by_prior: number };
}

/** Mirrors the reader's strip_html (Rijksmuseum only): block tags become line breaks, other tags go, entities are decoded. */
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const stripTags = (t: string): string =>
  t.replace(/<\/?(?:p|div|br)\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")
    .replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (m, d, h, n) => (d ? String.fromCodePoint(Number(d)) : h ? String.fromCodePoint(parseInt(h, 16)) : ENTITIES[String(n).toLowerCase()] ?? m))
    .replace(/\u00a0/g, " ").replace(/\*\*/g, "").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
/** A museum the reader has not labelled yet (Princeton, Mia until ia3 lands them): era comes from the data lane, there is no rule guess, nothing is verified. */
function unlabelled(a: RawArtwork & { era?: string }): RawLabel {
  return { museum: museumSlug(a.museum).toUpperCase(), label: null, status: "not_checked", rule_label: null, whole_window: false, era: a.era === "older" ? "before 1500" : "1500-1945", made_year: Number(a.dateStart) };
}

/** Only Rijksmuseum, Princeton and Mia may lack a reader label; a missing AIC/CMA/NGA label is an error, not a quiet "not checked". */
const MAY_BE_UNLABELLED = new Set(["rijks", "puam", "mia"]);
function labelFallback(a: RawArtwork & { era?: string }): RawLabel {
  if (!MAY_BE_UNLABELLED.has(museumSlug(a.museum))) throw new Error(`${a.id}: no reader label for ${a.museum} (AIC/CMA/NGA must all be labelled)`);
  return unlabelled(a);
}

function main() {
  // The data lane also holds Getty and three Smithsonian museums; the site shows six museums only (planner has not
  // decided on Getty yet), so anything else is left out here and counted.
  const everyArtwork = readJson<RawArtwork[]>("data", "out", "artworks.json");
  const onSite = (museum: string) => { try { museumSlug(museum); return true; } catch { return false; } };
  const artworks = everyArtwork.filter((a) => onSite(a.museum));
  console.log(`museums not on the site, left out: ${everyArtwork.length - artworks.length} works`);
  const labels = readJson<Record<string, RawLabel>>("reader", "out", "labels.json");
  const readerStats = readJson<ReaderStats>("reader", "out", "stats.json");
  const dataStats = readJson<DataStats>("data", "out", "stats.json");
  const agreement = readJson<Agreement>("reader", "results", "agreement.json");
  const flags = readJson<FlagsCompare>("reader", "results", "museum-flags-compare.json");
  const key = readJson<KeyFile>("reader", "results", "answer-key.json");
  const nameRows = readJson<NameMatch[]>("data", "out", "name_matches.json");

  const fc = flags.final_label_counts;
  const readLines = (file: string): { final: { result: string } }[] => {
    try { return readFileSync(path.join(root, "reader", "out", file), "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l)); } catch { return []; }
  };
  const problems: string[] = [];
  const shards: WorkRecord[][] = Array.from({ length: SHARDS }, () => []);
  const index = Object.fromEntries(MUSEUM_SLUGS.map((m) => [m, [] as IndexRow[]])) as Record<MuseumSlug, IndexRow[]>;
  const verified: VerifiedWork[] = [];
  const byId = new Map<string, RawArtwork>();
  const seen = new Set<string>();

  for (const rawIn of artworks) {
    // Rijksmuseum text has HTML bits (<em>); strip tags. The reader has not labelled it yet, so it gets a "not checked" row.
    const raw: RawArtwork = museumSlug(rawIn.museum) === "rijks" ? { ...rawIn, provenanceText: stripTags(rawIn.provenanceText) } : rawIn;
    const label = labels[raw.id] ?? labelFallback(rawIn);
    if (!label) { problems.push(`${raw.id}: no label row`); continue; }
    if (seen.has(raw.id)) { problems.push(`${raw.id}: repeated`); continue; }
    seen.add(raw.id);
    try {
      const record = mapArtwork(raw);
      const slug = record.artwork.museum;
      byId.set(raw.id, raw);
      shards[shardOf(slug, record.artwork.object_id)].push(record);
      const vl = label.label ? mapVerifiedLabel(label, raw.provenanceText, raw.id) : null;
      index[slug].push(indexRow(raw, label, vl?.gap_kind === "whole" ? "w" : vl?.gap_kind === "between" ? "b" : vl?.seizure_check === "check_wording" ? "c" : ""));
      if (vl) verified.push({ record, label: vl });
    } catch (e) {
      problems.push(`${raw.id}: ${(e as Error).message.split("\n")[0]}`);
    }
  }
  if (problems.length > 0) {
    console.error(`IMPORT FAILED: ${problems.length} problem record(s). First 20:\n${problems.slice(0, 20).join("\n")}`);
    process.exit(1);
  }

  // Headline sample: the reader's random sample, restricted to works made 1500–1945 (planner decision a).
  // The sample's work ids come from the reader's own run log (tier r2-sample); I split its gap and seizure works by code.
  const sampleIds = new Map<string, Set<string>>();
  // r2-sample = AIC/CMA/NGA; r4-rijks = Rijksmuseum; r5 files (Princeton, Mia) are read only if the reader has written their sample block.
  const sampleFiles: [string, (tier: string) => boolean][] = [
    ["ai_checked_r2.jsonl", (t) => t === "r2-sample"],
    ["ai_checked_rijks.jsonl", (t) => t === "r4-rijks"],
    ["ai_checked_puam.jsonl", (t) => t.startsWith("r5") && !/flags/.test(t)],
    ["ai_checked_mia.jsonl", (t) => t.startsWith("r5") && !/flags/.test(t)],
  ];
  for (const [file, wanted] of sampleFiles) {
    let text = "";
    try { text = readFileSync(path.join(root, "reader", "out", file), "utf8"); } catch { continue; }
    for (const line of text.split("\n")) {
      if (!line.trim()) continue;
      const d = JSON.parse(line) as { id: string; tier: string; museum: string };
      if (!wanted(String(d.tier))) continue;
      if (!sampleIds.has(d.museum)) sampleIds.set(d.museum, new Set());
      sampleIds.get(d.museum)?.add(d.id);
    }
  }
  const verifiedById = new Map(verified.map((v) => [`${v.record.artwork.museum}-${v.record.artwork.object_id}`, v.label]));
  const stats: MuseumStats[] = [];
  for (const slug of MUSEUM_SLUGS) {
    const code = slug.toUpperCase();
    const mine = artworks.filter((a) => museumSlug(a.museum) === slug);
    const labelOf = (a: RawArtwork) => labels[a.id] ?? labelFallback(a);
    const inRange = mine.filter((a) => !["before 1500", "unknown"].includes(labelOf(a).era ?? "")); // era comes from the data lane (latest creation year)
    const whole = inRange.filter((a) => labelOf(a).whole_window);
    const vCounts = emptyCounts();
    let checked = 0;
    for (const v of verified) if (v.record.artwork.museum === slug) { vCounts[v.label.result] += 1; checked += 1; }
    let sample: MuseumStats["sample"] = null;
    if (readerStats.museums[code]) {
      // Round 2: the reader's own seeded random sample of works made 1500-1945 that the museum does not say it held the whole window.
      const rs = readerStats.museums[code].random_sample;
      if (rs.population !== inRange.length - whole.length) {
        console.error(`IMPORT FAILED: ${code} sample population ${rs.population} does not match my count ${inRange.length - whole.length}`);
        process.exit(1);
      }
      const c = emptyCounts();
      for (const k of LABEL_RESULTS) c[k] = rs.final_label_counts[k] ?? 0;
      const n = LABEL_RESULTS.reduce((sum, k) => sum + c[k], 0);
      if (n !== rs.n) { console.error(`IMPORT FAILED: ${code} sample counts add to ${n}, reader says ${rs.n}`); process.exit(1); }
      let gapWhole = 0, gapBetween = 0, seizureOk = 0, seizureCheck = 0;
      for (const a of inRange) {
        if (labelOf(a).whole_window || !sampleIds.get(code)?.has(a.id)) continue;
        const v = verifiedById.get(a.id);
        if (v?.gap_kind === "whole") gapWhole += 1;
        else if (v?.gap_kind === "between") gapBetween += 1;
        else if (v?.seizure_check === "quoted") seizureOk += 1;
        else if (v?.seizure_check === "check_wording") seizureCheck += 1;
      }
      if (gapWhole + gapBetween !== c["Has a gap"] || seizureOk + seizureCheck !== c["Mentions seizure or forced sale"]) {
        console.error(`IMPORT FAILED: ${code} my sample split (${gapWhole}+${gapBetween} gap, ${seizureOk}+${seizureCheck} seizure) does not match the reader's counts`);
        process.exit(1);
      }
      const gap = c["Has a gap"];
      sample = {
        n,
        documented: wilson(c["Fully documented"], n),
        gap: wilson(gap, n),
        gap_whole: wilson(gapWhole, n),
        gap_between: wilson(gapBetween, n),
        seizure: wilson(seizureOk, n),
        seizure_check: wilson(seizureCheck, n),
        cant_tell: wilson(c["Can't tell"], n),
        seizure_count: seizureOk,
        decidable_gap: wilson(gap, n - c["Can't tell"]),
      };
    }
    stats.push({
      slug,
      works_total: mine.length,
      made_1500_1945: inRange.length,
      made_before_1500: mine.length - inRange.length,
      held_whole_window: whole.length,
      other_1500_1945: inRange.length - whole.length,
      sample,
      checked_by_ai: checked,
      verified_counts: vCounts,
      rule_gap_guesses_unverified: inRange.filter((a) => labelOf(a).rule_label === "Has a gap" && !labelOf(a).whole_window && !labelOf(a).label).length,
    });
  }

  const toItem = (v: VerifiedWork): SeizureItem => ({ museum: v.record.artwork.museum, object_id: v.record.artwork.object_id, title: v.record.artwork.title, artist: v.record.artwork.artist, date_made: v.record.artwork.date_made, quote: v.label.quote ?? "", url: v.record.artwork.url, found_by_word_scan: false });
  const seizure: SeizureItem[] = verified.filter((v) => v.label.seizure_check === "quoted" && v.label.quote).map(toItem);
  const seizureCheck: SeizureItem[] = verified.filter((v) => v.label.seizure_check === "check_wording").map(toItem);

  const h = agreement.headline_spec_set_random_60;
  const ids = new Set(nameRows.filter((m) => m.matchType !== "initial").map((m) => m.objectId));
  // How well the two readers agreed, per museum whose sample was read after the first three (Rijksmuseum; Princeton and Mia when their files exist).
  const museum_agreement: { slug: MuseumSlug; n: number; agree: number; pct: number; kappa: number | null; note: string; hand_corrected: number }[] = [];
  const corrections = readOptional<{ corrections: { id: string }[] }>("reader", "results", "r5-corrections.json")?.corrections ?? [];
  const r5 = readOptional<Record<string, { n: number; agree: number; pct: number; kappa: number }>>("reader", "results", "r5-agreement.json");
  const agreementFor: [MuseumSlug, RijksAgreement | null, number][] = [
    ["rijks", readOptional<RijksAgreement>("reader", "results", "rijks-agreement.json"), readOptional<{ corrections: unknown[] }>("reader", "results", "rijks-corrections.json")?.corrections.length ?? 0],
    ["puam", r5?.puam_sample ? { n: r5.puam_sample.n, agree: r5.puam_sample.agree, agree_pct: r5.puam_sample.pct, kappa: r5.puam_sample.kappa } : null, corrections.filter((c) => c.id.startsWith("puam-") && sampleIds.get("PUAM")?.has(c.id)).length],
    ["mia", r5?.mia_sample ? { n: r5.mia_sample.n, agree: r5.mia_sample.agree, agree_pct: r5.mia_sample.pct, kappa: r5.mia_sample.kappa } : null, corrections.filter((c) => c.id.startsWith("mia-") && sampleIds.get("MIA")?.has(c.id)).length],
  ];
  for (const [slug, a, handFixed] of agreementFor) {
    if (a && readerStats.museums[slug.toUpperCase()]) museum_agreement.push({ slug, n: a.n, agree: a.agree, pct: a.agree_pct, kappa: a.kappa ?? null, note: a.compare_other_museums ?? "", hand_corrected: handFixed });
  }
  // Each museum's own Nazi-era list. CMA's comes from the reader's flag compare. Princeton's is counted from data; compared only once its works were read.
  const own_lists: z.input<typeof LiveStats>["own_lists"] = [
    { slug: "cma", list_name: "Cleveland's Nazi-era provenance research list", listed_by_museum: dataStats.museum_flags.CMA.listed_by_museum ?? 0, listed_in_scope: flags.cma_flagged_in_scope,
      compare: { ai_checked: flags.ai_checked, gap_or_seizure: wilson(flags.has_gap_or_seizure, flags.ai_checked), cant_tell: fc["Can't tell"] ?? 0, documented: fc["Fully documented"] ?? 0 } },
  ];
  const pf = dataStats.museum_flags.Princeton;
  if (pf?.union_listed) {
    const pl = readerStats.puam_nazi_list;
    let compare: NonNullable<(typeof own_lists)[number]["compare"]> | null = null;
    if (pl) {
      const lfl = pl.like_for_like_listed, unl = pl.random_sample_unlisted, d = pl.difference_listed_minus_unlisted_points.has_gap_or_seizure;
      compare = {
        ai_checked: lfl.n, gap_or_seizure: wilson(lfl.has_gap_or_seizure, lfl.n), cant_tell: lfl.final_label_counts["Can't tell"] ?? 0, documented: lfl.final_label_counts["Fully documented"] ?? 0,
        read_all: pl.all_listed.n,
        versus: { n: unl.n, gap_or_seizure: wilson(unl.has_gap_or_seizure, unl.n), diff_lo: d[0], diff_hi: d[1] },
      };
    }
    own_lists.push({ slug: "puam", list_name: "Princeton's two Nazi-era lists (the museum's own package names)", listed_by_museum: pf.union_listed, listed_in_scope: pf.union_in_scope ?? 0, compare });
  }

  // Three seizure works came only from the code's word scan: the correction layer lists them (label seizure, label_as_run not). They stay in `seizure`, flagged, and are counted apart.
  const scanFound = new Set(readOptional<{ corrections: { id: string; label: string; label_as_run: string }[] }>("reader", "results", "r5-corrections.json")?.corrections
    .filter((c) => c.label === "Mentions seizure or forced sale" && c.label_as_run !== c.label).map((c) => c.id) ?? []);
  for (const item of seizure) item.found_by_word_scan = scanFound.has(`${item.museum}-${item.object_id}`);
  console.log(`Word scan finds in the seizure list: ${seizure.filter((x) => x.found_by_word_scan).length} of ${scanFound.size}`);

  const live = LiveStats.parse({
    generated_at: new Date().toISOString().slice(0, 10),
    pulled_at: dataStats.generated,
    reader_made: readerStats.made,
    museums: stats,
    scope: MUSEUM_SLUGS.map((slug) => {
      const d = dataStats.museums[slug];
      // The data lane did not count this for the Rijksmuseum, so I count 1933–1945 years in its text here.
      const mentions = d.in_scope_text_mentions_1933_1945_year ?? artworks.filter((a) => museumSlug(a.museum) === slug && /\b19(3[3-9]|4[0-5])\b/.test(stripTags(a.provenanceText))).length;
      return { slug, with_provenance: d.with_provenance, dated_before_1946: d.dated_before_1946, no_usable_date: d.no_usable_date ?? 0, in_scope: d.in_scope, text_mentions_1933_45_year: mentions };
    }),
    seizure,
    seizure_check: seizureCheck,
    method: {
      heldout_n: h.n,
      label_agree: Math.round((h.label_agreement_pct / 100) * h.n),
      label_agree_pct: h.label_agreement_pct,
      kappa: h.cohens_kappa,
      definite_n: h.works_where_either_path_gave_definite_label,
      definite_agree: h.definite_labels_agree,
      note: "Two ways of reading the text (a rule parser and Claude) fed the same timeline code. The agreement numbers measure how well the two readers agree; the answer key (below) checks the product label against a separate reading.",
    },
    validation: {
      reader_version: readerStats.version,
      heldout_all: { n: agreement.heldout_all_90.n, agree: agreement.heldout_all_90.label_agree, pct: agreement.heldout_all_90.label_agreement_pct },
      built_on_museums: Object.keys(h.by_museum).map((k) => k.toLowerCase()),
      heldout_by_museum: Object.fromEntries(Object.entries(h.by_museum).map(([k, v]) => [k, { n: v.n, pct: v.label_agree_pct }])),
      third_pass_run: h.third_pass.run,
      answer_key: {
        n: key.n, agree: key.product_vs_final_key.agree, pct: key.product_vs_final_key.pct, lo: key.product_vs_final_key.wilson_95_pct[0], hi: key.product_vs_final_key.wilson_95_pct[1],
        what_this_is: key.what_this_is, sampling: key.sampling,
        by_label: Object.entries(key.by_product_label).map(([label, v]) => ({ label, said: v.product_said, agrees: v.key_agrees })),
        by_museum: Object.entries(key.by_museum).map(([museum, v]) => ({ museum, n: v.n, agree: v.agree })),
        gap_years_identical: key.gap_years_when_both_say_gap.identical, gap_years_of: key.gap_years_when_both_say_gap.of,
      },
      names: {
        works_with_match: ids.size,
        verified_gap_works: readerStats.names_join.verified_has_a_gap_works,
        verified_gap_with_match: readerStats.names_join.verified_has_a_gap_with_any_name_match,
        hand_check: [
          { what: "random matches, Rothschild names left out", n: 40, right: 37 },
          { what: "random exact, initial and phrase matches, Rothschild included", n: 40, right: 39 },
          { what: "random spelling-variant (fuzzy) matches", n: 20, right: 20 },
        ],
      },
      spend_usd: readerStats.ai_spend_usd_logged,
    },
    cma_flags: {
      listed_by_museum: dataStats.museum_flags.CMA.listed_by_museum ?? 0,
      listed_in_scope: flags.cma_flagged_in_scope,
      ai_checked: flags.ai_checked,
      gap_or_seizure: flags.has_gap_or_seizure,
      cant_tell: fc["Can't tell"] ?? 0,
      documented: fc["Fully documented"] ?? 0,
      gap_or_seizure_lo: flags.has_gap_or_seizure_95ci_pct[0],
      gap_or_seizure_hi: flags.has_gap_or_seizure_95ci_pct[1],
      not_flagged_n: flags.cma_random_sample_not_flagged.n,
      not_flagged_gap_or_seizure: flags.cma_random_sample_not_flagged.has_gap_or_seizure,
    },
    museum_agreement,
    own_lists,
    other_museum_flags: Object.entries(dataStats.museum_flags).filter(([k]) => !["CMA", "Princeton"].includes(k)).map(([museum, v]) => ({ museum, status: v.status ?? "" })),
    prior_work: { source: dataStats.prior_work.source, records: dataStats.prior_work.records, in_our_aic_set: dataStats.prior_work.ids_also_in_our_aic_set, covers_in_scope: dataStats.prior_work.our_aic_in_scope_covered_by_prior },
    ai_checked_total: verified.length, // the six museums on the site (the reader total also counts Getty)
  });

  // Name matches (ia2 lists) for work pages: "a person should check this", never a finding. Weak initial-only matches are left out.
  const names: Record<string, { list: string; name: string; type: string; sentence: string; url: string }[]> = {};
  for (const m of nameRows) {
    if (m.matchType === "initial") continue;
    const slug = m.objectId.split("-")[0];
    const objectId = m.objectId.slice(slug.length + 1);
    (names[`${slug}/${objectId}`] ??= []).push({ list: m.list, name: m.matchedName, type: m.matchType, sentence: m.provenanceSentence, url: m.sourceUrl });
  }

  rmSync(out, { recursive: true, force: true });
  mkdirSync(path.join(out, "works"), { recursive: true });
  mkdirSync(path.join(out, "index"), { recursive: true });
  shards.forEach((s, i) => writeFileSync(path.join(out, "works", `${String(i).padStart(2, "0")}.json.gz`), gzipSync(JSON.stringify(s), { level: 9 })));
  for (const slug of MUSEUM_SLUGS) writeFileSync(path.join(out, "index", `${slug}.json.gz`), gzipSync(JSON.stringify(index[slug]), { level: 9 }));
  writeFileSync(path.join(out, "names.json.gz"), gzipSync(JSON.stringify(names), { level: 9 }));
  writeFileSync(path.join(out, "verified.json"), JSON.stringify(verified));
  writeFileSync(path.join(out, "stats.json"), JSON.stringify(live, null, 1));
  writeFileSync(path.join(out, "meta.json"), JSON.stringify({
    mode: "live",
    generated_at: live.generated_at,
    sources: [
      { museum: "aic", url: "https://api.artic.edu/docs/", fetched_at: dataStats.generated },
      { museum: "cma", url: "https://openaccess-api.clevelandart.org/", fetched_at: dataStats.generated },
      { museum: "nga", url: "https://github.com/NationalGalleryOfArt/opendata", fetched_at: dataStats.generated },
      { museum: "rijks", url: "https://data.rijksmuseum.nl/policy/", fetched_at: dataStats.generated },
      { museum: "puam", url: "https://github.com/Princeton-University-Art-Museum/puam-api-docs", fetched_at: dataStats.generated },
      { museum: "mia", url: "https://github.com/artsmia/collection", fetched_at: dataStats.generated },
    ],
    note: "Museum open data (AIC, CMA, NGA, Rijksmuseum, Princeton, Mia), European works made before 1946 with a published ownership text.",
  }, null, 1));
  console.log(`Imported ${artworks.length} works, ${verified.length} with a verified label, 0 skipped.`);
}

main();
