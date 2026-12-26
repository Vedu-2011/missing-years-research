import { afterEach, describe, expect, it } from "vitest";
import { loadDataset } from "../lib/data/load.ts";
import { liveStats, nameChecksFor, verifiedWorks } from "../lib/live/read.ts";
import { MUSEUMS } from "../lib/museums.ts";
import { museumPacketFor, workPacketFor } from "../lib/packet/data.ts";
import { packetIndex } from "../lib/packet/index-list.ts";
import { renderPacket, type Block } from "../lib/packet/render.ts";

const text = (blocks: Block[]): string =>
  blocks.map((b) => ("text" in b ? b.text : b.kind === "table" ? [...b.head, ...b.rows.flat()].join(" ") : "")).join("\n");
const isPdf = (bytes: Uint8Array) => Buffer.from(bytes.slice(0, 8)).toString("latin1") === "%PDF-1.4";

afterEach(() => {
  delete process.env.IA_DATA;
});

describe("packets from sample data", () => {
  it("makes a packet for every sample work and every museum", () => {
    process.env.IA_DATA = "sample";
    for (const w of loadDataset().works) {
      const p = workPacketFor(w.artwork.museum, w.artwork.object_id);
      expect(p, w.artwork.object_id).not.toBeNull();
      expect(text(p!.blocks)).toContain("SAMPLE");
      expect(isPdf(renderPacket(p!))).toBe(true);
    }
    for (const m of MUSEUMS) expect(isPdf(renderPacket(museumPacketFor(m.slug)!))).toBe(true);
  });

  it("returns null for an unknown museum or work", () => {
    process.env.IA_DATA = "sample";
    expect(workPacketFor("nope", "1")).toBeNull();
    expect(workPacketFor("aic", "no-such-work")).toBeNull();
    expect(museumPacketFor("nope")).toBeNull();
  });
});

describe("packets from live data", () => {
  it("a gap work's packet has the computed gap years, its 1933–45 sentences and the data date", () => {
    process.env.IA_DATA = "live";
    const s = liveStats();
    const gap = verifiedWorks().find((w) => w.label.gap_kind === "between")!;
    const a = gap.record.artwork;
    const p = workPacketFor(a.museum, a.object_id)!;
    const t = text(p.blocks);
    expect(t).toContain("Label: Has a gap");
    expect(t).toContain(String(gap.label.gap_years[0]));
    expect(t).toContain(`data dated ${s.generated_at}`);
    expect(t).toContain(a.provenance_text.trim());
    expect(p.blocks.some((b) => b.kind === "strip")).toBe(true);
    expect(isPdf(renderPacket(p))).toBe(true);
  });

  it("a work with a name match lists every match for a person to check", () => {
    process.env.IA_DATA = "live";
    const w = verifiedWorks().find((v) => nameChecksFor(v.record.artwork.museum, v.record.artwork.object_id).length > 0)!;
    const a = w.record.artwork;
    const t = text(workPacketFor(a.museum, a.object_id)!.blocks);
    expect(t).toContain("A person should check this");
    for (const c of nameChecksFor(a.museum, a.object_id)) expect(t).toContain(c.sentence);
  });

  it("each museum packet lists exactly the museum's checked gap works and its sample counts", () => {
    process.env.IA_DATA = "live";
    const s = liveStats();
    for (const m of MUSEUMS) {
      const p = museumPacketFor(m.slug)!;
      const gaps = verifiedWorks().filter((w) => w.record.artwork.museum === m.slug && w.label.result === "Has a gap").length;
      const t = text(p.blocks);
      expect(t).toContain(`Works with a gap (${gaps.toLocaleString("en-US")})`);
      const sm = s.museums.find((x) => x.slug === m.slug)!.sample;
      if (sm) expect(t).toContain(`All works in the sample ${sm.n} 100%`);
      expect(isPdf(renderPacket(p))).toBe(true);
    }
  });

  it("the index lists every museum with its gap-work count", () => {
    process.env.IA_DATA = "live";
    const idx = packetIndex();
    expect(idx.map((e) => e.slug)).toEqual(MUSEUMS.map((m) => m.slug));
    const total = verifiedWorks().filter((w) => w.label.result === "Has a gap").length;
    expect(idx.reduce((a, e) => a + e.gapWorks, 0)).toBe(total);
  });
});
