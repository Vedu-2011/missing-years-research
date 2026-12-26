import { quoteSaysSeizure } from "./seizure.ts";
import { readFileSync } from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { z } from "zod";
import { MUSEUM_SLUGS, WorkRecord, type LabelResult, type MuseumSlug } from "../schema/index.ts";
import { IndexRow, LiveStats, NameCheck, VerifiedWork, type VerifiedLabel } from "./types.ts";
import { shardOf } from "./shard.ts";

const dir = () => path.join(process.cwd(), "data", "live");
const readGz = (file: string): unknown => JSON.parse(gunzipSync(readFileSync(file)).toString("utf8"));

let stats: LiveStats | undefined;
export function liveStats(): LiveStats {
  if (!stats) {
    const raw = LiveStats.parse(JSON.parse(readFileSync(path.join(dir(), "stats.json"), "utf8")));
    // Only list a work as a seizure if the quoted sentence itself says so.
    stats = { ...raw, seizure: raw.seizure.filter((x) => quoteSaysSeizure(x.quote)) };
  }
  return stats;
}

let verified: VerifiedWork[] | undefined;
export function verifiedWorks(): VerifiedWork[] {
  verified ??= z.array(VerifiedWork).parse(JSON.parse(readFileSync(path.join(dir(), "verified.json"), "utf8")));
  return verified;
}

export interface SearchRow {
  museum: MuseumSlug;
  id: string;
  title: string;
  artist: string;
  dateMade: string;
  year: number;
  ruleGuess: LabelResult | null;
  verified: LabelResult | null;
  heldWholeWindow: boolean;
  /** "w" gap, nothing recorded 1933–45 | "b" gap between owners | "c" seizure, check wording | "" */
  detail: string;
  haystack: string;
}

const indexCache = new Map<MuseumSlug, SearchRow[]>();
export function museumIndex(museum: MuseumSlug): SearchRow[] {
  const hit = indexCache.get(museum);
  if (hit) return hit;
  const rows = z.array(IndexRow).parse(readGz(path.join(dir(), "index", `${museum}.json.gz`))).map(
    ([id, title, artist, dateMade, year, ruleGuess, verifiedLabel, heldWholeWindow, detail]): SearchRow => ({
      museum, id, title, artist, dateMade, year, ruleGuess, verified: verifiedLabel, heldWholeWindow, detail,
      haystack: `${title} ${artist}`.toLowerCase(),
    }),
  );
  indexCache.set(museum, rows);
  return rows;
}

const idCache = new Map<MuseumSlug, Map<string, SearchRow>>();
function rowById(museum: MuseumSlug): Map<string, SearchRow> {
  let m = idCache.get(museum);
  if (!m) {
    m = new Map(museumIndex(museum).map((r) => [r.id, r]));
    idCache.set(museum, m);
  }
  return m;
}

export function allRows(): SearchRow[] {
  return MUSEUM_SLUGS.flatMap((m) => museumIndex(m));
}

const shardCache = new Map<number, Map<string, WorkRecord>>();
function shard(n: number): Map<string, WorkRecord> {
  const hit = shardCache.get(n);
  if (hit) return hit;
  const file = path.join(dir(), "works", `${String(n).padStart(2, "0")}.json.gz`);
  const records = z.array(WorkRecord).parse(readGz(file));
  const map = new Map(records.map((r) => [`${r.artwork.museum}/${r.artwork.object_id}`, r]));
  shardCache.set(n, map);
  return map;
}

export interface LiveWork {
  record: WorkRecord;
  verified: VerifiedLabel | null;
  ruleGuess: LabelResult | null;
  heldWholeWindow: boolean;
  year: number;
}

export function findLiveWork(museum: string, id: string): LiveWork | undefined {
  if (!(MUSEUM_SLUGS as readonly string[]).includes(museum)) return undefined;
  const slug = museum as MuseumSlug;
  const record = shard(shardOf(slug, id)).get(`${slug}/${id}`);
  if (!record) return undefined;
  const row = rowById(slug).get(id);
  if (!row) return undefined;
  const v = verifiedWorks().find((w) => w.record.artwork.museum === slug && w.record.artwork.object_id === id);
  return { record, verified: v?.label ?? null, ruleGuess: row.ruleGuess, heldWholeWindow: row.heldWholeWindow, year: row.year };
}

let names: Map<string, NameCheck[]> | undefined;
/** Name matches for one work (ERR Project and 1946 red flag lists). Initial-only matches are never in this file. */
export function nameChecksFor(museum: string, id: string): NameCheck[] {
  names ??= new Map(Object.entries(z.record(z.string(), z.array(NameCheck)).parse(readGz(path.join(dir(), "names.json.gz")))));
  return names.get(`${museum}/${id}`) ?? [];
}
