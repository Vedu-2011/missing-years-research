import { yearRanges } from "../timeline/label.ts";

export interface InquiryInput {
  museumName: string;
  contactEmail: string | null;
  title: string;
  artist: string;
  objectId: string;
  url: string;
  provenanceText: string;
  result: "Has a gap" | "Can't tell";
  gapYears: readonly number[];
  quote: string | null;
}

export interface Inquiry {
  to: string | null;
  subject: string;
  body: string;
}

const MAX_QUOTED_CHARS = 700;
/** Some mail apps drop mailto links longer than this; the message can still be copied. */
const MAX_MAILTO_CHARS = 1800;
const ERA_YEAR = /\b19(3[3-9]|4[0-5])\b/;

/** Sentences of the museum's own text that mention a year from 1933 to 1945; otherwise the first two. Word for word. */
export function quotedLines(text: string): string[] {
  const sentences = text.split(/(?<=[.;])\s+/).map((s) => s.trim()).filter((s) => s.length > 0);
  const inEra = sentences.filter((s) => ERA_YEAR.test(s));
  const picked = inEra.length > 0 ? inEra : sentences.slice(0, 2);
  const out: string[] = [];
  let used = 0;
  for (const s of picked) {
    if (used + s.length > MAX_QUOTED_CHARS) break;
    out.push(s);
    used += s.length + 1;
  }
  return out;
}

export function buildInquiry(i: InquiryInput): Inquiry {
  const lines = quotedLines(i.provenanceText);
  if (i.quote && !lines.includes(i.quote) && i.quote.length <= MAX_QUOTED_CHARS) lines.push(i.quote);
  const ask =
    i.result === "Has a gap"
      ? `Reading it, I could not find a record of who owned the work in ${yearRanges(i.gapYears)}. Is there more information about those years, or is research on this work still going on?`
      : "Reading it, the dates are too vague for me to tell who owned the work in each year from 1933 to 1945. Could you tell me whether the ownership history for those years has been researched further?";
  const body = [
    "Hello,",
    "",
    `I was reading the published ownership history of "${i.title}" by ${i.artist} (object ${i.objectId}) at ${i.museumName}:`,
    i.url,
    "",
    i.provenanceText.trim() === "" ? "The record has no published text." : lines.length > 0 ? "The record says:" : "The record is long, so I am not quoting it here; the link above has all of it.",
    ...lines.map((l) => `  "${l}"`),
    "",
    ask,
    "",
    "I know a gap in a record is not proof that anything went wrong. I am only asking.",
    "",
    "Thank you for your time.",
  ].join("\n");
  return { to: i.contactEmail, subject: `Question about the ownership history of "${i.title}" (${i.objectId})`, body };
}

/** mail apps expect CRLF line breaks in mailto bodies. Null when the museum has no published address. */
export function mailtoLink(q: Inquiry): string | null {
  if (!q.to) return null;
  const link = `mailto:${q.to}?subject=${encodeURIComponent(q.subject)}&body=${encodeURIComponent(q.body.replace(/\n/g, "\r\n"))}`;
  return link.length <= MAX_MAILTO_CHARS ? link : null;
}
