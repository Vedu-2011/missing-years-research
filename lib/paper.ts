/**
 * The paper behind /method, docs/PAPER.md and /paper.pdf. One source, three outputs.
 * Every number is read from the stats file and the dataset manifest passed in. Nothing is typed by hand.
 */
import { builtOnMuseums, ownListText } from "./live/text.ts";
import type { LiveStats } from "./live/types.ts";
import type { Manifest } from "./dataset.ts";

export type Block =
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "table"; caption: string; head: string[]; rows: string[][] };
export interface Section { id: string; title: string; blocks: Block[] }
export interface Paper { title: string; subtitle: string; version: string; date: string; sections: Section[] }

const n = (x: number): string => x.toLocaleString("en-US");
const pct = (a: number, b: number): string => `${Math.round((a / b) * 1000) / 10}%`;
const range = (i: { pct: number; lo: number; hi: number }): string => `${i.pct}% (likely range ${i.lo}–${i.hi}%)`;

const MUSEUM_NAME: Record<string, string> = {
  aic: "Art Institute of Chicago",
  cma: "Cleveland Museum of Art",
  nga: "National Gallery of Art",
  rijks: "Rijksmuseum",
  puam: "Princeton University Art Museum",
  mia: "Minneapolis Institute of Art",
};
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

export function buildPaper(s: LiveStats, m: Manifest): Paper {
  const v = s.validation;
  const ak = v.answer_key;
  const sumScope = (k: "with_provenance" | "dated_before_1946" | "in_scope" | "text_mentions_1933_45_year") =>
    s.scope.reduce((a, x) => a + x[k], 0);
  const keyFor = (label: string) => ak.by_label.find((x) => x.label === label);
  const gapKey = keyFor("Has a gap");
  const cmaFlag = s.cma_flags;
  const hc = v.names.hand_check;
  const museumCount = NUMBER_WORDS[s.scope.length] ?? String(s.scope.length);
  const unsampled = s.museums.filter((x) => !x.sample).map((x) => MUSEUM_NAME[x.slug] ?? x.slug);
  const ownListSentences = s.own_lists.filter((l) => l.slug !== "cma").map((l) =>
    `${MUSEUM_NAME[l.slug]}'s own list (${l.list_name}) covers ${n(l.listed_in_scope)} works in this data. ${ownListText(l)}`);
  const scanFinds = s.seizure.filter((x) => x.found_by_word_scan).length;
  const agreementSentences = s.museum_agreement.map((a) => `${MUSEUM_NAME[a.slug]}: ${a.agree} of ${a.n} (${a.pct}%)${a.hand_corrected > 0 ? `, and a second check (a careful AI review, not a person) corrected ${a.hand_corrected} labels (I am not a provenance expert)` : ""}`);

  const sections: Section[] = [
    {
      id: "question",
      title: "1. Question",
      blocks: [
        {
          t: "p",
          text: "Between 1933 and 1945, many European artworks were taken from their owners, sold under pressure or lost track of. Museums now publish the ownership history of each work, called its provenance. **Which European works in the large open collections I read have years between 1933 and 1945 with no published record of who owned them?**",
        },
        {
          t: "p",
          text: "This is a reading question, not an accusation. A gap means a record has not been published. It does not mean a work was looted, and many gaps are just lost paperwork. The point of the list is to tell a provenance researcher where to look first.",
        },
      ],
    },
    {
      id: "data",
      title: "2. Data",
      blocks: [
        {
          t: "p",
          text: `I used the open data of ${museumCount} museums: ${s.scope.map((x) => MUSEUM_NAME[x.slug] ?? x.slug).join(", ")}. All but Princeton publish their records as CC0; the Princeton University Art Museum states no licence in its API documentation, so I used its records as those docs invite for data projects, and its reuse terms are being confirmed with the museum.${unsampled.length > 0 ? ` ${unsampled.join(" and ")} ${unsampled.length === 1 ? "was" : "were"} added last: ${unsampled.length === 1 ? "its works are" : "their works are"} searchable and downloadable, but AI has not read ${unsampled.length === 1 ? "them" : "them"} yet, so there is no label and no rate.` : ""} I pulled them on ${m.museum_data_pulled}. No scraping and no other sources feed the labels.`,
        },
        {
          t: "table",
          caption: "How many works are in scope. In scope means a European work made before 1946 with a published provenance text.",
          head: ["Museum", "Works with a provenance text", "Dated before 1946", "In scope"],
          rows: [
            ...s.scope.map((x) => [MUSEUM_NAME[x.slug] ?? x.slug, n(x.with_provenance), n(x.dated_before_1946), n(x.in_scope)]),
            [`All ${museumCount}`, n(sumScope("with_provenance")), n(sumScope("dated_before_1946")), n(sumScope("in_scope"))],
          ],
        },
        {
          t: "p",
          text: `${n(m.works_all)} works are in the dataset. Of those, ${n(m.works_checked)} have a label that the two readers agreed on, or that a third pass settled (below). The rest have no verified label yet, and the dataset says so in the \`label_status\` field.`,
        },
      ],
    },
    {
      id: "extraction",
      title: "3. Extraction",
      blocks: [
        {
          t: "p",
          text: "Two readers turn the museum's provenance text into a list of events. An event is one owner, when they got the work, when they gave it up, and how it changed hands (sale, gift, bequest, inheritance, seizure, forced sale, restitution, loan or unknown).",
        },
        {
          t: "ul",
          items: [
            "**A rule parser.** Plain code that splits the text into owners and dates by punctuation and keywords. It costs nothing and is fully repeatable.",
            "**An AI model.** Claude reads the same text with a fixed prompt and returns the same kind of events. For every event it must copy the sentence it used. If that sentence is not found word for word in the museum's text, the event is thrown out. A label can therefore never rest on a sentence the museum did not write.",
          ],
        },
        {
          t: "p",
          text: "Dates inside brackets such as \"(died 1925)\" or in citations such as \"exh. cat. (Paris, 1956)\" are not ownership dates. Footnote text at the end of National Gallery records is cut off before either reader sees it.",
        },
      ],
    },
    {
      id: "timeline",
      title: "4. Timeline rules",
      blocks: [
        {
          t: "p",
          text: "The AI never labels a work. Both readers hand their events to the same plain code, which builds a year-by-year table for 1933 to 1945. The only place a vague date turns into numbers is this table of year ranges:",
        },
        {
          t: "table",
          caption: "How a date word becomes a range of years for when an owner started holding the work.",
          head: ["Text says", "Range of possible years"],
          rows: [
            ["1938 (exact)", "1938 only"],
            ["about 1936 (circa)", "1934 to 1938 (two years either side)"],
            ["by 1938", "any year up to 1938"],
            ["before 1938", "any year up to 1937"],
            ["after 1938", "1938 or later"],
            ["no date, or \"the 1930s\"", "any year (unknown)"],
          ],
        },
        {
          t: "p",
          text: "The end of an owner's time is read the same way. If the text gives no end, the owner is assumed to hold the work until the next owner's start. For each year the code then decides:",
        },
        {
          t: "ul",
          items: [
            "**Owned.** One named owner is certain for that year.",
            "**Unclear.** A named owner is possible but not certain, for example because of \"by 1938\" or \"circa\".",
            "**No record.** No owner is possible, or the text itself says the owner is unknown for that stretch. An \"unknown\" in the text beats a named owner.",
          ],
        },
        {
          t: "p",
          text: "A first owner with no start date counts as holding the work from the year it was made only when the text says that owner is the artist or the commissioner. Any other first owner keeps an unknown start, because the text does not say they had it in 1933. The year of a transfer counts for both owners. Years before the work was made are not checked.",
        },
      ],
    },
    {
      id: "labels",
      title: "5. Labels",
      blocks: [
        { t: "p", text: "The first rule that matches wins:" },
        {
          t: "ul",
          items: [
            "**Mentions seizure or forced sale.** An event is marked as a seizure or forced sale, its start could fall in 1933–1945, and a sentence of the museum's own text contains one of these word stems: seiz (seized, seizure), confiscat (confiscated), forced (forced sale), duress, expropriat, aryani (Aryanization), requisition, plunder, loot, stolen, stole or theft. The sentence must be outside square brackets: text in [ ] is a citation or note, so a word there does not count. The code, not the AI, checks the word, and the site quotes the sentence. A work the AI marked but whose text has no such sentence is shown apart as \"Mentions seizure — check wording\" and is not counted. The word list is the same one the code uses; \"Nazi\" or \"Gestapo\" alone are not on it. The site never says looted or stolen in its own voice.",
            "**Has a gap.** At least one year from 1933 to 1945 is No record. The label lists those years, and code splits it in two: **no owner recorded for all of 1933–45** (all 13 years are No record, which usually means the museum's record starts after 1945) and **a gap between named owners** (some years have an owner, some do not).",
            "**Can't tell.** Some year is Unclear, the text has no dated events, or the work was made after 1945.",
            "**Fully documented.** Every checked year has a named owner.",
          ],
        },
        {
          t: "p",
          text: "A separate flag, held whole window, marks works whose every owner for 1933–1945 is the museum itself. These are trivially documented, so the headline rates leave them out and count only works that were privately held at the time.",
        },
        {
          t: "p",
          text: `A label counts as checked when the rule parser and the AI give the same label. If they differ, a third AI pass with a different prompt is run (${v.third_pass_run} times in the held-out sets). If it matches one side, that label is used, otherwise the work is Can't tell. The rules were written down before the first AI run and frozen before the held-out run. Two later changes are listed under Limits.`,
        },
      ],
    },
    {
      id: "validation",
      title: "6. Validation",
      blocks: [
        {
          t: "p",
          text: `**Agreement between the two readers.** On ${s.method.heldout_n} random held-out works that I had not used to tune anything, the rule parser and the AI gave the same label on ${s.method.label_agree} (${s.method.label_agree_pct}%, Cohen's kappa ${s.method.kappa}). Across all ${v.heldout_all.n} held-out works it is ${v.heldout_all.agree} of ${v.heldout_all.n} (${v.heldout_all.pct}%). Most works are Can't tell, which both readers agree on easily, so read the percentage with care. On the ${s.method.definite_n} works where at least one reader gave a definite label, they agreed on ${s.method.definite_agree} (${pct(s.method.definite_agree, s.method.definite_n)}).`,
        },
        {
          t: "p",
          text: `**Answer key.** Agreement between two readers can hide a shared mistake, so I also compared the final label with a separate reading. ${ak.what_this_is} I drew ${ak.n} works, ${ak.sampling}`,
        },
        {
          t: "table",
          caption: `The final label against the answer key: ${ak.agree} of ${ak.n} agree (${ak.pct}%, Wilson 95% range ${ak.lo}–${ak.hi}%).`,
          head: ["Label the product gave", "Works drawn", "Key agrees"],
          rows: ak.by_label.map((x) => [x.label, String(x.said), String(x.agrees)]),
        },
        {
          t: "p",
          text: `By museum the key agrees on ${ak.by_museum.map((x) => `${x.museum} ${x.agree} of ${x.n}`).join(", ")}. Where the label was Has a gap and the key agreed, the list of gap years was identical in ${ak.gap_years_identical} of ${ak.gap_years_of} works. This is not a human expert key. It is a blind model reading plus my own adjudication, so it can share blind spots with the pipeline. Because Has a gap works were over-sampled, ${ak.agree} of ${ak.n} is closer to a floor than to a population rate.`,
        },
        {
          t: "p",
          text: `**Known error.** The rule parser can drop the seller in a sentence like "purchased by X from Y", which leaves a hole that is not in the text. This is the cause of the ${(gapKey?.said ?? 0) - (gapKey?.agrees ?? 0)} false Has a gap labels in the ${gapKey?.said ?? 0} the key checked. I did not tune the rules after the run to remove it.`,
        },
        {
          t: "p",
          text: `**Sample rates.** To say how common gaps are, I labelled a random sample of works made 1500–1945 that were not held by the museum through the whole window, and give the range the true rate probably lies in.`,
        },
        {
          t: "table",
          caption: "Every work in each random sample, counted once, so each row adds to 100% (rounding aside). Share of privately held 1500–1945 works with each label (95% range)." + (unsampled.length > 0 ? ` ${unsampled.join(" and ")} ${unsampled.length === 1 ? "has" : "have"} no sample yet.` : ""),
          head: ["Museum", "Sample size", "Fully documented", "No owner recorded for all of 1933–45", "Gap between named owners", "Seizure mention (museum sentence)", "Seizure mark, check wording", "Too vague to tell"],
          rows: s.museums.flatMap((x) =>
            x.sample ? [[MUSEUM_NAME[x.slug] ?? x.slug, `${x.sample.n} of ${n(x.other_1500_1945)}`, range(x.sample.documented), range(x.sample.gap_whole), range(x.sample.gap_between), range(x.sample.seizure), range(x.sample.seizure_check), range(x.sample.cant_tell)]] : [],
          ),
        },
        {
          t: "p",
          text: `**Gap rate among works that can be decided.** Museums differ a lot in how many texts are too vague to read (${s.museums.flatMap((x) => (x.sample ? [`${MUSEUM_NAME[x.slug]} ${x.sample.cant_tell.pct}%`] : [])).join(", ")}), so the rates above are not comparable across museums. Leaving out the Can't tell works, the share with a gap is: ${s.museums.flatMap((x) => (x.sample ? [`${MUSEUM_NAME[x.slug]} ${x.sample.decidable_gap.k} of ${x.sample.decidable_gap.n} (${range(x.sample.decidable_gap)})`] : [])).join("; ")}. Even this is not a ranking: the decidable works are the ones with clearer text, which may differ from the rest.`,
        },
        {
          t: "p",
          text: `**Compared with a museum's own flag.** The Cleveland Museum marks ${n(cmaFlag.listed_in_scope)} works in this data as part of its Nazi-era research. I checked ${n(cmaFlag.ai_checked)} of them: ${cmaFlag.gap_or_seizure} (${pct(cmaFlag.gap_or_seizure, cmaFlag.ai_checked)}, likely range ${cmaFlag.gap_or_seizure_lo}–${cmaFlag.gap_or_seizure_hi}%) show a gap or a seizure mention. Among ${cmaFlag.not_flagged_n} random works that are not flagged, ${cmaFlag.not_flagged_gap_or_seizure} do. The two rates are the same within error, so the flag does not pick out more gaps in the text than random works do. That is expected: a flag means the museum researched the work, not that its text has a gap. ${ownListSentences.join(" ")} ${agreementSentences.length > 0 ? `**Reader agreement on the newer museums** (rule parser vs AI, ${builtOnMuseums(s, (x) => MUSEUM_NAME[x] ?? x)} ${s.method.label_agree_pct}%): ${agreementSentences.join("; ")}. ` : ""}${scanFinds > 0 ? `**Word scan.** A code scan of every Princeton and Mia text for a seizure word outside square brackets found ${scanFinds} works the AI reader had missed; they are counted on their own and marked in the seizure list. ` : ""}The other museums' flags: ${s.other_museum_flags.map((x) => `${x.museum}, ${x.status}`).join("; ")}.`,
        },
        {
          t: "p",
          text: `**Name matches.** Names in the provenance text are compared with two public lists: the Claims Conference and US Holocaust Memorial Museum ERR Project, and the 1946 Art Looting Investigation Unit red flag names (cited as OSS ALIU 1946 Red Flag Names, via the lootedart.com reprint; NARA holds the original). ${n(v.names.works_with_match)} works have at least one match, and only ${v.names.verified_gap_with_match} of the ${v.names.verified_gap_works} verified gap works do. A second check (a careful AI review, not a person) went through random matches. The cleanest number to quote leaves the Rothschild family out, because one family accounts for a large share of all matches: ${hc.map((x) => `${x.right} of ${x.n} right for ${x.what}`).join("; ")}. Initial-only matches are the weakest and are hidden. A match is shown on a work page only as "A person should check this", never as a finding.`,
        },
        {
          t: "p",
          text: `The AI calls were logged at $${v.spend_usd.toFixed(2)} in total. Every answer is cached on disk, so the dataset rebuild spends nothing.`,
        },
      ],
    },
    {
      id: "limits",
      title: "7. Limits",
      blocks: [
        {
          t: "ul",
          items: [
            "It only knows what the museum has published. A gap here may already be solved in the museum's files.",
            "Most works are Can't tell, because the dates are too vague or too few. The labelled works are not a random sample of the collections, so do not read label counts in the dataset as rates. Use the sample table above for rates.",
            "The AI can misread a sentence. Every event keeps its source sentence so a person can check it.",
            "The answer key is AI plus rules, not a human expert key. No provenance researcher has labelled these works. A human-expert answer key is the next step.",
            "The share of Can't tell is large and differs by museum, so gap rates are only comparable among the works the text lets me decide.",
            "Seller dropped by the rule parser (see Validation) can create a false gap.",
            "The seizure label is changed after the held-out run: it is now dated by the start of the act, not by the whole holding span, because the old rule labelled \"confiscated 1598\" as a Nazi-era mention. Held-out data had no seizure labels, so the agreement numbers do not change. This is a post hoc change and I report it as one.",
            "The National Gallery's own Nazi-era list could not be retrieved, because its site refuses automated requests, and I did not work around that.",
            "A gap is not proof of wrongdoing. The dataset makes no claim about who owned a work.",
          ],
        },
      ],
    },
    {
      id: "prior",
      title: "8. Prior work",
      blocks: [
        {
          t: "ul",
          items: [
            `**Structured provenance events from the Art Institute of Chicago (Mariani, 2023).** ${n(s.prior_work.records)} records, CC BY 4.0, doi.org/10.5281/zenodo.15655528. It covers the same museum with a different aim: it structures provenance events, and it does not build year tables or labels. ${n(s.prior_work.covers_in_scope)} of my in-scope AIC works also appear in it. It is a fair point of comparison for the AIC part of this work. The two counts differ because ${n(s.prior_work.records)} is the number of records in that dataset, while ${n(s.prior_work.in_our_aic_set)} of those records still exist in the AIC data I pulled on ${m.museum_data_pulled}; the rest are no longer in AIC's data.`,
            "**A.I. Provenance Assistant (Santa Clara University).** A project that also uses AI to help researchers read provenance. My work differs in that it publishes a full dataset and checks every AI event against the museum's own sentence. I have not compared results with theirs.",
            "**The ERR Project and the Art Looting Investigation Unit lists.** These are the sources for name matching. I use them only to say a person should look, never to say what happened.",
            "**The museums' own provenance research.** Provenance researchers at each museum have worked on these collections for years. This is a way to read their published text faster, not a replacement for their work.",
          ],
        },
      ],
    },
    {
      id: "reuse",
      title: "9. Reuse",
      blocks: [
        {
          t: "p",
          text: `The dataset (version ${m.version}, built ${m.built}) is on the Data page with a codebook, checksums and a citation. The museum text is CC0. The labels, events and timelines are CC BY 4.0. Open questions a study could test are on the Questions page.`,
        },
      ],
    },
  ];

  return {
    title: "Missing Years: reading museum ownership histories for 1933–1945 gaps",
    subtitle: "Method and validation",
    version: m.version,
    date: s.generated_at,
    sections,
  };
}

