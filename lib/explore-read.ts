import { readFileSync } from "node:fs";
import path from "node:path";
import { ExploreFile } from "./explore-types.ts";

let cache: ExploreFile | undefined;

/** data/live/explore.json, read once per build. Throws a clear error if it is missing or breaks its shape. */
export function exploreData(): ExploreFile {
  if (cache) return cache;
  const file = path.join(process.cwd(), "data", "live", "explore.json");
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(`Could not read ${file}. Run: node scripts/build-explore.ts (${(e as Error).message})`);
  }
  cache = ExploreFile.parse(raw);
  return cache;
}
