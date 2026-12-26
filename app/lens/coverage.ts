import { readFileSync } from "node:fs";
import path from "node:path";

/** Counts shown on /lens, read at build time from the files the extension ships (extension/data/<museum>.json). */
export interface LensCoverage {
  museum: "aic" | "cma" | "nga";
  checked: number;
  gaps: number;
  unchecked: number;
}

export interface LensData {
  dataPulled: string;
  labelsRead: string;
  museums: LensCoverage[];
}

interface LensFile {
  data_pulled: string;
  labels_read: string;
  works: Record<string, [string, string, ...unknown[]]>;
  unchecked: Record<string, string>;
}

const LENS_MUSEUMS = ["aic", "cma", "nga"] as const;

export function readLensData(): LensData {
  const files = LENS_MUSEUMS.map((m) => ({
    museum: m,
    file: JSON.parse(readFileSync(path.join(process.cwd(), "extension", "data", `${m}.json`), "utf8")) as LensFile,
  }));
  return {
    dataPulled: files[0].file.data_pulled,
    labelsRead: files[0].file.labels_read,
    museums: files.map(({ museum, file }) => {
      const rows = Object.values(file.works);
      return { museum, checked: rows.length, gaps: rows.filter((r) => r[1] === "g").length, unchecked: Object.keys(file.unchecked).length };
    }),
  };
}
