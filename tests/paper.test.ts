import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { LiveStats } from "../lib/live/types";
import { buildPaper, paperMarkdown, parseInline } from "../lib/paper";
import type { Manifest } from "../lib/dataset";
import { namesPrivatePerson } from "./private-name";

const stats = LiveStats.parse(JSON.parse(readFileSync(join(process.cwd(), "data/live/stats.json"), "utf8")));
const manifest = JSON.parse(readFileSync(join(process.cwd(), "public/data/manifest.json"), "utf8")) as Manifest;
const md = paperMarkdown(buildPaper(stats, manifest));

describe("paper", () => {
  it("has the nine sections in order", () => {
    expect(buildPaper(stats, manifest).sections.map((s) => s.id)).toEqual([
      "question", "data", "extraction", "timeline", "labels", "validation", "limits", "prior", "reuse",
    ]);
  });
  it("takes its numbers from the stats files", () => {
    expect(md).toContain(`${stats.validation.answer_key.agree} of ${stats.validation.answer_key.n}`);
    expect(md).toContain(`kappa ${stats.method.kappa}`);
    expect(md).toContain(stats.museums[0].sample!.gap_whole.lo + "–" + stats.museums[0].sample!.gap_whole.hi);
    expect(md).toContain(manifest.works_all.toLocaleString("en-US"));
  });
  it("never says looted or stolen as a claim and never names the advisor", () => {
    expect(namesPrivatePerson(md)).toBe(false);
    const claims = md.replace("never says looted or stolen in its own voice", "").replace("does not mean a work was looted", "").replace("such as confiscated, seized, looted,", "").replace("loot, stolen, stole or theft", "");
    expect(claims).not.toMatch(/\b(looted|stolen)\b/i);
  });
  it("parses inline markup", () => {
    expect(parseInline("a **b** [c](u)")).toEqual([
      { k: "text", text: "a " }, { k: "b", text: "b" }, { k: "text", text: " " }, { k: "a", text: "c", href: "u" },
    ]);
  });
});
