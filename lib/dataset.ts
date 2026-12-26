import { readFileSync } from "node:fs";
import path from "node:path";
import { museumNamesText } from "@/lib/museums";

export interface DatasetFile { bytes: number; sha256: string }
export interface Manifest {
  name: string; version: string; built: string; museum_data_pulled: string; reader_version: string;
  works_all: number; works_checked: number; event_rows: number; timeline_rows: number;
  by_museum_all: Record<string, number>; by_museum_checked: Record<string, number>; by_label_checked: Record<string, number>; by_gap_kind_checked?: Record<string, number>;
  files: Record<string, DatasetFile>;
}
export interface CodebookField { name: string; type: string; values: string; meaning: string; made_by: string }
export interface Codebook { version: string; files: Record<string, { about: string; fields: CodebookField[] }> }

const dir = () => path.join(process.cwd(), "public", "data");
export const readManifest = (): Manifest => JSON.parse(readFileSync(path.join(dir(), "manifest.json"), "utf8")) as Manifest;
export const readCodebook = (): Codebook => JSON.parse(readFileSync(path.join(dir(), "codebook.json"), "utf8")) as Codebook;

/** Where the citation points until the site has a public address. */
export const CITE_URL = "https://github.com/Vedu-2011/missing-years-research";
export const CONTACT_EMAIL = "vmellamputi3@gmail.com";
export const citation = (m: Manifest): string =>
  `Vedhanth. (2026). Missing Years dataset, version ${m.version} [Data set]. Built from the open data of ${museumNamesText(true)}. Code and data: ${CITE_URL}`;

export function prettyBytes(n: number): string {
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
