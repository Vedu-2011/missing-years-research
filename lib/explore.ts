/**
 * Pure data shaping for /explore. No file access here (lib/explore-read.ts reads the file), so it is easy to test.
 */
import type { LabelResult, MuseumSlug } from "./schema/index.ts";
import type { ExploreWork } from "./explore-types.ts";

export const STRIP_START = 1930;
export const STRIP_END = 1950;
export const WINDOW_START = 1933;
export const WINDOW_END = 1945;
export const STRIP_YEARS: readonly number[] = Object.freeze(
  Array.from({ length: STRIP_END - STRIP_START + 1 }, (_, i) => STRIP_START + i),
);

export function inWindow(year: number): boolean {
  return year >= WINDOW_START && year <= WINDOW_END;
}

export interface Filters {
  museums: readonly MuseumSlug[]; // empty = every museum
  label: LabelResult | "all";
  nameMatchOnly: boolean;
}

export const NO_FILTERS: Filters = Object.freeze({ museums: [], label: "all", nameMatchOnly: false });

export function matches(work: ExploreWork, f: Filters): boolean {
  if (f.label !== "all" && work.label !== f.label) return false;
  if (f.nameMatchOnly && !work.name) return false;
  return true;
}

export interface Cell {
  year: number;
  checked: boolean; // false for years outside 1933–45: gaps are only looked for inside the window
  gapCount: number;
  share: number; // gapCount / works shown in this row (0 when the row is empty)
}

export interface Row {
  slug: MuseumSlug;
  shown: number; // works left after the label / name filters
  total: number; // works in the museum's sample
  cells: Cell[];
}

/** One row per museum: for each year, how many of the shown sample works have no owner on record that year. */
export function buildRow(slug: MuseumSlug, works: readonly ExploreWork[], f: Filters): Row {
  const shown = works.filter((w) => matches(w, f));
  const cells = STRIP_YEARS.map((year): Cell => {
    if (!inWindow(year)) return { year, checked: false, gapCount: 0, share: 0 };
    const gapCount = shown.filter((w) => w.gap.includes(year)).length;
    return { year, checked: true, gapCount, share: shown.length === 0 ? 0 : gapCount / shown.length };
  });
  return { slug, shown: shown.length, total: works.length, cells };
}

export function buildRows(data: readonly { slug: MuseumSlug; works: readonly ExploreWork[] }[], f: Filters): Row[] {
  return data
    .filter((m) => f.museums.length === 0 || f.museums.includes(m.slug))
    .map((m) => buildRow(m.slug, m.works, f));
}

/** The works behind one cell: shown sample works with no owner on record in that year. */
export function worksInCell(works: readonly ExploreWork[], year: number, f: Filters): ExploreWork[] {
  if (!inWindow(year)) return [];
  return works.filter((w) => matches(w, f) && w.gap.includes(year));
}

/** Five steps of color for the share, so a cell is never told apart by color alone (the number is printed too). */
export const SHADES = [
  { max: 0, bg: "#f3ede1", fg: "#1f1c18" },
  { max: 0.02, bg: "#f3e2bf", fg: "#1f1c18" },
  { max: 0.05, bg: "#e3b866", fg: "#1f1c18" },
  { max: 0.1, bg: "#9a5f12", fg: "#ffffff" },
  { max: 1, bg: "#6b3d0c", fg: "#ffffff" },
] as const;

export function shadeFor(share: number): { bg: string; fg: string } {
  return SHADES.find((s) => share <= s.max) ?? SHADES[SHADES.length - 1];
}

/** "4.3%" with one decimal, "0%" for none. */
export function pct(share: number): string {
  if (share === 0) return "0%";
  const v = Math.round(share * 1000) / 10;
  return `${v}%`;
}

/** Filters <-> URL (?m=aic,cma&label=Has+a+gap&name=1), so a view can be shared. Unknown values are ignored. */
export function filtersFromParams(p: URLSearchParams, slugs: readonly MuseumSlug[], labels: readonly LabelResult[]): Filters {
  const museums = (p.get("m") ?? "").split(",").filter((s): s is MuseumSlug => (slugs as readonly string[]).includes(s));
  const rawLabel = p.get("label");
  const label = rawLabel && (labels as readonly string[]).includes(rawLabel) ? (rawLabel as LabelResult) : "all";
  return { museums, label, nameMatchOnly: p.get("name") === "1" };
}

export function filtersToParams(f: Filters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.museums.length > 0) p.set("m", f.museums.join(","));
  if (f.label !== "all") p.set("label", f.label);
  if (f.nameMatchOnly) p.set("name", "1");
  return p;
}
