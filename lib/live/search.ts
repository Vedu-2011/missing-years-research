import { LABEL_RESULTS, MUSEUM_SLUGS, type LabelResult, type MuseumSlug } from "../schema/index.ts";
import { FIRST_HEADLINE_YEAR } from "./map.ts";

export const PAGE_SIZE = 30;
export const NOT_CHECKED = "not-checked" as const;
export type StatusFilter = LabelResult | typeof NOT_CHECKED | "all";
export type MadeFilter = "any" | "1500-1945" | "before-1500";

export interface Searchable {
  museum: MuseumSlug;
  verified: LabelResult | null;
  year: number;
  haystack: string;
}

export interface SearchQuery {
  q: string;
  museum: MuseumSlug | "all";
  status: StatusFilter;
  made: MadeFilter;
  offset: number;
}

const STATUSES: readonly string[] = ["all", NOT_CHECKED, ...LABEL_RESULTS];
const MADE: readonly string[] = ["any", "1500-1945", "before-1500"];

/** Reads query-string values from outside; anything odd falls back to the widest setting. */
export function parseQuery(get: (key: string) => string | null): SearchQuery {
  const museum = get("museum") ?? "all";
  const status = get("status") ?? "all";
  const made = get("made") ?? "any";
  const offset = Number(get("offset") ?? 0);
  return {
    q: (get("q") ?? "").slice(0, 100),
    museum: (MUSEUM_SLUGS as readonly string[]).includes(museum) ? (museum as MuseumSlug) : "all",
    status: STATUSES.includes(status) ? (status as StatusFilter) : "all",
    made: MADE.includes(made) ? (made as MadeFilter) : "any",
    offset: Number.isInteger(offset) && offset >= 0 ? Math.min(offset, 100_000) : 0,
  };
}

export function matches(row: Searchable, query: SearchQuery, words: readonly string[]): boolean {
  if (query.museum !== "all" && row.museum !== query.museum) return false;
  if (query.status === NOT_CHECKED ? row.verified !== null : query.status !== "all" && row.verified !== query.status) return false;
  if (query.made === "1500-1945" && row.year < FIRST_HEADLINE_YEAR) return false;
  if (query.made === "before-1500" && row.year >= FIRST_HEADLINE_YEAR) return false;
  return words.every((w) => row.haystack.includes(w));
}

/** One page of matches plus the total, so the page can say "30 of 1,204". */
export function runSearch<T extends Searchable>(rows: readonly T[], query: SearchQuery): { total: number; items: T[] } {
  const words = query.q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = rows.filter((r) => matches(r, query, words));
  return { total: hits.length, items: hits.slice(query.offset, query.offset + PAGE_SIZE) };
}
