import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskMuseum } from "@/components/AskMuseum";
import { EraStrip } from "@/components/EraStrip";
import { GapNote } from "@/components/GapNote";
import { HistoryBar } from "@/components/HistoryBar";
import { LabelBadge } from "@/components/LabelBadge";
import { initials, ownerColors } from "@/components/palette";
import { LiveWorkPage } from "@/components/live/LiveWork";
import { dataMode, findWork, loadDataset } from "@/lib/data/load";
import { findLiveWork, verifiedWorks } from "@/lib/live/read";
import { getMuseum } from "@/lib/museums";
import { isSeizureEvent } from "@/lib/timeline/label";
import type { EventDate, Method, ProvEvent } from "@/lib/schema";

interface Params {
  params: Promise<{ museum: string; id: string }>;
}

export function generateStaticParams() {
  // Live: only the AI-checked works are built ahead of time; the other ~53,000 render on first visit.
  if (dataMode() === "live") return verifiedWorks().map((w) => ({ museum: w.record.artwork.museum, id: w.record.artwork.object_id }));
  return loadDataset().works.map((w) => ({ museum: w.artwork.museum, id: w.artwork.object_id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { museum, id } = await params;
  const title = dataMode() === "live" ? findLiveWork(museum, safeDecode(id))?.record.artwork.title : findWork(museum, safeDecode(id))?.artwork.title;
  return { title: title ?? "Work not found" };
}

const METHOD_WORDS: Record<Method, string> = {
  sale: "Sale",
  gift: "Gift",
  bequest: "Left in a will",
  inheritance: "Inherited",
  seizure: "Seizure, in the museum's own words",
  forced_sale: "Forced sale, in the museum's own words",
  restitution: "Returned to the owner's family",
  loan: "Loan",
  unknown: "How it changed hands is not stated",
};

/** Only call it a seizure or forced sale when the quoted sentence itself says so. */
function methodWords(ev: ProvEvent): string {
  if ((ev.method === "seizure" || ev.method === "forced_sale") && !isSeizureEvent(ev)) return METHOD_WORDS.unknown;
  return METHOD_WORDS[ev.method];
}

/** Bad %-escapes in a URL should give the 404 page, not a crash. */
function safeDecode(id: string): string {
  try {
    return decodeURIComponent(id);
  } catch {
    return "";
  }
}

function dateWords(d: EventDate): string {
  if (d.year === null) return "date not given";
  const prefix = { exact: "", by: "by ", circa: "around ", before: "before ", after: "after ", unknown: "" }[d.qualifier];
  return `${prefix}${d.year}`;
}

function when(ev: ProvEvent): string {
  const to = ev.to.year === null ? "" : ` → ${dateWords(ev.to)}`;
  return `${dateWords(ev.from)}${to}`;
}

export default async function WorkPage({ params }: Params) {
  const { museum: slug, id } = await params;
  const museum = getMuseum(slug);
  if (dataMode() === "live") {
    const live = findLiveWork(slug, safeDecode(id));
    if (!live || !museum) notFound();
    return <LiveWorkPage work={live} museum={museum} />;
  }
  const work = findWork(slug, safeDecode(id));
  if (!work || !museum) notFound();

  const ds = loadDataset();
  const sample = ds.mode === "sample";
  const { artwork, events, label, timeline } = work;
  const colors = ownerColors(events.map((e) => e.owner));
  const today = Number(ds.meta.generated_at.slice(0, 4));

  return (
    <article className="pt-8 sm:pt-12 space-y-12">
      <header className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] sm:items-end">
        <div>
          <p className="text-ink-soft">
            <Link href={`/museum/${museum.slug}`} className="underline underline-offset-4">
              {museum.name}
            </Link>
          </p>
          <h1 className="mt-2 font-serif text-4xl leading-tight sm:text-6xl">{artwork.title}</h1>
          <p className="mt-3 text-lg text-ink-soft">
            {artwork.artist} · {artwork.date_made}
            {artwork.place_made ? ` · ${artwork.place_made}` : ""}
          </p>
          <div className="mt-5">
            <LabelBadge result={label.result} size="lg" />
            <p className="mt-3 text-lg max-w-2xl">{label.reason}</p>
          </div>
        </div>
        {artwork.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- museum CC0 image, served by the museum
          <img src={artwork.image_url} alt={`${artwork.title} by ${artwork.artist}`} className="w-full rounded-xl shadow-soft" />
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center rounded-xl bg-paper-deep p-6 text-center text-sm text-ink-soft">
            {sample ? "Sample work: no image." : "No open image from the museum."}
          </div>
        )}
      </header>

      <section aria-labelledby="whole" className="space-y-4">
        <h2 id="whole" className="font-serif text-3xl">The whole story</h2>
        <p className="text-ink-soft">Each colored bar is one owner with firm dates. The outlined band is 1933 to 1945.</p>
        <HistoryBar events={events} colors={colors} today={today} />
      </section>

      <section aria-labelledby="era" className="space-y-4">
        <h2 id="era" className="font-serif text-3xl">1933 to 1945, year by year</h2>
        <EraStrip timeline={timeline} colors={colors} size="lg" />
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {[...colors.entries()].map(([owner, c]) => (
            <li key={owner} className="flex items-center gap-2">
              <span className="inline-block h-3 w-5 rounded-sm" style={{ background: c.bg }} aria-hidden="true" />
              <span className="font-semibold tabular-nums">{initials(owner)}</span> {owner}
            </li>
          ))}
          <li className="flex items-center gap-2">
            <span className="hatch-gap inline-block h-3 w-5 rounded-sm" aria-hidden="true" />
            No owner on record
          </li>
          <li className="flex items-center gap-2">
            <span className="hatch-unclear inline-block h-3 w-5 rounded-sm" aria-hidden="true" />
            Dates too vague to say
          </li>
        </ul>
        <GapNote />
      </section>

      <section aria-labelledby="events" className="space-y-4">
        <h2 id="events" className="font-serif text-3xl">What the museum wrote</h2>
        {events.length === 0 ? (
          <p className="text-ink-soft">The museum has not published an ownership history for this work.</p>
        ) : (
          <ol className="space-y-4">
            {events.map((ev, i) => {
              const c = colors.get(ev.owner);
              return (
                <li key={i} className="rounded-xl bg-card p-5 shadow-soft">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="inline-block h-3 w-3 rounded-full" style={{ background: c?.bg }} aria-hidden="true" />
                    <span className="font-serif text-xl">{ev.owner}</span>
                    {ev.place && <span className="text-ink-soft">{ev.place}</span>}
                    <span className="tabular-nums text-ink-soft">{when(ev)}</span>
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">{methodWords(ev)}</p>
                  <blockquote className="mt-3 rounded-lg bg-paper px-4 py-3 font-serif text-lg italic">
                    &ldquo;{ev.source_sentence}&rdquo;
                  </blockquote>
                </li>
              );
            })}
          </ol>
        )}
        {work.droppedEvents > 0 && (
          <p className="text-sm text-ink-soft">
            {work.droppedEvents} more {work.droppedEvents === 1 ? "line was" : "lines were"} left out because the quote could
            not be found word for word in the museum&apos;s text.
          </p>
        )}
        <details className="rounded-xl bg-paper-deep px-5 py-4">
          <summary className="cursor-pointer font-medium">Full text from the museum</summary>
          <p className="mt-3 whitespace-pre-line font-serif text-lg">{artwork.provenance_text || "None published."}</p>
          {!sample && (
            <p className="mt-3 text-sm">
              <a className="underline" href={artwork.url}>
                See this work on the museum&apos;s site
              </a>{" "}
              · Image and text license: {artwork.license}
            </p>
          )}
        </details>
      </section>

      <AskMuseum museum={museum} artwork={artwork} result={label.result} gapYears={label.gap_years} sample={sample} />
    </article>
  );
}
