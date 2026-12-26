/**
 * A very small PDF writer: text in the PDF standard fonts, filled boxes and lines. No dependencies.
 * Text is encoded as WinAnsi (the standard fonts' built-in encoding); characters it can't show become "?".
 */

export type FontKey = "sans" | "bold" | "serif" | "italic";
export type Rgb = readonly [number, number, number];

const FONT_NAMES: Record<FontKey, { res: string; base: string }> = {
  sans: { res: "F1", base: "Helvetica" },
  bold: { res: "F2", base: "Helvetica-Bold" },
  serif: { res: "F3", base: "Times-Roman" },
  italic: { res: "F4", base: "Times-Italic" },
};
const FONT_KEYS: readonly FontKey[] = ["sans", "bold", "serif", "italic"];

export const PAGE_WIDTH = 612; // US Letter, in points
export const PAGE_HEIGHT = 792;

/** Unicode characters WinAnsi puts in 0x80–0x9F. Everything in 0xA0–0xFF is the same as Latin-1. */
const WIN_ANSI_EXTRA: Record<number, number> = {
  0x20ac: 0x80, 0x201a: 0x82, 0x0192: 0x83, 0x201e: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02c6: 0x88,
  0x2030: 0x89, 0x0160: 0x8a, 0x2039: 0x8b, 0x0152: 0x8c, 0x017d: 0x8e, 0x2018: 0x91, 0x2019: 0x92, 0x201c: 0x93,
  0x201d: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02dc: 0x98, 0x2122: 0x99, 0x0161: 0x9a, 0x203a: 0x9b,
  0x0153: 0x9c, 0x017e: 0x9e, 0x0178: 0x9f,
};
/** Characters with no WinAnsi code that have a plain stand-in. */
const STAND_INS: Record<string, string> = { "→": "->", "←": "<-", "−": "-", "≈": "~", "‐": "-", "‑": "-", "\u00a0": " ", "\t": " " };

/** One character to one WinAnsi byte (as a char code 0–255). Accents WinAnsi lacks are dropped; anything else is "?". */
function winAnsiChar(ch: string): string {
  const code = ch.codePointAt(0) ?? 63;
  if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)) return ch;
  const extra = WIN_ANSI_EXTRA[code];
  if (extra !== undefined) return String.fromCharCode(extra);
  const standIn = STAND_INS[ch];
  if (standIn !== undefined) return standIn;
  const base = ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (base !== ch && base.length > 0 && [...base].every((c) => c.charCodeAt(0) <= 0x7e)) return base;
  return "?";
}

export function toWinAnsi(text: string): string {
  return Array.from(text.replace(/\r?\n/g, " "), winAnsiChar).join("");
}

function escapePdfString(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/**
 * Approximate advance widths (1/1000 em) for Helvetica. Close enough for line wrapping with a little slack;
 * Times is narrower, so wrapping Times with these widths only leaves a bit more room at line ends.
 */
function charWidth(ch: string): number {
  if (ch === " ") return 278;
  if ("ijl'|".includes(ch)) return 222;
  if ("ft.,:;!I".includes(ch)) return 278;
  if ("r()[]-".includes(ch)) return 333;
  if (ch === '"') return 355;
  if (ch === "m") return 833;
  if (ch === "w") return 722;
  if ("MW".includes(ch)) return 944;
  if (ch === "\u2014") return 1000;
  if (/[A-Z]/.test(ch)) return 722;
  if (/[a-z0-9]/.test(ch)) return 556;
  return 600;
}

export function textWidth(text: string, font: FontKey, size: number): number {
  const bold = font === "bold" ? 1.08 : 1;
  let total = 0;
  for (const ch of text) total += charWidth(ch);
  return (total * bold * size) / 1000;
}

/** Splits text into lines no wider than maxWidth. Words longer than a line (long web addresses) are cut. */
export function wrapText(text: string, font: FontKey, size: number, maxWidth: number): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines: string[] = [];
  let line = "";
  const push = (w: string) => {
    const next = line ? `${line} ${w}` : w;
    if (textWidth(next, font, size) <= maxWidth) {
      line = next;
      return;
    }
    if (line) lines.push(line);
    line = "";
    let rest = w;
    while (textWidth(rest, font, size) > maxWidth) {
      let cut = rest.length - 1;
      while (cut > 1 && textWidth(rest.slice(0, cut), font, size) > maxWidth) cut--;
      lines.push(rest.slice(0, cut));
      rest = rest.slice(cut);
    }
    line = rest;
  };
  words.forEach(push);
  if (line) lines.push(line);
  return lines;
}

