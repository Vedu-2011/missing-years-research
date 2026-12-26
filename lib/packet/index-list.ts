/** What the /packet page lists: one packet per museum and a few work packets for works with a gap. */
import { dataMode, loadDataset } from "../data/load.ts";
import { verifiedWorks } from "../live/read.ts";
import { MUSEUMS } from "../museums.ts";

export const EXAMPLES_PER_MUSEUM = 3;

export interface PacketIndexEntry {
  slug: string;
  name: string;
  gapWorks: number;
  examples: Array<{ id: string; title: string; artist: string }>;
}

export function packetIndex(): PacketIndexEntry[] {
  const live = dataMode() === "live";
  const gaps = live
    ? verifiedWorks().filter((w) => w.label.result === "Has a gap").map((w) => w.record.artwork)
    : loadDataset().works.filter((w) => w.label.result === "Has a gap").map((w) => w.artwork);
  return MUSEUMS.map((m) => {
    const mine = gaps.filter((a) => a.museum === m.slug);
    return {
      slug: m.slug,
      name: m.name,
      gapWorks: mine.length,
      examples: mine.slice(0, EXAMPLES_PER_MUSEUM).map((a) => ({ id: a.object_id, title: a.title, artist: a.artist })),
    };
  });
}
