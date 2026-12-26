"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { HistoryBar } from "@/components/HistoryBar";
import { LabelBadge } from "@/components/LabelBadge";
import { ownerColors } from "@/components/palette";
import { YearStrip } from "@/components/YearStrip";
import { MAX_CHARS } from "@/lib/try/parse";
import { runRuleReader } from "@/lib/try/run";
import type { TryExample } from "@/lib/try/examples";

const METHOD_WORDS: Record<string, string> = {
  sale: "bought or sold",
  gift: "gift",
  bequest: "bequest",
  inheritance: "by inheritance",
  seizure: "seizure",
  forced_sale: "forced sale",
  restitution: "returned",
  loan: "loan",
  unknown: "how it changed hands is not said",
};

function dateWords(d: { year: number | null; qualifier: string }): string {
  if (d.year === null) return "no date";
  const q = d.qualifier === "exact" || d.qualifier === "unknown" ? "" : `${d.qualifier} `;
  return `${q}${d.year}`;
}

export function TryReader({ examples }: { examples: TryExample[] }) {
  const [text, setText] = useState("");
  const resultRef = useRef<HTMLElement>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const out = useMemo(() => (submitted === null ? null : runRuleReader(submitted)), [submitted]);
  useEffect(() => {
    if (submitted === null) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultRef.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    resultRef.current?.focus({ preventScroll: true });
  }, [submitted]);
  const colors = useMemo(() => ownerColors(out?.events.map((e) => e.owner) ?? []), [out]);

  return (
    <div className="space-y-8">
      <section className="max-w-3xl space-y-4">
        <label htmlFor="prov" className="block text-lg font-medium">
          Provenance text
        </label>
        <textarea
          id="prov"
          value={text}
          maxLength={MAX_CHARS}
          onChange={(e) => setText(e.target.value)}
          rows={7}
          aria-describedby="prov-count"
          placeholder="Example: Anna Weiss, Vienna, by 1930; sold 1938 to Karl Braun, Berlin; his son, 1950 ..."
          className="w-full rounded-xl bg-card p-4 text-base shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSubmitted(text)}
            className="rounded-full bg-[var(--accent)] px-6 py-3 text-base font-semibold text-white"
          >
            Read this text
          </button>
          <span id="prov-count" className="text-sm text-ink-soft tabular-nums">
            {text.length.toLocaleString("en-US")} of {MAX_CHARS.toLocaleString("en-US")} characters
          </span>
        </div>
        {examples.length > 0 && (
          <div>
            <p className="text-base text-ink-soft">Or try a real museum text:</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {examples.map((ex) => (
                <li key={ex.key}>
                  <button
                    type="button"
                    onClick={() => {
                      setText(ex.text);
                      setSubmitted(ex.text);
                    }}
                    className="rounded-full bg-paper-deep px-4 py-2 text-base hover:bg-card"
                  >
                    {ex.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <div aria-live="polite" role="status" className="sr-only">{out ? `Result: ${out.label.result}. ${out.label.reason}` : ""}</div>
      {out && (
        <section ref={resultRef} tabIndex={-1} aria-labelledby="result" className="space-y-8 scroll-mt-4 outline-none">
          <h2 id="result" className="sr-only">Result</h2>
          <div className="max-w-3xl">
            <LabelBadge result={out.label.result} size="lg" />
            <p className="mt-3 text-xl [overflow-wrap:anywhere]" data-testid="try-reason">{out.label.reason}</p>
            <p className="mt-2 text-base text-ink-soft">
              Rule reader only: a quick check with plain rules, not the museum&apos;s verdict. The published labels used two readers
              (an AI and a rule-based one) that had to agree, so this can differ from them. It can misread a line, so check the sentences it used and skipped below. It assumes the last owner
              still holds the work, and it does not compare a seizure with the dates around it.
            </p>
            {out.normalized && <p className="mt-2 text-base">Fancy digits and ligatures were turned into plain ones before reading, so quotes may differ slightly from what you pasted.</p>}
            {out.truncated && <p className="mt-2 text-base">Only the first {MAX_CHARS.toLocaleString("en-US")} characters were read.</p>}
          </div>

          {out.events.length > 0 && (
            <div className="max-w-4xl">
              <p className="mb-2 text-base text-ink-soft">The whole recorded history, with 1933–45 framed:</p>
              <HistoryBar events={out.events} colors={colors} today={new Date().getFullYear()} />
            </div>
          )}

          <div className="max-w-4xl">
            <YearStrip years={out.timeline.years} colors={colors} />
          </div>

          <div className="max-w-3xl space-y-3">
            <h3 className="font-serif text-2xl">Sentences I used ({out.events.length})</h3>
            {out.events.length === 0 && <p className="text-base">None. I found no owner in this text.</p>}
            <ul className="space-y-3">
              {out.events.map((e, i) => (
                <li key={i} className="rounded-xl bg-card p-4 shadow-soft">
                  <blockquote className="m-0 text-base [overflow-wrap:anywhere]">&ldquo;{e.source_sentence}&rdquo;</blockquote>
                  <p className="mt-2 text-sm text-ink-soft [overflow-wrap:anywhere]">
                    Owner read: <strong className="font-semibold text-ink">{e.owner}</strong> · {e.from.year === null ? "no start date" : /^(by|before|after|circa)/.test(dateWords(e.from)) ? dateWords(e.from) : `from ${dateWords(e.from)}`}
                    {e.to.year !== null ? ` to ${dateWords(e.to)}` : ""} · {METHOD_WORDS[e.method]}
                  </p>
                </li>
              ))}
            </ul>
            {out.skipped.length > 0 && (
              <details className="text-base" open>
                <summary className="cursor-pointer font-medium">Sentences I skipped ({out.skipped.length})</summary>
                <ul className="mt-2 space-y-2 text-ink-soft [overflow-wrap:anywhere]">
                  {out.skipped.map((s, i) => (
                    <li key={i}>&ldquo;{s}&rdquo;</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
