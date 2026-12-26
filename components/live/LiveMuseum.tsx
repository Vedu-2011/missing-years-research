import Link from "next/link";
import { GapNote } from "@/components/GapNote";
import { LabelBadge } from "@/components/LabelBadge";
import { num, withRange } from "@/lib/format";
import { labelDetail } from "@/lib/live/seizure";
import { builtOnMuseums, ownListText } from "@/lib/live/text";
import { liveStats, verifiedWorks } from "@/lib/live/read";
import type { Interval, MuseumStats } from "@/lib/live/types";
import { getMuseum, UNVERIFIED_WORK_URLS, type Museum } from "@/lib/museums";
import { LABEL_RESULTS } from "@/lib/schema";

type Sample = NonNullable<MuseumStats["sample"]>;

function SampleSection({ m, source }: { m: MuseumStats & { sample: Sample }; source: string }) {
  const sm = m.sample;
  const rows: Array<[string, Interval]> = [
    ["Fully documented", sm.documented],
    ["No owner recorded for all of 1933–45", sm.gap_whole],
    ["Gap between named owners", sm.gap_between],
    ["Mentions seizure or forced sale (a museum sentence outside brackets says so)", sm.seizure],
    ["Mentions seizure — check wording (AI marked it, no such sentence)", sm.seizure_check],
    ["Text too vague to tell", sm.cant_tell],
  ];
  return (
    <section aria-labelledby="sample" className="space-y-4 max-w-3xl">
      <h2 id="sample" className="font-serif text-3xl">What a random sample shows</h2>
      <p className="text-lg">
        I checked {sm.n} works picked at random from the {num(m.other_1500_1945)} made 1500–1945 that the museum does not say it
        held all through 1933–45 ({num(m.held_whole_window)} others are held by the museum through the whole window, by its own text).
      </p>
      <div className="overflow-x-auto rounded-2xl bg-card shadow-soft" tabIndex={0} role="region" aria-label="Sample results">
        <table className="w-full min-w-[28rem] text-left text-sm">
          <caption className="sr-only">Every work in the random sample, counted once</caption>
          <thead className="bg-paper-deep">
            <tr>
              <th scope="col" className="p-3">What the museum&apos;s text lets me say</th>
              <th scope="col" className="p-3 text-right">Works</th>
              <th scope="col" className="p-3 text-right">Share (likely range)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, iv]) => (
              <tr key={label} className="odd:bg-paper/40">
                <th scope="row" className="p-3 font-medium">{label}</th>
                <td className="p-3 text-right tabular-nums">{iv.k}</td>
                <td className="p-3 text-right tabular-nums">{iv.pct}% ({iv.lo}–{iv.hi}%)</td>
              </tr>
            ))}
            <tr className="bg-paper-deep font-semibold">
              <th scope="row" className="p-3">All works in the sample</th>
              <td className="p-3 text-right tabular-nums">{sm.n}</td>
              <td className="p-3 text-right tabular-nums">100%</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-lg">
        <strong className="font-semibold">Among the {sm.decidable_gap.n} works whose text lets me decide</strong> (everything except
        &ldquo;too vague to tell&rdquo;), {sm.decidable_gap.k} have a gap in 1933–45: {withRange(sm.decidable_gap)}. Museums differ a
        lot in how many texts are too vague, so this rate is not a fair way to rank them against each other.
      </p>
      <p className="text-sm text-ink-soft">Source: {source} The sample is small, so the ranges are wide.</p>
      <GapNote compact />
    </section>
  );
}

const shortName = (slug: string): string => getMuseum(slug as never)?.shortName ?? slug;

