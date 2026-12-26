/**
 * Writes extension/data/<museum>.json from the site's own live data (data/live/), so the lens shows exactly the labels
 * the site shows. Run from the repo root:  node extension/scripts/export-lens-data.ts
 *
 * Per museum file:
 *   works:     { <key on the museum's site>: [object_id, result code, detail code, gap_years, quote | null, title, quote kind] }
 *   quote kind: "s" = the reader's seizure sentence, "n" = the museum's sentence nearest to 1933–45 (picked by code)
 *   unchecked: { <key>: object_id }  — works in my data that AI has not read yet (the lens shows no guess for them)
 * Keys: AIC and NGA use the object id; Cleveland's web address uses the accession number, taken from the work's URL.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { liveStats, museumIndex, verifiedWorks } from "../../lib/live/read.ts";
import { labelDetail } from "../../lib/live/seizure.ts";
import type { WorkRecord } from "../../lib/schema/index.ts";
import { isWordForWord, pickEraQuote, RESULT_CODES, LENS_MUSEUMS, LENS_SITE, type LensMuseum } from "../src/export-rules.ts";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "extension", "data");

function keyFor(museum: LensMuseum, objectId: string, url: string): string {
  if (museum !== "cma") return objectId;
  const m = url.match(/\/art\/([^/?#]+)/);
  if (!m) throw new Error(`Cleveland work ${objectId} has no accession number in its URL: ${url}`);
  return decodeURIComponent(m[1]).toLowerCase();
}

function allRecords(): WorkRecord[] {
  const dir = path.join(ROOT, "data", "live", "works");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json.gz"))
    .flatMap((f) => JSON.parse(gunzipSync(readFileSync(path.join(dir, f))).toString("utf8")) as WorkRecord[]);
}

function main(): void {
  const stats = liveStats();
  const records = new Map(allRecords().map((r) => [`${r.artwork.museum}/${r.artwork.object_id}`, r]));
  const verified = verifiedWorks();
  mkdirSync(OUT, { recursive: true });
  const summary: Record<string, { checked: number; unchecked: number; quotes: number; bytes: number }> = {};

  for (const museum of LENS_MUSEUMS) {
    const works: Record<string, [string, string, string, number[], string | null, string, string]> = {};
    let quotes = 0;
    for (const w of verified.filter((x) => x.record.artwork.museum === museum)) {
      const a = w.record.artwork;
      const key = keyFor(museum, a.object_id, a.url);
      const quote = w.label.quote ?? pickEraQuote(a.provenance_text);
      if (quote && !isWordForWord(quote, a.provenance_text)) {
        throw new Error(`Quote for ${museum}/${a.object_id} is not word for word in the museum's text`);
      }
      if (quote) quotes++;
      if (works[key]) throw new Error(`Two works share the key ${museum}/${key}`);
      works[key] = [a.object_id, RESULT_CODES[w.label.result], labelDetail(w.label), w.label.gap_years, quote, a.title, w.label.quote ? "s" : "n"];
    }
    const unchecked: Record<string, string> = {};
    for (const row of museumIndex(museum)) {
      if (row.verified) continue;
      const rec = records.get(`${museum}/${row.id}`);
      if (!rec) continue;
      const key = keyFor(museum, row.id, rec.artwork.url);
      if (!works[key]) unchecked[key] = row.id;
    }
    const file = {
      museum,
      site: LENS_SITE,
      data_pulled: stats.pulled_at,
      labels_read: stats.reader_made,
      works,
      unchecked,
    };
    const body = JSON.stringify(file);
    writeFileSync(path.join(OUT, `${museum}.json`), body);
    summary[museum] = { checked: Object.keys(works).length, unchecked: Object.keys(unchecked).length, quotes, bytes: body.length };
  }
  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
}

main();
