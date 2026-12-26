import Link from "next/link";
import { WorkSearch, type SearchItem } from "@/components/WorkSearch";
import { GapNote } from "@/components/GapNote";
import { LiveHome } from "@/components/live/LiveHome";
import { dataMode, loadDataset, worksFor, type WorkView } from "@/lib/data/load";
import { MUSEUMS, getMuseum } from "@/lib/museums";
import { ERA_YEARS, UNCLEAR } from "@/lib/schema";
import { withMissingYears } from "@/lib/stats";

function stripCode(w: WorkView): string {
  const vague = w.label.result === "Can't tell";
  return ERA_YEARS.map((y) => {
    const v = w.timeline.years[String(y)];
    if (v === null) return vague ? "u" : "g";
    return v === UNCLEAR ? "u" : "o";
  }).join("");
}

function toItem(w: WorkView): SearchItem {
  return {
    museum: w.artwork.museum,
    museumName: getMuseum(w.artwork.museum)?.name ?? w.artwork.museum,
    id: w.artwork.object_id,
    title: w.artwork.title,
    artist: w.artwork.artist,
    dateMade: w.artwork.date_made,
    result: w.label.result,
    strip: stripCode(w),
  };
}

export default function Home() {
  if (dataMode() === "live") return <LiveHome />;
  const ds = loadDataset();
  const sample = ds.mode === "sample";
  const source = sample ? `Sample data (made up), ${ds.meta.generated_at}` : `Museum open data, read ${ds.meta.generated_at}`;

  return (
    <div className="space-y-16 pt-10 sm:pt-16">
      <section className="max-w-3xl">
        <h1 className="font-serif text-4xl leading-[1.1] sm:text-6xl">
          Museums publish who owned each artwork. Some years between 1933 and 1945 have no owner on record.
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-ink-soft max-w-2xl">
          Those are the years of Nazi rule in Europe. This site reads each museum&apos;s own ownership history, year by
          year, and shows where the record goes quiet.
        </p>
      </section>

      <section aria-labelledby="by-museum">
        <h2 id="by-museum" className="sr-only">By museum</h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {MUSEUMS.map((m) => {
            const works = worksFor(m.slug);
            const missing = withMissingYears(works);
            return (
              <li key={m.slug}>
                <Link href={`/museum/${m.slug}`} className="block h-full rounded-2xl bg-card p-6 shadow-soft hover:-translate-y-0.5 transition-transform">
                  <span className="block font-serif text-6xl tabular-nums">
                    {missing}
                    <span className="text-2xl text-ink-soft"> of {works.length}</span>
                  </span>
                  <span className="mt-3 block text-base">
                    works from the <strong className="font-semibold">{m.name}</strong> have at least one year from
                    1933 to 1945 with no owner on record in this data.
                  </span>
                  <span className="mt-3 block text-xs text-ink-soft">Source: {source}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 max-w-3xl">
          <GapNote compact />
        </div>
      </section>

      <WorkSearch items={ds.works.map(toItem)} />
    </div>
  );
}
