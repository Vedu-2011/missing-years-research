import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { DataMeta, ValidatorResult, WorkRecord, type Artwork, type Label, type ProvEvent, type Timeline } from "@/lib/schema";
import { buildTimeline, keepVerifiedEvents, labelWork } from "@/lib/timeline/label";

export type DataMode = "sample" | "live";

export interface WorkView {
  artwork: Artwork;
  events: ProvEvent[]; // only events whose quote was found in the museum's text
  droppedEvents: number; // events thrown out because their quote was not found
  timeline: Timeline;
  label: Label;
}

export interface Dataset {
  mode: DataMode;
  meta: DataMeta;
  works: WorkView[];
  skippedRecords: number; // records that broke the contract or repeated a museum + id, left out
}

export function dataMode(): DataMode {
  return process.env.IA_DATA === "live" ? "live" : "sample";
}

function readJson(file: string): unknown {
  if (!existsSync(file)) {
    throw new Error(`Missing data file ${file}. Set IA_DATA=sample, or copy the data lanes' output into that folder.`);
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

/** One broken or repeated record should not break the whole site: keep the good ones, count the rest. */
export function parseRecords(raw: unknown): { records: WorkRecord[]; skipped: number } {
  const list = z.array(z.unknown()).parse(raw);
  const seen = new Set<string>();
  const records: WorkRecord[] = [];
  for (const item of list) {
    const parsed = WorkRecord.safeParse(item);
    if (!parsed.success) continue;
    const key = `${parsed.data.artwork.museum}/${parsed.data.artwork.object_id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    records.push(parsed.data);
  }
  return { records, skipped: list.length - records.length };
}

function toView(record: WorkRecord): WorkView {
  const events = keepVerifiedEvents(record.artwork, record.events);
  const timeline = buildTimeline(record.artwork.object_id, events);
  return {
    artwork: record.artwork,
    events,
    droppedEvents: record.events.length - events.length,
    timeline,
    label: labelWork(record.artwork.object_id, events, timeline),
  };
}

let cache: Dataset | undefined;

/** Reads data/<mode>/ once per build. Throws a clear error if the files break the contract. */
export function loadDataset(): Dataset {
  if (cache) return cache;
  const mode = dataMode();
  const dir = path.join(process.cwd(), "data", mode);
  const { records, skipped } = parseRecords(readJson(path.join(dir, "works.json")));
  const meta = DataMeta.parse(readJson(path.join(dir, "meta.json")));
  cache = { mode, meta, works: records.map(toView), skippedRecords: skipped };
  return cache;
}

let index: Map<string, WorkView> | undefined;

export function findWork(museum: string, id: string): WorkView | undefined {
  index ??= new Map(loadDataset().works.map((w) => [`${w.artwork.museum}/${w.artwork.object_id}`, w]));
  return index.get(`${museum}/${id}`);
}

export function worksFor(museum: string): WorkView[] {
  return loadDataset().works.filter((w) => w.artwork.museum === museum);
}

/** Validator score if ia3 has written one for this data mode; null means "not run yet". */
export function loadValidator(): ValidatorResult | null {
  const file = path.join(process.cwd(), "data", dataMode(), "validator.json");
  if (!existsSync(file)) return null;
  return ValidatorResult.parse(readJson(file));
}
