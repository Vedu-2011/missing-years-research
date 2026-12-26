import Link from "next/link";
import { GapNote } from "@/components/GapNote";
import { YearStrip } from "@/components/YearStrip";
import { LabelBadge } from "@/components/LabelBadge";
import { ownerColors } from "@/components/palette";
import { tryExamples } from "@/lib/try/examples";
import { runRuleReader } from "@/lib/try/run";
import { LiveSearch } from "@/components/LiveSearch";
import { num, withRange } from "@/lib/format";
import { heroNumbers } from "@/lib/live/hero";
import { liveStats } from "@/lib/live/read";
import { builtOnMuseums } from "@/lib/live/text";
import { getMuseum } from "@/lib/museums";

const shortName = (slug: string): string => getMuseum(slug as never)?.shortName ?? slug;

export function LiveHome() {
  const s = liveStats();
  const total = s.museums.reduce((a, m) => a + m.works_total, 0);
  const older = s.museums.reduce((a, m) => a + m.made_before_1500, 0);
  const inRange = s.museums.reduce((a, m) => a + m.made_1500_1945, 0);
  const sampled = s.museums.flatMap((m) => (m.sample ? [m.sample.cant_tell] : []));
  const pooledN = sampled.reduce((a, i) => a + i.n, 0);
  const pooledK = sampled.reduce((a, i) => a + i.k, 0);
  const pooled = { n: pooledN, k: pooledK, pct: Math.round((pooledK / pooledN) * 1000) / 10 };
  const hero = heroNumbers(s);
  const unsampled = s.museums.filter((m) => !m.sample).map((m) => getMuseum(m.slug)?.shortName ?? m.slug);
  const lowAgree = s.museum_agreement.filter((a) => a.pct < 90);
  const ex = tryExamples().find((e) => e.key === "gap");
  const out = ex ? runRuleReader(ex.text) : null;
  const example =
    ex && out && out.events.length > 0
      ? { years: out.timeline.years, colors: ownerColors(out.events.map((e) => e.owner)), label: out.label.result, reason: out.label.reason, credit: ex.credit }
      : null;
  return (
    <div className="space-y-16 pt-10 sm:pt-16">
      <section className="grid gap-x-10 gap-y-6 lg:grid-cols-[1.1fr_1fr]" aria-labelledby="home-question">
        <div className="lg:col-start-1">
          <h1 id="home-question" className="font-serif leading-[1.05]">
            <span className="block text-3xl sm:text-5xl">Who owned it in <span className="whitespace-nowrap">1933–45</span>?</span>
            <span className="mt-3 block text-7xl sm:text-9xl tabular-nums">{hero.gap.pct}%</span>
            <span className="mt-2 block text-2xl sm:text-4xl leading-tight">
              of {num(hero.gap.n)} sampled works have no owner on record for some of those years.
            </span>
          </h1>
          <p className="mt-3 text-base text-ink-soft">
            Likely range for these museums: {hero.gap.lo}–{hero.gap.hi}%. The six samples are pooled, so this is not a rate for all works. Another {pooled.pct}% of the samples are too vague to tell. A gap is not proof of wrongdoing.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/try" className="inline-block rounded-full bg-[var(--accent)] px-6 py-3 text-base font-semibold text-white">
              Try a record
            </Link>
            <a href="#search" className="inline-block rounded-full bg-paper-deep px-6 py-3 text-base font-semibold">
              Search an artist
            </a>
          </div>
        </div>
        {example && (
          <figure className="m-0 self-start rounded-2xl bg-card p-5 sm:p-7 shadow-soft lg:col-start-2 lg:self-center" aria-label="One real work, year by year">
            <figcaption className="mb-4 text-base text-ink-soft">One real museum text, read by plain code, year by year:</figcaption>
            <YearStrip years={example.years} colors={example.colors} tall compact />
            <div className="mt-4">
              <LabelBadge result={example.label} size="lg" />
              <p className="mt-2 text-base">{example.reason}</p>
              <p className="mt-1 text-sm text-ink-soft">{example.credit}</p>
            </div>
          </figure>
        )}
      </section>

      <section aria-labelledby="by-museum">
        <h2 id="by-museum" className="sr-only">By museum</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {s.museums.map((m) => {
            const museum = getMuseum(m.slug);
            const sample = m.sample;
            if (!sample) {
              return (
                <li key={m.slug}>
                  <Link href={`/museum/${m.slug}`} className="block h-full rounded-2xl bg-card p-6 shadow-soft hover:-translate-y-0.5 transition-transform">
                    <span className="block font-serif text-3xl leading-tight">Not checked by AI yet</span>
                    <span className="mt-3 block text-base">
                      <strong className="font-semibold">{museum?.name}</strong>: {num(m.works_total)} works are searchable. AI has not read them
                      yet, so there is no rate to show.
                    </span>
                    <span className="mt-3 block text-xs text-ink-soft">Source: {museum?.name} open data, pulled {s.pulled_at}.</span>
                  </Link>
                </li>
              );
            }
            return (
              <li key={m.slug}>
                <Link href={`/museum/${m.slug}`} className="block h-full rounded-2xl bg-card p-6 shadow-soft hover:-translate-y-0.5 transition-transform">
                  <span className="block font-serif text-6xl tabular-nums">{sample.cant_tell.pct}%</span>
                  <span className="mt-3 block text-base">
                    of a random sample of {sample.n} works from the <strong className="font-semibold">{museum?.name}</strong> had
                    text too vague to tell. Likely range for all of them: {sample.cant_tell.lo}–{sample.cant_tell.hi}%.
                  </span>
                  <span className="mt-3 block text-sm">
                    Of the {sample.decidable_gap.n} works whose text lets me decide, {sample.decidable_gap.k} have a gap in 1933–45 (
                    {withRange(sample.decidable_gap)}): {sample.gap_whole.k} with no owner recorded for all of 1933–45 and{" "}
                    {sample.gap_between.k} with a gap between named owners.
                  </span>
                  <span className="mt-3 block text-xs text-ink-soft">
                    Source: {museum?.name} open data, pulled {s.pulled_at}. Sample read {s.reader_made}.
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 max-w-3xl space-y-3">
          <p className="text-base">
            The samples are small, and the share of vague texts differs a lot between museums, so I do not rank the museums
            against each other. {unsampled.length > 0 && `${unsampled.join(" and ")} ${unsampled.length === 1 ? "has" : "have"} no sample yet. `}{lowAgree.length > 0 && `The two readers agreed less often on the ${lowAgree.map((a) => `${getMuseum(a.slug)?.shortName} texts (${a.pct}%)`).join(" and ")} than on ${builtOnMuseums(s, shortName)} (${s.method.label_agree_pct}%); see the method page. `}Each sample is works made 1500–1945 that the
            museum does not say it held all through 1933–45. {num(older)} older objects (made before 1500) stay searchable and
            are counted separately; {num(inRange)} works are made 1500–1945.
          </p>
          <p className="text-base">
            AI has checked {num(s.ai_checked_total)} of {num(total)} works so far. Every other work says &ldquo;Not checked by
            AI yet&rdquo; and shows only an unverified guess.
          </p>
          <p className="text-base">
            {s.seizure.length} works have a museum sentence, outside any citation in square brackets, that mentions a seizure or
            forced sale. Each one is quoted on its museum&apos;s page.{s.seizure.some((x) => x.found_by_word_scan) && ` ${s.seizure.filter((x) => x.found_by_word_scan).length} of them were found by a word scan of the text and missed by the AI reader; they are marked on the museum pages.`}{s.seizure_check.length > 0 && ` ${s.seizure_check.length} more were marked by the AI but have no such sentence; they are listed apart as "check wording" and not counted.`}
          </p>
          <GapNote compact />
        </div>
      </section>

      <LiveSearch />
    </div>
  );
}