/** Tiny inline markup: **bold**, *italic*, `code`, [text](url). */
export type Inline = { k: "text" | "b" | "i" | "code"; text: string } | { k: "a"; text: string; href: string };
export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  for (let hit = re.exec(src); hit; hit = re.exec(src)) {
    if (hit.index > last) out.push({ k: "text", text: src.slice(last, hit.index) });
    if (hit[1] !== undefined) out.push({ k: "b", text: hit[1] });
    else if (hit[2] !== undefined) out.push({ k: "i", text: hit[2] });
    else if (hit[3] !== undefined) out.push({ k: "code", text: hit[3] });
    else out.push({ k: "a", text: hit[4]!, href: hit[5]! });
    last = hit.index + hit[0].length;
  }
  if (last < src.length) out.push({ k: "text", text: src.slice(last) });
  return out;
}

const esc = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function inlineHtml(src: string): string {
  return parseInline(src)
    .map((x) => {
      if (x.k === "b") return `<strong>${esc(x.text)}</strong>`;
      if (x.k === "i") return `<em>${esc(x.text)}</em>`;
      if (x.k === "code") return `<code>${esc(x.text)}</code>`;
      if (x.k === "a") return `<a href="${esc(x.href)}">${esc(x.text)}</a>`;
      return esc(x.text);
    })
    .join("");
}

