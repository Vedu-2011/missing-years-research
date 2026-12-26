import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GapNote } from "@/components/GapNote";
import { LabelBadge } from "@/components/LabelBadge";
import { LiveMuseum } from "@/components/live/LiveMuseum";
import { dataMode, loadDataset, worksFor } from "@/lib/data/load";
import { MUSEUMS, getMuseum } from "@/lib/museums";
import { LABEL_RESULTS } from "@/lib/schema";
import { countLabels } from "@/lib/stats";

interface Params {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return MUSEUMS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  return { title: getMuseum(slug)?.name ?? "Museum not found" };
}

export default async function MuseumPage({ params }: Params) {
  const { slug } = await params;
  const museum = getMuseum(slug);
  if (!museum) notFound();
  if (dataMode() === "live") return <LiveMuseum museum={museum} />;
  const ds = loadDataset();
  const works = worksFor(slug);
  const counts = countLabels(works);
  const source = ds.mode === "sample" ? `Sample data (made up), ${ds.meta.generated_at}` : `${museum.name} open data, read ${ds.meta.generated_at}`;

  return (
    <div className="pt-8 sm:pt-12 space-y-12">
      <header>
        <p className="text-ink-soft">{museum.city}</p>
        <h1 className="mt-2 font-serif text-4xl sm:text-6xl">{museum.name}</h1>
        <p className="mt-4 text-lg max-w-2xl">
          {works.length} {works.length === 1 ? "work" : "works"} in this data, each with a published ownership history.
        </p>
        <p className="mt-1 text-xs text-ink-soft">Source: {source}</p>
      </header>

      <section aria-labelledby="counts">
        <h2 id="counts" className="sr-only">How the works were labelled</h2>
        <ul className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          {LABEL_RESULTS.map((r) => (
            <li key={r} className="rounded-2xl bg-card p-5 shadow-soft">
              <span className="block font-serif text-5xl tabular-nums">{counts[r]}</span>
              <span className="mt-2 block text-sm">{r}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 max-w-3xl">
          <GapNote compact />
        </div>
      </section>

      <section aria-labelledby="list" className="space-y-4">
        <h2 id="list" className="font-serif text-3xl">Works</h2>
        <ul className="space-y-3">
          {works.map((w) => (
            <li key={w.artwork.object_id}>
              <Link
                href={`/work/${slug}/${encodeURIComponent(w.artwork.object_id)}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-card px-5 py-4 shadow-soft hover:-translate-y-0.5 transition-transform"
              >
                <span>
                  <span className="block font-serif text-xl">{w.artwork.title}</span>
                  <span className="block text-sm text-ink-soft">
                    {w.artwork.artist} · {w.artwork.date_made}
                  </span>
                </span>
                <LabelBadge result={w.label.result} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="contact" className="rounded-2xl bg-paper-deep p-6">
        <h2 id="contact" className="font-serif text-2xl">Questions for the museum</h2>
        <p className="mt-2">
          {museum.name} publishes this address for questions:{" "}
          <span className="font-medium">{museum.contactEmail}</span> (
          <a className="underline" href={museum.contactSource}>
            source
          </a>
          ). Data comes from its{" "}
          <a className="underline" href={museum.dataSource}>
            open data
          </a>
          .
        </p>
      </section>
    </div>
  );
}
