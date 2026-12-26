import { createHash } from "node:crypto";

export const SHARDS = 64;

/** Which data/live/works/NN.json.gz file holds this work. The importer and the site must agree. */
export function shardOf(museum: string, id: string): number {
  return createHash("sha1").update(`${museum}/${id}`).digest().readUInt16BE(0) % SHARDS;
}