export function LiveMuseum({ museum }: { museum: Museum }) {
  const s = liveStats();
  const m = s.museums.find((x) => x.slug === museum.slug);
  if (!m) return null;
  const agreement = s.museum_agreement.find((a) => a.slug === museum.slug);
  const ownList = s.own_lists.find((l) => l.slug === museum.slug);
  const mine = verifiedWorks().filter((w) => w.record.artwork.museum === museum.slug);
  const seizure = s.seizure.filter((x) => x.museum === museum.slug);
  const link = (museumSlug: string, id: string) => `/work/${museumSlug}/${encodeURIComponent(id)}`;
  const source = `${museum.name} open data, pulled ${s.pulled_at}. Labels read ${s.reader_made}.`;

  return (
    <div className="pt-8 sm:pt-12 space-y-12">
      <header>
        <p className="text-ink-soft">{museum.city}</p>
        <h1 className="mt-2 font-serif text-4xl sm:text-6xl">{museum.name}</h1>
        <p className="mt-4 text-lg max-w-2xl">
          {num(m.works_total)} European works made before 1946 have a published ownership text: {num(m.made_1500_1945)} made 1500–1945
          and {num(m.made_before_1500)} older objects, counted separately.
        </p>
        <p className="mt-1 text-xs text-ink-soft">Source: {source}</p>
      </header>

      {m.sample ? <SampleSection m={{ ...m, sample: m.sample }} source={source} /> : (
        <section aria-labelledby="sample" className="space-y-4 max-w-3xl">
          <h2 id="sample" className="font-serif text-3xl">Not checked by AI yet</h2>
          <p className="text-lg">
            AI has not read the {num(m.works_total)} {museum.name} texts yet, so I show no rate for this museum. Every work says
            &ldquo;Not checked by AI yet&rdquo; and has no guess. You can still search them and read the museum&apos;s own text.
          </p>
          <p className="text-sm text-ink-soft">Source: {source}</p>
          <GapNote compact />
        </section>
      )}

      {agreement && (
        <p className="max-w-3xl text-base">
          On this museum&apos;s sample the rule parser and the AI gave the same label on {agreement.agree} of {agreement.n} works ({agreement.pct}%); on {builtOnMuseums(s, shortName)} it was {s.method.label_agree_pct}%.
          {agreement.hand_corrected > 0 && ` A second check (a careful AI review, not a person) corrected ${agreement.hand_corrected} labels; the numbers above include those corrections.`}
        </p>
      )}

      {ownList && (
        <section aria-labelledby="own-list" className="space-y-3 max-w-3xl">
          <h2 id="own-list" className="font-serif text-3xl">Compared with the museum&apos;s own list</h2>
          <p className="text-lg">
            {ownList.list_name} has {num(ownList.listed_in_scope)} works in this data ({num(ownList.listed_by_museum)} in all).{" "}
            {ownListText(ownList)}{" "}
            A list entry means the museum researched the work, not that it was taken.
          </p>
        </section>
      )}

      <section aria-labelledby="seizure" className="space-y-4">
        <h2 id="seizure" className="font-serif text-3xl">Where the museum&apos;s own text mentions a seizure or forced sale</h2>
        {seizure.length === 0 ? (
          <p className="text-lg max-w-3xl">None of the works I checked from this museum have a sentence like that. That covers only the works the AI read, not every work in the museum.</p>
        ) : (
          <ul className="space-y-4">
            {seizure.map((x) => (
              <li key={x.object_id} className="rounded-xl bg-card p-5 shadow-soft">
                <Link href={link(x.museum, x.object_id)} className="font-serif text-xl underline underline-offset-4">{x.title}</Link>
                <p className="text-sm text-ink-soft">{x.artist} · {x.date_made}</p>
                <blockquote className="mt-3 rounded-lg bg-paper px-4 py-3 font-serif text-lg italic">&ldquo;{x.quote}&rdquo;</blockquote>
                {x.found_by_word_scan && <p className="mt-2 text-sm text-ink-soft">Found by the word scan, missed by the AI reader. A correction layer added it after a second check of the museum&apos;s sentence.</p>}
                {!UNVERIFIED_WORK_URLS.has(x.museum) && (
                  <p className="mt-2 text-sm"><a className="underline" href={x.url}>The museum&apos;s page for this work</a></p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {s.seizure_check.some((x) => x.museum === museum.slug) && (
        <section aria-labelledby="seizure-check" className="space-y-4">
          <h2 id="seizure-check" className="font-serif text-3xl">Mentions seizure — check wording</h2>
          <p className="text-lg max-w-3xl">
            The AI marked these for a seizure or forced sale, but no sentence of the museum&apos;s text outside square brackets has one of
            the words on the <Link className="underline" href="/method">method page</Link>. They are not in the count above.
          </p>
          <ul className="space-y-2">
            {s.seizure_check.filter((x) => x.museum === museum.slug).map((x) => (
              <li key={x.object_id}><Link href={link(x.museum, x.object_id)} className="underline">{x.title}</Link> · {x.artist}</li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="checked" className="space-y-4">
        <h2 id="checked" className="font-serif text-3xl">Works AI has checked</h2>
        <p className="text-lg max-w-3xl">
          {num(m.checked_by_ai)} of {num(m.works_total)} works have a label that two readers agreed on. I chose some of them (for example
          every work with a seizure word), so these counts are not a rate for the whole museum. The rest say &ldquo;Not checked by AI yet&rdquo;.
        </p>
        {LABEL_RESULTS.map((r) => {
          const list = mine.filter((w) => w.label.result === r);
          if (list.length === 0) return null;
          return (
            <details key={r} className="rounded-xl bg-paper-deep px-5 py-4">
              <summary className="cursor-pointer font-medium">{r}: {num(list.length)}{r === "Has a gap" ? ` (${list.filter((w) => w.label.gap_kind === "whole").length} with no owner recorded for all of 1933–45, ${list.filter((w) => w.label.gap_kind === "between").length} with a gap between named owners)` : ""}</summary>
              <ul className="mt-3 space-y-2">
                {list.map((w) => (
                  <li key={w.record.artwork.object_id}>
                    <Link href={link(museum.slug, w.record.artwork.object_id)} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-card px-4 py-3 shadow-soft">
                      <span>
                        <span className="block font-serif text-lg">{w.record.artwork.title}</span>
                        <span className="block text-sm text-ink-soft">{w.record.artwork.artist} · {w.record.artwork.date_made}</span>
                      </span>
                      <LabelBadge result={w.label.result} detail={labelDetail(w.label)} />
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
        <p className="text-base"><Link className="underline" href="/">Search all {num(m.works_total)} works</Link></p>
      </section>

      <section aria-labelledby="contact" className="rounded-2xl bg-paper-deep p-6">
        <h2 id="contact" className="font-serif text-2xl">Questions for the museum</h2>
        <p className="mt-2">
          {museum.contactEmail ? (
            <>
              {museum.name} publishes this address for questions: <span className="font-medium">{museum.contactEmail}</span> (
              <a className="underline" href={museum.contactSource}>source</a>).
            </>
          ) : (
            <>
              I have not found an address that {museum.name} publishes for provenance questions, so I offer no email. See{" "}
              <a className="underline" href={museum.contactSource}>the museum&apos;s site</a>.
            </>
          )}{" "}
          Data comes from its <a className="underline" href={museum.dataSource}>open data</a>.
        </p>
      </section>
    </div>
  );
}
