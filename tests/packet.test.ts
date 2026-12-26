import { describe, expect, it } from "vitest";
import { MUSEUMS } from "../lib/museums.ts";
import { eraSentences, museumPacket, stripFromGapYears, workPacket, type WorkPacketInput } from "../lib/packet/content.ts";
import { PdfPage, buildPdf, textWidth, toWinAnsi, wrapText } from "../lib/packet/pdf.ts";
import { renderPacket, type Block } from "../lib/packet/render.ts";
import { fileName } from "../lib/packet/respond.ts";
import { isSeizureEvent } from "../lib/timeline/label.ts";
import type { ProvEvent } from "../lib/schema/index.ts";

const text = (blocks: Block[]): string =>
  blocks
    .map((b) => ("text" in b ? b.text : b.kind === "bullets" ? b.items.join(" ") : b.kind === "table" ? [...b.head, ...b.rows.flat()].join(" ") : ""))
    .join("\n");

/** Checks that every xref offset points at the start of its object. */
function checkXref(pdf: string): number {
  const at = Number(/startxref\n(\d+)/.exec(pdf)?.[1]);
  expect(pdf.slice(at, at + 4)).toBe("xref");
  const rows = pdf.slice(at).split("\n").slice(3).filter((l) => / n $/.test(l));
  rows.forEach((row, i) => expect(pdf.slice(Number(row.slice(0, 10)), Number(row.slice(0, 10)) + 12)).toMatch(new RegExp(`^${i + 1} 0 obj`)));
  return rows.length;
}

describe("pdf writer", () => {
  it("encodes curly quotes, dashes and accents as WinAnsi and replaces the rest", () => {
    expect(toWinAnsi("\u201cé\u201d \u2013 \u2014")).toBe("\x93é\x94 \x96 \x97");
    expect(toWinAnsi("1933→1945")).toBe("1933->1945");
    expect(toWinAnsi("ł 中")).toBe("? ?");
    expect(toWinAnsi("Ś")).toBe("S");
  });

  it("wraps text inside the width and cuts words longer than a line", () => {
    const lines = wrapText("word ".repeat(80) + "https://example.org/" + "x".repeat(200), "sans", 10, 200);
    expect(lines.length).toBeGreaterThan(5);
    for (const l of lines) expect(textWidth(l, "sans", 10)).toBeLessThanOrEqual(200);
  });

  it("writes a PDF whose cross-reference table points at every object", () => {
    const p = new PdfPage();
    p.text(50, 700, "Hello (world) \\ back", "bold", 12);
    p.hatch(50, 600, 40, 20, [1, 1, 1], [0, 0, 0]);
    const pdf = Buffer.from(buildPdf([p, new PdfPage()], { title: "Test" })).toString("latin1");
    expect(pdf.startsWith("%PDF-1.4")).toBe(true);
    expect(pdf.trimEnd().endsWith("%%EOF")).toBe(true);
    expect(pdf).toContain("(Hello \\(world\\) \\\\ back) Tj");
    expect(pdf).toContain("/Count 2");
    expect(checkXref(pdf)).toBeGreaterThan(6);
  });

  it("makes a safe file name", () => {
    expect(fileName('Vue de "Paris" — été')).toBe("missing-years-vue-de-paris-ete.pdf");
  });
});

const aic = MUSEUMS.find((m) => m.slug === "aic")!;
const rijks = MUSEUMS.find((m) => m.slug === "rijks")!;
const prov = "Sold to A. Dealer, Paris, 1925. Seized by the authorities in 1941; returned 1946. Given to the museum in 1960.";
const ev = (owner: string, from: number, method: ProvEvent["method"], sentence: string): ProvEvent => ({
  owner, place: null, from: { year: from, qualifier: "exact" }, to: { year: null, qualifier: "unknown" }, method, source_sentence: sentence,
});

const base: WorkPacketInput = {
  museum: aic,
  artwork: { museum: "aic", object_id: "1960.1", title: "A Painting", artist: "An Artist", date_made: "1900", place_made: null, url: "https://example.org/1960.1", image_url: null, license: "CC0", provenance_text: prov },
  label: { result: "Has a gap", gap_years: [1933, 1934, 1935, 1940], why: "No record of who owned it in 1933–1935, 1940.", quote: null, how: "two readers that agreed" },
  unverifiedGuess: null,
  strip: stripFromGapYears([1933, 1934, 1935, 1940]),
  events: null,
  droppedEvents: 0,
  nameChecks: [{ list: "Test list", name: "A. Dealer", type: "exact", sentence: "Sold to A. Dealer, Paris, 1925.", url: "https://example.org/list/1" }],
  handCheck: [{ what: "exact", n: 10, right: 9 }],
  showWorkLink: true,
  source: "Art Institute of Chicago open data, pulled 2026-12-17",
  dataDate: "2026-12-19",
  pageUrl: "https://site.test/work/aic/1960.1",
  sample: false,
};

