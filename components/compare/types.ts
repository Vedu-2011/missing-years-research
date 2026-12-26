/** Shapes and row names shared by the /compare server data builder and the client view (no file reading here). */
import type { LabelResult, MuseumSlug } from "@/lib/schema";
import type { Share } from "./stats";

export type RowKey = "gap" | "documented" | "gap_whole" | "gap_between" | "seizure" | "seizure_check" | "cant_tell";

export const ROWS: ReadonlyArray<{ key: RowKey; label: string; hint?: string }> = [
  { key: "documented", label: "Fully documented" },
  { key: "gap_whole", label: "No owner recorded for all of 1933–45" },
  { key: "gap_between", label: "Gap between named owners" },
  { key: "seizure", label: "Mentions seizure or forced sale", hint: "a museum sentence outside brackets says so" },
  { key: "seizure_check", label: "Mentions seizure — check wording", hint: "AI marked it, no such sentence" },
  { key: "cant_tell", label: "Text too vague to tell" },
];

export interface ListSide {
  label: string;
  share: Share;
}

export interface ListCompare {
  name: string;
  listedInScope: number;
  /** Listed works of the same kind as the random sample. */
  listed: ListSide;
  /** The random sample's works that are not on the list. null when I have no such count. */
  notListed: ListSide | null;
}

export interface Example {
  id: string;
  title: string;
  artist: string;
  dateMade: string;
  result: LabelResult;
  detail: "w" | "b" | "";
  quote: string | null;
}

export interface CompareMuseum {
  slug: MuseumSlug;
  name: string;
  shortName: string;
  sampleN: number;
  pool: number;
  shares: Record<RowKey, Share>;
  decidable: Share;
  list: ListCompare | null;
  /** Why there is no list comparison, in plain words. Empty when there is one. */
  listNote: string;
  examples: Example[];
}

export interface CompareData {
  museums: CompareMuseum[];
  pulledAt: string;
  readerMade: string;
}
