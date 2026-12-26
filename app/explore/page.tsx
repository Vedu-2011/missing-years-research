import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GapNote } from "@/components/GapNote";
import { Explorer, type MuseumInfo } from "@/components/explore/Explorer";
import { dataMode } from "@/lib/data/load";
import { exploreData } from "@/lib/explore-read";
import { liveStats } from "@/lib/live/read";
import { getMuseum } from "@/lib/museums";

export const metadata: Metadata = {
  title: "Explore",
  description: "Year by year, 1930 to 1950: how many works in each museum's random sample have no owner on record.",
};

export default function ExplorePage() {
  if (dataMode() !== "live") {
    return (
      <div className="pt-8 sm:pt-12 space-y-6 max-w-3xl">
        <h1 className="font-serif text-4xl sm:text-6xl">Explore</h1>
        <p className="text-lg">This page shows the real museum data, so it only works on the live site. Right now the site is running on made-up sample data.</p>
        <Link className="underline" href="/">Back to the works</Link>
      </div>
    );
  }

  const data = exploreData();
  const stats = liveStats();
  const museums: MuseumInfo[] = data.museums.flatMap((m) => {
    const info = getMuseum(m.slug);
    const s = stats.museums.find((x) => x.slug === m.slug)?.sample;
    if (!info || !s) return [];
    return [{ slug: m.slug, name: info.name, shortName: info.shortName, n: s.n, gap: s.gap, cantTell: s.cant_tell, works: m.works }];
  });
  const total = museums.reduce((a, m) => a + m.n, 0);

  return (
    <div className="pt-8 sm:pt-12 space-y-10">
      <header className="space-y-5 max-w-3xl">
        <h1 className="font-serif text-4xl sm:text-6xl">Explore the missing years</h1>
        <p className="text-lg">
          Each row is one museum. Each square is one year. The darker the square, the more of that museum&apos;s works have{" "}
          <strong className="font-semibold">no record of who owned them</strong> that year. Pick a square to see the works.
        </p>
        <ul className="space-y-3 text-base">
          <li>
            <strong className="font-semibold">A gap</strong> means the museum&apos;s published history names nobody for that year. It is
            not proof that anything bad happened. Many gaps are just lost paperwork.
          </li>
          <li>
            <strong className="font-semibold">Can&apos;t tell</strong> means the text is too vague to place owners in years (for
            example, &ldquo;by 1950, a private collection&rdquo;). Those works are counted in each row but never shown as gaps, so the
            real number of gaps could be higher.
          </li>
          <li>
            <strong className="font-semibold">Which works:</strong> a random sample from each museum, {total.toLocaleString("en-US")} works in
            all, made 1500–1945 in Europe, leaving out works the museum says it already owned before 1933. Gaps are only looked for
            from 1933 to 1945; the years before and after are shown for context and are left blank.
          </li>
        </ul>
        <GapNote compact />
      </header>

      <Suspense fallback={<p className="text-ink-soft">Loading the explorer…</p>}>
        <Explorer museums={museums} />
      </Suspense>

      <p className="text-sm text-ink-soft max-w-3xl">
        Source: the museums&apos; own open data, pulled {data.pulled_at}; labels checked by the rule reader and AI and built {data.generated_at}.
        Every square is counted from those files when the site is built. Likely ranges are 95% Wilson intervals. How the labels work:{" "}
        <Link className="underline" href="/method">Method</Link>.
      </p>
    </div>
  );
}
