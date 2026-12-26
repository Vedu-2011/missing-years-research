/** Lays out a packet (a list of blocks) onto US Letter pages and returns PDF bytes. */
import { PAGE_HEIGHT, PAGE_WIDTH, PdfPage, buildPdf, wrapText, type FontKey, type Rgb } from "./pdf.ts";

export type StripState = "named" | "gap" | "unclear";
export interface StripCell {
  year: number;
  state: StripState;
}

export type Block =
  | { kind: "title"; text: string }
  | { kind: "subtitle"; text: string }
  | { kind: "h"; text: string }
  | { kind: "p"; text: string; small?: boolean; bold?: boolean }
  | { kind: "quote"; text: string }
  | { kind: "note"; text: string }
  | { kind: "bullets"; items: string[] }
  | { kind: "strip"; cells: StripCell[] }
  | { kind: "table"; head: string[]; rows: string[][]; widths: number[] };

export interface Packet {
  title: string;
  blocks: Block[];
}

const MARGIN = 54;
const TOP = PAGE_HEIGHT - MARGIN;
const BOTTOM = MARGIN + 28; // room for the footer
const WIDTH = PAGE_WIDTH - 2 * MARGIN;

const INK: Rgb = [0.13, 0.12, 0.11];
const SOFT: Rgb = [0.38, 0.36, 0.33];
const PAPER_DEEP: Rgb = [0.94, 0.92, 0.88];
const GAP_SOFT: Rgb = [0.98, 0.9, 0.82];
const NAMED: Rgb = [0.25, 0.37, 0.48];
const GAP_STRIPE: Rgb = [0.78, 0.42, 0.2];
const UNCLEAR_BG: Rgb = [0.86, 0.85, 0.83];
const ROW_TINT: Rgb = [0.97, 0.96, 0.94];

export const FOOTER_NOTE = "A gap is not proof of wrongdoing. It only means no record of who owned the work in those years has been published.";

class Layout {
  readonly pages: PdfPage[] = [];
  private page!: PdfPage;
  private y = TOP;

  constructor() {
    this.newPage();
  }

  private newPage(): void {
    this.page = new PdfPage();
    this.pages.push(this.page);
    this.y = TOP;
  }

  /** Starts a new page when fewer than `h` points are left. */
  private need(h: number): void {
    if (this.y - h < BOTTOM) this.newPage();
  }

  private lines(text: string, font: FontKey, size: number, rgb: Rgb, indent = 0, width = WIDTH, lead = 1.35): void {
    for (const line of wrapText(text, font, size, width - indent)) {
      this.need(size * lead);
      this.y -= size * lead;
      this.page.text(MARGIN + indent, this.y + size * 0.25, line, font, size, rgb);
    }
  }

  private boxed(text: string, font: FontKey, size: number, bg: Rgb): void {
    const pad = 10;
    const wrapped = wrapText(text, font, size, WIDTH - 2 * pad);
    const lead = size * 1.35;
    // A long box is split across pages; each piece gets its own background.
    let i = 0;
    while (i < wrapped.length) {
      this.need(lead + 2 * pad);
      const fit = Math.max(1, Math.floor((this.y - BOTTOM - 2 * pad) / lead));
      const chunk = wrapped.slice(i, i + fit);
      const h = chunk.length * lead + 2 * pad;
      this.page.rect(MARGIN, this.y - h, WIDTH, h, bg);
      let ty = this.y - pad;
      for (const line of chunk) {
        ty -= lead;
        this.page.text(MARGIN + pad, ty + size * 0.3, line, font, size, INK);
      }
      this.y -= h;
      i += chunk.length;
    }
    this.y -= 6;
  }