const n = (x: number): string => (Math.round(x * 100) / 100).toString();
const color = (c: Rgb): string => c.map((v) => n(v)).join(" ");

/** Drawing commands for one page. y is measured from the bottom of the page, as in PDF. */
export class PdfPage {
  private readonly ops: string[] = [];

  text(x: number, y: number, str: string, font: FontKey, size: number, rgb: Rgb = [0, 0, 0]): void {
    const enc = escapePdfString(toWinAnsi(str));
    this.ops.push(`BT /${FONT_NAMES[font].res} ${n(size)} Tf ${color(rgb)} rg ${n(x)} ${n(y)} Td (${enc}) Tj ET`);
  }

  rect(x: number, y: number, w: number, h: number, rgb: Rgb): void {
    this.ops.push(`${color(rgb)} rg ${n(x)} ${n(y)} ${n(w)} ${n(h)} re f`);
  }

  /** A box filled with diagonal stripes, used for "no owner on record". */
  hatch(x: number, y: number, w: number, h: number, bg: Rgb, stripe: Rgb, gap = 4): void {
    this.rect(x, y, w, h, bg);
    const lines: string[] = [];
    for (let d = -h; d < w; d += gap) lines.push(`${n(x + d)} ${n(y)} m ${n(x + d + h)} ${n(y + h)} l`);
    this.ops.push(`q ${n(x)} ${n(y)} ${n(w)} ${n(h)} re W n ${color(stripe)} RG 1 w ${lines.join(" ")} S Q`);
  }

  content(): string {
    return this.ops.join("\n");
  }
}

export interface PdfInfo {
  title: string;
  author?: string;
}

/** Writes the pages into one PDF file (bytes). */
export function buildPdf(pages: readonly PdfPage[], info: PdfInfo): Uint8Array {
  const objects: string[] = []; // objects[i] is object number i + 1
  const add = (body: string): number => {
    objects.push(body);
    return objects.length;
  };
  const catalogId = add(""); // filled in below
  const pagesId = add("");
  const fontIds = FONT_KEYS.map((k) => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${FONT_NAMES[k].base} /Encoding /WinAnsiEncoding >>`));
  const fontRes = FONT_KEYS.map((k, i) => `/${FONT_NAMES[k].res} ${fontIds[i]} 0 R`).join(" ");
  const pageIds = pages.map((p) => {
    const stream = toWinAnsiStream(p.content());
    const contentId = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    return add(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << ${fontRes} >> >> /Contents ${contentId} 0 R >>`,
    );
  });
  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  const infoId = add(
    `<< /Title (${escapePdfString(toWinAnsi(info.title))}) /Author (${escapePdfString(toWinAnsi(info.author ?? "Missing Years"))}) /Producer (Missing Years) >>`,
  );

  let out = "%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n";
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefAt = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;
  // Every char in `out` is 0–255 (text went through toWinAnsi), so latin1 gives one byte per char and the offsets hold.
  return Uint8Array.from(Buffer.from(out, "latin1"));
}

/** Content streams already hold WinAnsi text; this only guards against a stray wide character. */
function toWinAnsiStream(s: string): string {
  return Array.from(s, (ch) => ((ch.codePointAt(0) ?? 0) > 0xff ? "?" : ch)).join("");
}
