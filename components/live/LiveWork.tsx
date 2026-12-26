import Link from "next/link";
import { AskMuseum } from "@/components/AskMuseum";
import { GapNote } from "@/components/GapNote";
import { LabelBadge } from "@/components/LabelBadge";
import { GapYearStrip } from "@/components/live/LiveBits";
import { NameChecks } from "@/components/live/NameChecks";
import { liveStats, nameChecksFor, type LiveWork as LiveWorkData } from "@/lib/live/read";
import { UNVERIFIED_WORK_URLS, type Museum } from "@/lib/museums";
import { ERA_YEARS } from "@/lib/schema";
import { labelDetail } from "@/lib/live/seizure";
import { yearRanges } from "@/lib/timeline/label";

const HOW_PLAIN: Record<string, string> = {
  "rule and AI agree": "two readers, an AI and a rule-based one, that agreed",
  "third pass agrees with AI path": "an AI and a rule-based reader that disagreed, then a third pass that sided with the AI",
  "third pass agrees with rule path": "an AI and a rule-based reader that disagreed, then a third pass that sided with the rule-based one",
  "paths disagree and third pass agrees with neither": "an AI, a rule-based reader and a third pass that did not agree, so treat this label as shaky",
};

const NOT_CHECKED_WHY =
  "AI has not read this work's text yet. The only label I have is a free rule-based guess, and that guess is often wrong, so I do not show it as a result.";

export function LiveWorkPage({ work, museum }: { work: LiveWorkData; museum: Museum }) {
  const { artwork } = work.record;
  const v = work.verified;
  const s = liveStats();
  const nameChecks = nameChecksFor(museum.slug, artwork.object_id);
  const showStrip = v && (v.result === "Has a gap" || v.result === "Fully documented");
  return (
    <article className="pt-8 sm:pt-12 space-y-12">
      <header className="max-w-3xl">
        <p className="text-ink-soft">
          <Link href={`/museum/${museum.slug}`} className="underline underline-offset-4">{museum.name}</Link>
        </p>
        <h1 className="mt-2 font-serif text-4xl leading-tight sm:text-6xl">{artwork.title}</h1>
        <p className="mt-3 text-lg text-ink-soft">
          {artwork.artist} · {artwork.date_made}
          {artwork.place_made ? ` · ${artwork.place_made}` : ""}
        </p>
        <div className="mt-5">
          {v ? (
            <>
              <LabelBadge result={v.result} size="lg" detail={labelDetail(v)} />
              <p className="mt-3 text-lg">
                {v.gap_kind === "whole" && "The museum names no owner for any year from 1933 to 1945. Its record for this work picks up after 1945."}
                {v.gap_kind === "between" && `The museum names owners for some of these years but has no record of who owned it in ${yearRanges(v.gap_years)}.`}
                {v.result === "Fully documented" && "The museum's text names an owner for every year from 1933 to 1945."}
                {v.result === "Mentions seizure or forced sale" &&
                  (v.seizure_check === "quoted"
                    ? "The museum's own text mentions a seizure or forced sale. Its sentence is quoted below."
                    : "The AI marked this one for a seizure or forced sale, but no sentence of the museum's text outside square brackets uses a seizure word. Read the full text below and judge for yourself. It is not counted as a seizure mention.")}
                {v.result === "Can't tell" && "The museum's text is too vague about dates to say who owned it in each year."}
              </p>
              <p className="mt-2 text-sm text-ink-soft">Checked by {HOW_PLAIN[v.how] ?? "a second method"} (labels read {s.reader_made}).</p>
            </>
          ) : (
            <>
              <span className="inline-flex items-center rounded-full bg-paper-deep px-4 py-2 text-base font-medium">Not checked by AI yet</span>
              <p className="mt-3 text-lg">{NOT_CHECKED_WHY}</p>
              <p className="mt-2 text-base">
                {work.heldWholeWindow
                  ? "Unverified: the museum's text says it held this work through the whole of 1933–45."
                  : work.ruleGuess ? `Unverified rule guess: ${work.ruleGuess}.` : "There is no guess either."}
              </p>
            </>
          )}
        </div>
      </header>

      {v?.quote && (
        <section aria-labelledby="quote" className="space-y-3 max-w-3xl">
          <h2 id="quote" className="font-serif text-3xl">The museum&apos;s sentence</h2>
          <blockquote className="rounded-lg bg-paper-deep px-5 py-4 font-serif text-xl italic">&ldquo;{v.quote}&rdquo;</blockquote>
          <p className="text-sm text-ink-soft">Copied word for word from the museum&apos;s text below.</p>
        </section>
      )}

      {showStrip && (
        <section aria-labelledby="era" className="space-y-4">
          <h2 id="era" className="font-serif text-3xl">1933 to 1945, year by year</h2>
          <GapYearStrip gapYears={v.gap_years} years={ERA_YEARS} />
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li className="flex items-center gap-2"><span className="inline-block h-3 w-5 rounded-sm bg-[#3f5f7a]" aria-hidden="true" />An owner is named for this year</li>
            <li className="flex items-center gap-2"><span className="hatch-gap inline-block h-3 w-5 rounded-sm" aria-hidden="true" />No owner on record</li>
          </ul>
          <GapNote />
        </section>
      )}

      {nameChecks.length > 0 && <NameChecks checks={nameChecks} handCheck={s.validation.names.hand_check} />}

      <section aria-labelledby="text" className="space-y-4 max-w-3xl">
        <h2 id="text" className="font-serif text-3xl">What the museum wrote</h2>
        <p className="whitespace-pre-line font-serif text-lg">{artwork.provenance_text || "None published."}</p>
        <p className="text-sm">
          {UNVERIFIED_WORK_URLS.has(museum.slug) ? (
            <>{museum.shortName} object number {artwork.object_id} (I could not check this museum&apos;s web address for the work, so there is no link)</>
          ) : (
            <a className="underline" href={artwork.url}>See this work on the museum&apos;s site</a>
          )}{" "}
          · Text license: {artwork.license} · No image shown: my
          data has no open image link for it.
        </p>
        <p className="text-xs text-ink-soft">Source: {museum.name} open data, pulled {s.pulled_at}.</p>
        {!v && <GapNote compact />}
      </section>

      <AskMuseum museum={museum} artwork={artwork} result={v?.result ?? null} gapYears={v?.result === "Has a gap" ? v.gap_years : []} quote={v?.quote ?? null} sample={false} />
    </article>
  );
}