describe("work packet", () => {
  it("has the record, the label and why, the strip, the name check, the contact, a letter and how to cite", () => {
    const p = workPacket(base, isSeizureEvent);
    const t = text(p.blocks);
    expect(t).toContain(prov);
    expect(t).toContain("Label: Has a gap");
    expect(t).toContain("Why: No record of who owned it in 1933–1935, 1940.");
    expect(p.blocks.find((b) => b.kind === "strip")).toBeTruthy();
    expect(t).toContain("A person should check this");
    expect(t).toContain("9 of 10 were right");
    expect(t).toContain("provenance@artic.edu");
    expect(t).toContain("Subject: Question about the ownership history");
    expect(t).toContain("How to cite");
    expect(t).toContain("https://site.test/work/aic/1960.1");
    expect(t).toContain("A gap is not proof of wrongdoing");
  });

  it("without stored events, quotes the record's 1933–45 sentences word for word", () => {
    const t = text(workPacket(base, isSeizureEvent).blocks);
    expect(t).toContain("Seized by the authorities in 1941; returned 1946.");
    expect(t).not.toContain("Sold to A. Dealer, Paris, 1925.\n1.");
    expect(eraSentences(prov)).toEqual(["Seized by the authorities in 1941; returned 1946."]);
    expect(eraSentences("Bought from him, Sept. 5, 1941 [see note]; sold, Paris. Mr. Smith, 1950.")).toEqual(["Bought from him, Sept. 5, 1941 [see note]; sold, Paris."]);
  });

  it("lists events with their sentences and only says seizure when the sentence does", () => {
    const events = [ev("A. Dealer", 1925, "sale", "Sold to A. Dealer, Paris, 1925."), ev("B. Office", 1941, "seizure", "Given to the museum in 1960.")];
    const t = text(workPacket({ ...base, events, droppedEvents: 2 }, isSeizureEvent).blocks);
    expect(t).toContain("1. A. Dealer, 1925. Sale.");
    expect(t).toContain("2. B. Office, 1941. How it changed hands is not stated.");
    expect(t).not.toContain("Seizure, in the museum's own words");
    expect(t).toContain("2 more lines were left out");
  });

  it("says not checked, gives no strip or letter, and offers no email when the museum has none", () => {
    const t = text(workPacket({ ...base, museum: rijks, label: null, strip: null, unverifiedGuess: 'rule guess "Has a gap".' }, isSeizureEvent).blocks);
    expect(t).toContain("Label: not checked by AI yet");
    expect(t).toContain('Unverified: rule guess "Has a gap".');
    expect(t).toContain("so I offer no email");
    expect(t).not.toContain("Subject:");
  });

  it("hides the museum link when the web address could not be checked", () => {
    const t = text(workPacket({ ...base, showWorkLink: false }, isSeizureEvent).blocks);
    expect(t).not.toContain("https://example.org/1960.1");
    expect(t).toContain("Object number 1960.1");
  });

  it("renders to a valid PDF with a footer on every page", () => {
    const long = { ...base, artwork: { ...base.artwork, provenance_text: `${prov} `.repeat(120) } };
    const pdf = Buffer.from(renderPacket(workPacket(long, isSeizureEvent))).toString("latin1");
    const pages = Number(/\/Count (\d+)/.exec(pdf)?.[1]);
    expect(pages).toBeGreaterThan(1);
    expect(pdf.match(/7\.5 Tf[^\n]*\(A gap is not proof of wrongdoing\. It only means/g)?.length).toBe(pages);
    expect(pdf).toContain(`page ${pages} of ${pages}`);
    checkXref(pdf);
  });
});

describe("museum packet", () => {
  const iv = (k: number, n: number) => ({ k, n, pct: Math.round((k / n) * 1000) / 10, lo: 1, hi: 99 });
  it("shows sample results with ranges, the seizure quotes and every gap work", () => {
    const p = museumPacket({
      museum: aic,
      intro: "100 works.",
      sample: { n: 50, population: "I checked 50 works.", rows: [["Fully documented", iv(20, 50)], ["Text too vague to tell", iv(30, 50)]], decidable: iv(5, 20) },
      counts: [["Has a gap", 2]],
      countsNote: "Not a rate.",
      ownList: null,
      seizures: [{ object_id: "9", title: "S", artist: "T", date_made: "1800", quote: "Confiscated in 1938." }],
      gapWorks: [
        { object_id: "1", title: "G1", artist: "X", date_made: "1700", gap_years: [1933, 1934, 1935, 1936, 1937, 1938, 1939, 1940, 1941, 1942, 1943, 1944, 1945], gap_kind: "whole" },
        { object_id: "2", title: "G2", artist: "Y", date_made: "1750", gap_years: [1941, 1942], gap_kind: "between" },
      ],
      source: "Test source.",
      dataDate: "2026-12-19",
      pageUrl: "https://site.test/museum/aic",
      workUrl: (id) => `https://site.test/packet/work/aic/${id}`,
      sample_mode: false,
    });
    const t = text(p.blocks);
    expect(t).toContain("40% (1–99%)");
    expect(t).toContain("All works in the sample 50 100%");
    expect(t).toContain("Among the 20 works whose text lets me decide");
    expect(t).toContain("Confiscated in 1938.");
    expect(t).toContain("Works with a gap (2)");
    expect(t).toContain("No owner recorded for all of 1933–45");
    expect(t).toContain("No record in 1941–1942");
    expect(t).toContain("https://site.test/packet/work/aic/2");
    expect(t).toContain("A gap is not proof of wrongdoing");
    checkXref(Buffer.from(renderPacket(p)).toString("latin1"));
  });
});