  private strip(cells: StripCell[]): void {
    const gap = 3;
    const w = (WIDTH - gap * (cells.length - 1)) / cells.length;
    const h = 22;
    this.need(h + 30);
    this.y -= h;
    cells.forEach((c, i) => {
      const x = MARGIN + i * (w + gap);
      if (c.state === "named") this.page.rect(x, this.y, w, h, NAMED);
      else if (c.state === "gap") this.page.hatch(x, this.y, w, h, GAP_SOFT, GAP_STRIPE);
      else this.page.rect(x, this.y, w, h, UNCLEAR_BG);
      this.page.text(x + 2, this.y - 11, String(c.year), "sans", 7.5, SOFT);
    });
    this.y -= 16;
    const legend: Array<[StripState, string]> = [["named", "An owner is named"], ["gap", "No owner on record"], ["unclear", "Dates too vague to say"]];
    let x = MARGIN;
    this.y -= 12;
    for (const [state, words] of legend.filter(([s]) => cells.some((c) => c.state === s))) {
      if (state === "named") this.page.rect(x, this.y, 14, 8, NAMED);
      else if (state === "gap") this.page.hatch(x, this.y, 14, 8, GAP_SOFT, GAP_STRIPE, 3);
      else this.page.rect(x, this.y, 14, 8, UNCLEAR_BG);
      this.page.text(x + 18, this.y + 1, words, "sans", 8.5, INK);
      x += 30 + words.length * 4.6;
    }
    this.y -= 10;
  }

  private table(head: string[], rows: string[][], widths: number[]): void {
    const total = widths.reduce((a, b) => a + b, 0);
    const cols = widths.map((w) => (w / total) * WIDTH);
    const size = 9;
    const lead = size * 1.3;
    const pad = 5;
    const drawRow = (cells: string[], font: FontKey, bg: Rgb | null) => {
      const wrapped = cells.map((c, i) => wrapText(c, font, size, cols[i] - 2 * pad));
      const h = Math.max(...wrapped.map((l) => l.length), 1) * lead + 2 * pad;
      this.need(h);
      if (bg) this.page.rect(MARGIN, this.y - h, WIDTH, h, bg);
      let x = MARGIN;
      wrapped.forEach((lines, i) => {
        lines.forEach((line, j) => this.page.text(x + pad, this.y - pad - (j + 1) * lead + size * 0.3, line, font, size, INK));
        x += cols[i];
      });
      this.y -= h;
    };
    drawRow(head, "bold", PAPER_DEEP);
    rows.forEach((r, i) => drawRow(r, "sans", i % 2 === 1 ? ROW_TINT : null));
    this.y -= 8;
  }

  add(b: Block): void {
    switch (b.kind) {
      case "title":
        this.lines(b.text, "serif", 24, INK, 0, WIDTH, 1.2);
        this.y -= 4;
        return;
      case "subtitle":
        this.lines(b.text, "sans", 11, SOFT);
        this.y -= 6;
        return;
      case "h":
        this.need(60); // keep a heading with the first lines under it
        this.y -= 10;
        this.lines(b.text, "serif", 15, INK, 0, WIDTH, 1.3);
        this.y -= 3;
        return;
      case "p":
        this.lines(b.text, b.bold ? "bold" : "sans", b.small ? 8.5 : 10, b.small ? SOFT : INK);
        this.y -= 5;
        return;
      case "quote":
        this.boxed(`\u201c${b.text}\u201d`, "italic", 11, PAPER_DEEP);
        return;
      case "note":
        this.boxed(b.text, "sans", 9.5, GAP_SOFT);
        return;
      case "bullets":
        for (const item of b.items) {
          this.need(14);
          this.page.text(MARGIN + 2, this.y - 10 * 1.35 + 2.5, "\u2022", "sans", 10, SOFT);
          this.lines(item, "sans", 10, INK, 14);
          this.y -= 3;
        }
        this.y -= 3;
        return;
      case "strip":
        this.strip(b.cells);
        return;
      case "table":
        this.table(b.head, b.rows, b.widths);
        return;
    }
  }

  footers(title: string): void {
    const total = this.pages.length;
    this.pages.forEach((p, i) => {
      p.text(MARGIN, MARGIN + 6, FOOTER_NOTE, "sans", 7.5, SOFT);
      p.text(MARGIN, MARGIN - 6, `Missing Years research packet · ${title} · page ${i + 1} of ${total}`, "sans", 7.5, SOFT);
    });
  }
}

/** Every block in order, with a footer on every page that says a gap is not proof of wrongdoing. */
export function renderPacket(packet: Packet): Uint8Array {
  const layout = new Layout();
  packet.blocks.forEach((b) => layout.add(b));
  const shortTitle = packet.title.length > 60 ? `${packet.title.slice(0, 57)}...` : packet.title;
  layout.footers(shortTitle);
  return buildPdf(layout.pages, { title: `Missing Years research packet: ${packet.title}` });
}
