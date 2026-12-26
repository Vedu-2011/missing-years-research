/**
 * Writes data/live/explore.json: every work in each museum's random sample (the same works behind the rates in stats.json),
 * with its checked label, gap years and whether a name matched the ERR / ALIU lists.
 *   node scripts/build-explore.ts         (reads the reader's run logs in ~/Hackathons/_data/innovart, or IA_DATA_ROOT)
 * Fails (exit 1) unless the sample sizes and gap counts match stats.json exactly. Nothing is written until they do.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { z } from "zod";
import { MUSEUM_SLUGS, type MuseumSlug } from "../lib/schema/index.ts";
import { LiveStats, VerifiedWork } from "../lib/live/types.ts";
import { ExploreFile, type ExploreWork } from "../lib/explore-types.ts";

const root = process.env.IA_DATA_ROOT ?? path.join(homedir(), "Hackathons", "_data", "innovart");
const live = path.join(process.cwd(), "data", "live");

// Art Institute, Cleveland, National Gallery: rebuilt with the reader's seeded recipe (scripts/explore-sample-ids.py), because a
// few Cleveland sample works sit under the r2-flags tier in the run log. The others: their sample tier in the run log.
const SAMPLE_FILES: [string, (tier: string) => boolean][] = [
  ["ai_checked_rijks.jsonl", (t) => t === "r4-rijks"],
  ["ai_checked_puam.jsonl", (t) => t.startsWith("r5") && !/flags/.test(t)],
  ["ai_checked_mia.jsonl", (t) => t.startsWith("r5") && !/flags/.test(t)],
];

function sampleIds(): Set<string> {
  const seeded = JSON.parse(
    execFileSync("python3", ["-I", path.join(process.cwd(), "scripts", "explore-sample-ids.py"), path.join(root, "reader")], { encoding: "utf8" }),
  ) as Record<string, string[]>;
  const ids = new Set<string>(Object.values(seeded).flat());
  for (const [file, wanted] of SAMPLE_FILES) {
    const text = readFileSync(path.join(root, "reader", "out", file), "utf8");
    for (const line of text.split("\n")) {
      if (!line.trim()) continue;
      const d = JSON.parse(line) as { id: string; tier: string };
      if (wanted(String(d.tier))) ids.add(d.id);
    }
  }
  return ids;
}

function fail(msg: string): never {
  console.error(`EXPLORE FAILED: ${msg}`);
  process.exit(1);
}

function main() {
  const labels = JSON.parse(readFileSync(path.join(root, "reader", "out", "labels.json"), "utf8")) as Record<string, { era?: string; whole_window: boolean }>;
  const stats = LiveStats.parse(JSON.parse(readFileSync(path.join(live, "stats.json"), "utf8")));
  const verified = z.array(VerifiedWork).parse(JSON.parse(readFileSync(path.join(live, "verified.json"), "utf8")));
  const names = z.record(z.string(), z.array(z.unknown())).parse(JSON.parse(gunzipSync(readFileSync(path.join(live, "names.json.gz"))).toString("utf8")));
  const ids = sampleIds();

  const byMuseum = Object.fromEntries(MUSEUM_SLUGS.map((m) => [m, [] as ExploreWork[]])) as Record<MuseumSlug, ExploreWork[]>;
  for (const v of verified) {
    const a = v.record.artwork;
    const rawId = `${a.museum}-${a.object_id}`;
    const l = labels[rawId];
    // Same filter as the headline sample: in the sample, made 1500–1945, museum does not say it held it the whole window.
    if (!ids.has(rawId) || !l || l.whole_window || ["before 1500", "unknown"].includes(l.era ?? "")) continue;
    byMuseum[a.museum].push({
      id: a.object_id,
      title: a.title,
      artist: a.artist,
      date: a.date_made,
      label: v.label.result,
      // Only "Has a gap" works count as gaps (a "Can't tell" label can carry the reader's tentative years; they are not shown).
      gap: v.label.result === "Has a gap" ? v.label.gap_years.filter((y) => y >= 1933 && y <= 1945) : [],
      name: (names[`${a.museum}/${a.object_id}`]?.length ?? 0) > 0,
    });
  }

  const museums = MUSEUM_SLUGS.flatMap((slug) => {
    const s = stats.museums.find((m) => m.slug === slug)?.sample;
    if (!s) return [];
    const works = byMuseum[slug];
    if (works.length !== s.n) fail(`${slug}: found ${works.length} sample works, stats.json says ${s.n}`);
    const count = (label: string) => works.filter((w) => w.label === label).length;
    const want: [string, number][] = [
      ["Fully documented", s.documented.k],
      ["Has a gap", s.gap.k],
      ["Mentions seizure or forced sale", s.seizure.k + s.seizure_check.k],
      ["Can't tell", s.cant_tell.k],
    ];
    for (const [label, k] of want) if (count(label) !== k) fail(`${slug}: found ${count(label)} "${label}" works, stats.json says ${k}`);
    return [{ slug, works: [...works].sort((x, y) => x.title.localeCompare(y.title)) }];
  });

  const out = ExploreFile.parse({ generated_at: stats.generated_at, pulled_at: stats.pulled_at, museums });
  writeFileSync(path.join(live, "explore.json"), JSON.stringify(out));
  console.log(`Wrote data/live/explore.json: ${museums.map((m) => `${m.slug} ${m.works.length}`).join(", ")}`);
}

main();