export function paperMarkdown(p: Paper): string {
  const lines: string[] = [`# ${p.title}`, "", `*${p.subtitle}. Version ${p.version}, ${p.date}.*`, ""];
  for (const sec of p.sections) {
    lines.push(`## ${sec.title}`, "");
    for (const b of sec.blocks) {
      if (b.t === "p") lines.push(b.text, "");
      else if (b.t === "ul") lines.push(...b.items.map((i) => `- ${i}`), "");
      else {
        lines.push(`*${b.caption}*`, "", `| ${b.head.join(" | ")} |`, `|${b.head.map(() => " --- ").join("|")}|`);
        lines.push(...b.rows.map((r) => `| ${r.join(" | ")} |`), "");
      }
    }
  }
  return lines.join("\n");
}

export function paperHtml(p: Paper): string {
  const body = p.sections
    .map((sec) => {
      const inner = sec.blocks
        .map((b) => {
          if (b.t === "p") return `<p>${inlineHtml(b.text)}</p>`;
          if (b.t === "ul") return `<ul>${b.items.map((i) => `<li>${inlineHtml(i)}</li>`).join("")}</ul>`;
          return `<table><caption>${inlineHtml(b.caption)}</caption><thead><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${b.rows
            .map((r) => `<tr>${r.map((c) => `<td>${inlineHtml(c)}</td>`).join("")}</tr>`)
            .join("")}</tbody></table>`;
        })
        .join("");
      return `<section><h2>${esc(sec.title)}</h2>${inner}</section>`;
    })
    .join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(p.title)}</title><style>
body{font:11pt/1.5 Georgia,serif;color:#1c1a17;margin:0}
h1{font-size:20pt;margin:0 0 4pt}h2{font-size:14pt;margin:16pt 0 4pt}
.sub{color:#5b564e;margin:0 0 12pt}
p,li{margin:0 0 6pt}ul{padding-left:16pt}
table{border-collapse:collapse;width:100%;margin:6pt 0 10pt;font-size:9.5pt;page-break-inside:avoid}
caption{text-align:left;font-style:italic;margin-bottom:3pt}
th,td{text-align:left;padding:3pt 6pt;background:#f4f0e8}th{background:#e8e1d3}
code{font-size:9.5pt}
</style></head><body><h1>${esc(p.title)}</h1><p class="sub">${esc(p.subtitle)}. Version ${esc(p.version)}, ${esc(p.date)}.</p>${body}</body></html>`;
}
