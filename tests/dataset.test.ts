import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const DIR = join(process.cwd(), "public", "data");
const manifest = JSON.parse(readFileSync(join(DIR, "manifest.json"), "utf8"));
const codebook = JSON.parse(readFileSync(join(DIR, "codebook.json"), "utf8"));

function header(text: string): string[] {
  return text.slice(0, text.indexOf("\n")).split(",");
}
function rows(text: string): number {
  // count CSV records, honouring quoted newlines
  let n = 0, inQ = false;
  for (const c of text) {
    if (c === '"') inQ = !inQ;
    else if (c === "\n" && !inQ) n++;
  }
  return n - 1;
}
const names = (file: string) => (codebook.files[file].fields as { name: string }[]).map((f) => f.name);

describe("dataset files", () => {
  it("match the checksums in the manifest", () => {
    for (const [file, info] of Object.entries(manifest.files) as [string, { sha256: string; bytes: number }][]) {
      const buf = readFileSync(join(DIR, file));
      expect(buf.length, file).toBe(info.bytes);
      expect(createHash("sha256").update(buf).digest("hex"), file).toBe(info.sha256);
    }
  });

  it("have every CSV column in the codebook, in order", () => {
    const all = gunzipSync(readFileSync(join(DIR, "works-all.csv.gz"))).toString("utf8");
    expect(header(all)).toEqual(names("works-all.csv.gz"));
    expect(header(readFileSync(join(DIR, "works-checked.csv"), "utf8"))).toEqual(names("works-all.csv.gz"));
    expect(header(readFileSync(join(DIR, "events.csv"), "utf8"))).toEqual(names("events.csv"));
    expect(header(readFileSync(join(DIR, "timeline.csv"), "utf8"))).toEqual(names("timeline.csv"));
  });

  it("have row counts equal to the manifest and the site stats", { timeout: 60_000 }, () => {
    const all = gunzipSync(readFileSync(join(DIR, "works-all.csv.gz"))).toString("utf8");
    expect(rows(all)).toBe(manifest.works_all);
    expect(rows(readFileSync(join(DIR, "works-checked.csv"), "utf8"))).toBe(manifest.works_checked);
    expect(rows(readFileSync(join(DIR, "events.csv"), "utf8"))).toBe(manifest.event_rows);
    expect(rows(readFileSync(join(DIR, "timeline.csv"), "utf8"))).toBe(manifest.timeline_rows);
    const verified = JSON.parse(readFileSync(join(process.cwd(), "data/live/verified.json"), "utf8"));
    const count = Array.isArray(verified) ? verified.length : Object.keys(verified.works ?? verified).length;
    expect(count).toBe(manifest.works_checked);
    // The dataset and the site must cover the same works.
    const live = JSON.parse(readFileSync(join(process.cwd(), "data/live/stats.json"), "utf8"));
    const siteTotal = live.museums.reduce((sum: number, m: { works_total: number }) => sum + m.works_total, 0);
    expect(manifest.works_all).toBe(siteTotal);
    expect(manifest.works_checked).toBe(live.ai_checked_total);
  });
});

import { MUSEUMS } from "../lib/museums";
import { citation } from "../lib/dataset";

describe("citation names every museum", () => {
  it("lists all museums in MUSEUMS, in the site code and the build script", () => {
    const c = citation(manifest);
    for (const m of MUSEUMS) expect(c).toContain(m.name);
    const py = readFileSync(join(process.cwd(), "scripts", "build-dataset.py"), "utf8");
    for (const m of MUSEUMS) expect(py).toContain(`"${m.name}"`);
    expect(readFileSync(join(DIR, "CODEBOOK.md"), "utf8")).toContain("Minneapolis Institute of Art. Code and data");
  });
});
