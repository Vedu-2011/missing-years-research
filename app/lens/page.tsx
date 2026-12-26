import type { Metadata } from "next";
import Link from "next/link";
import { GapNote } from "@/components/GapNote";
import { getMuseum } from "@/lib/museums";
import { readLensData } from "./coverage";

export const metadata: Metadata = {
  title: "The lens: Missing Years on museum pages",
  description: "A Chrome extension that shows the 1933–1945 ownership record right on a museum's own artwork page.",
  alternates: { canonical: "/lens" },
};

const ZIP = "/lens/missing-years-lens.zip";
const fmt = (n: number): string => n.toLocaleString("en-US");

export default function LensPage() {
  const data = readLensData();
  const checked = data.museums.reduce((s, m) => s + m.checked, 0);
  return (
    <div className="pt-8 sm:pt-12 space-y-14">
      <header className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:items-center">
        <div className="space-y-4 max-w-2xl">
          <p className="font-semibold uppercase tracking-wide text-accent text-sm">Chrome extension</p>
          <h1 className="font-serif text-4xl leading-tight sm:text-6xl">See the missing years on the museum&apos;s own page</h1>
          <p className="text-lg">
            Open an artwork on the Art Institute of Chicago, Cleveland Museum of Art or National Gallery of Art website. A small
            panel shows who the museum records as owning it from 1933 to 1945, with one line copied word for word from the
            museum&apos;s history.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a href={ZIP} download className="rounded-full bg-accent px-6 py-3 font-semibold text-paper shadow-soft">
              Download the extension (.zip)
            </a>
            <a href="#install" className="rounded-full bg-paper-deep px-6 py-3 font-semibold">How to install</a>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- static screenshot from the extension test */}
        <img
          src="/lens/lens-panel.png"
          alt="The Missing Years panel: the label Gap between named owners, a 1933 to 1945 year strip with 11 hatched years, the museum's line, the gap note and a link to the full record."
          className="mx-auto w-full max-w-sm rounded-2xl shadow-soft"
          width={360}
          height={556}
        />
      </header>

      <section aria-labelledby="what" className="space-y-5">
        <h2 id="what" className="font-serif text-3xl">What the panel shows</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["The label", "Fully documented, has a gap, mentions a seizure, or can't tell. The same label the work's page on this site shows."],
            ["The years", "A strip for 1933 to 1945. Hatched years have no owner on record."],
            ["The museum's words", "A seizure sentence, or the line of the history nearest to those years. Copied, never rewritten."],
            ["The full record", "A link to the work's page here, with the museum's whole text and a draft question for the museum."],
          ].map(([h, p]) => (
            <li key={h} className="rounded-lg bg-card p-5 shadow-soft">
              <h3 className="font-semibold text-lg">{h}</h3>
              <p className="mt-1 text-ink-soft">{p}</p>
            </li>
          ))}
        </ul>
        <GapNote />
      </section>

      <section aria-labelledby="cover" className="space-y-4">
        <h2 id="cover" className="font-serif text-3xl">Which works it knows</h2>
        <p className="text-lg max-w-3xl">
          It carries the AI-checked labels for {fmt(checked)} works. For works the AI has not read yet, it says so and shows no guess.
        </p>
        <div className="overflow-x-auto rounded-lg bg-card shadow-soft">
          <table className="w-full text-left tabular-nums">
            <thead className="bg-paper-deep">
              <tr>
                <th scope="col" className="px-3 py-3 sm:px-4">Museum</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-4">AI-checked</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-4">Gap</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-4">Not yet</th>
              </tr>
            </thead>
            <tbody>
              {data.museums.map((m, i) => (
                <tr key={m.museum} className={i % 2 ? "bg-paper/60" : ""}>
                  <th scope="row" className="px-3 py-3 font-medium sm:px-4">
                    <span className="sm:hidden">{getMuseum(m.museum)?.shortName ?? m.museum}</span>
                    <span className="hidden sm:inline">{getMuseum(m.museum)?.name ?? m.museum}</span>
                  </th>
                  <td className="px-3 py-3 text-right sm:px-4">{fmt(m.checked)}</td>
                  <td className="px-3 py-3 text-right sm:px-4">{fmt(m.gaps)}</td>
                  <td className="px-3 py-3 text-right sm:px-4">{fmt(m.unchecked)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-ink-soft">
          AI-checked: labels the AI read and checked. Gap: labelled &ldquo;Has a gap&rdquo;. Not yet: in my data, not read by the AI yet.
          Counted from the files inside the extension. Museum open data pulled {data.dataPulled}, labels read {data.labelsRead}.
        </p>
      </section>

      <section aria-labelledby="install" className="space-y-5 scroll-mt-24">
        <h2 id="install" className="font-serif text-3xl">Install it in Chrome (about a minute)</h2>
        <ol className="space-y-3 text-lg max-w-3xl list-decimal pl-6">
          <li>
            <a className="underline" href={ZIP} download>Download the .zip</a> and unzip it. You get a folder named{" "}
            <code className="rounded bg-paper-deep px-1.5">missing-years-lens</code>.
          </li>
          <li>
            Open <code className="rounded bg-paper-deep px-1.5">chrome://extensions</code> in the address bar.
          </li>
          <li>Turn on <strong>Developer mode</strong> (top right corner).</li>
          <li>Click <strong>Load unpacked</strong> and choose the <code className="rounded bg-paper-deep px-1.5">missing-years-lens</code> folder.</li>
          <li>Open any artwork page on one of the three museum sites. The panel appears in the bottom corner. <strong>Hide</strong> folds it away.</li>
        </ol>
        <p className="text-ink-soft max-w-3xl">
          It is not in the Chrome Web Store yet, so Chrome installs it this way.
        </p>
      </section>

      <section aria-labelledby="privacy" className="space-y-3 max-w-3xl">
        <h2 id="privacy" className="font-serif text-3xl">What it reads and sends</h2>
        <ul className="list-disc pl-6 space-y-2 text-lg">
          <li>It reads only the web address of the page, which has the work&apos;s number in it. It does not read the page itself.</li>
          <li>Every label is inside the extension. It makes no network requests and sends nothing anywhere.</li>
          <li>It asks Chrome for no special permissions, and it only runs on artwork pages of those three museums.</li>
        </ul>
      </section>

      <section aria-labelledby="shots" className="space-y-5">
        <h2 id="shots" className="font-serif text-3xl">More screenshots</h2>
        <p className="text-ink-soft">
          Taken by the automatic test, which loads the real extension on a plain stand-in page for each museum.
        </p>
        <div className="grid gap-6 sm:grid-cols-2">
          {[
            ["/lens/lens-aic-1440.png", "Art Institute of Chicago work: the panel sits in the corner of the museum's page.", 1440, 900],
            ["/lens/lens-cma-1440.png", "Cleveland Museum of Art work: the panel shows Mentions seizure or forced sale and quotes the museum's sentence.", 1440, 900],
            ["/lens/lens-nga-1440.png", "National Gallery of Art work: the panel shows Fully documented with every year from 1933 to 1945 filled.", 1440, 900],
            ["/lens/lens-aic-375.png", "The same panel on a phone-sized window.", 375, 812],
          ].map(([src, alt, w, h]) => (
            <figure key={src as string} className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- static screenshot */}
              <img src={src as string} alt={alt as string} width={w as number} height={h as number} loading="lazy" className="w-full rounded-xl shadow-soft" />
              <figcaption className="text-sm text-ink-soft">{alt}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <p className="text-lg">
        Want the whole picture instead? <Link className="underline" href="/">Search every work</Link> or read{" "}
        <Link className="underline" href="/method">how the labels are made</Link>.
      </p>
    </div>
  );
}
