import type { Metadata } from "next";
import { GapNote } from "@/components/GapNote";
import { num } from "@/lib/format";
import { CONTACT_EMAIL, citation, prettyBytes, readCodebook, readManifest } from "@/lib/dataset";

export const metadata: Metadata = { title: "Data", description: "Download the Missing Years dataset: every work's label, events and 1933–45 timeline, with a codebook." };

export default function DataPage() {
  const m = readManifest();
  const cb = readCodebook();
  const rows: Record<string, string> = {
    "works-all.csv.gz": `${num(m.works_all)} rows`,
    "works-checked.csv": `${num(m.works_checked)} rows`,
    "works-checked.json.gz": `${num(m.works_checked)} works`,
    "events.csv": `${num(m.event_rows)} rows`,
    "timeline.csv": `${num(m.timeline_rows)} rows`,
  };
  const fileNames = Object.keys(cb.files);
  return (
    <div className="pt-8 sm:pt-12 space-y-12 max-w-4xl">
      <header className="space-y-4">
        <h1 className="font-serif text-4xl sm:text-6xl">Data</h1>
        <p className="text-lg text-ink-soft">
          Every work I read, its label, the events behind it and the year-by-year table from 1933 to 1945. Free to use, with a codebook
          and checksums.
        </p>
        <p className="text-base">
          <strong className="font-semibold">Version {m.version}</strong> · built {m.built} · museum data pulled {m.museum_data_pulled} ·{" "}
          {num(m.works_all)} works in scope, {num(m.works_checked)} with a checked label
          ({Object.entries(m.by_museum_checked).map(([k, v]) => `${k} ${num(v)}`).join(", ")}).
          {Object.keys(m.by_museum_all).filter((k) => !(k in m.by_museum_checked)).length > 0 && ` ${Object.keys(m.by_museum_all).filter((k) => !(k in m.by_museum_checked)).join(" and ")} works are included but not checked by AI yet.`}
        </p>
        <GapNote compact />
      </header>

      <section aria-labelledby="downloads" className="space-y-4">
        <h2 id="downloads" className="font-serif text-3xl">Downloads</h2>
        <ul className="space-y-3">
          {fileNames.map((name) => {
            const f = m.files[name];
            return (
              <li key={name} className="rounded-2xl bg-card p-5 shadow-soft">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <a className="font-semibold text-lg underline break-all" href={`/data/${name}`} download>{name}</a>
                  <span className="text-sm text-ink-soft tabular-nums">{rows[name]} · {prettyBytes(f.bytes)}</span>
                </div>
                <p className="mt-2 text-base">{cb.files[name].about}</p>
                <p className="mt-2 text-xs text-ink-soft break-all">SHA-256 {f.sha256}</p>
              </li>
            );
          })}
          <li className="rounded-2xl bg-card p-5 shadow-soft">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <a className="font-semibold text-lg underline" href="/data/CODEBOOK.md" download>CODEBOOK.md</a>
              <span className="text-sm text-ink-soft">{prettyBytes(m.files["CODEBOOK.md"]?.bytes ?? 0)}</span>
            </div>
            <p className="mt-2 text-base">Every field, its allowed values and how it was made (the same text as below), with licences and how to cite.</p>
            <p className="mt-2 text-xs text-ink-soft break-all">SHA-256 {m.files["CODEBOOK.md"]?.sha256}</p>
          </li>
        </ul>
        <p className="text-base">
          <a className="underline" href="/data/SHA256SUMS.txt">SHA256SUMS.txt</a> lists every checksum (check with <code>shasum -a 256 -c SHA256SUMS.txt</code>),{" "}
          <a className="underline" href="/data/manifest.json">manifest.json</a> has the same plus row counts. The files are rebuilt from the data by one script, and the
          same data gives the same bytes.
        </p>
        <p className="text-base">
          Work with a label: <strong className="font-semibold">{num(m.by_label_checked["Can't tell"] ?? 0)}</strong> Can&apos;t tell,{" "}
          <strong className="font-semibold">{num(m.by_label_checked["Fully documented"] ?? 0)}</strong> Fully documented,{" "}
          <strong className="font-semibold">{num(m.by_label_checked["Has a gap"] ?? 0)}</strong> Has a gap ({num(m.by_gap_kind_checked?.whole_window ?? 0)} with no owner recorded for all of 1933–45, {num(m.by_gap_kind_checked?.between_owners ?? 0)} with a gap between named owners),{" "}
          <strong className="font-semibold">{num(m.by_label_checked["Mentions seizure or forced sale"] ?? 0)}</strong> Mentions seizure or forced sale. The other{" "}
          {num(m.works_all - m.works_checked)} works have only a rule-parser guess, marked unverified. That guess over-counts gaps, so please do not
          count it as a result. The checked works are not a random sample (they include every Cleveland work the museum flags, and the
          reader&apos;s samples); use the sample estimates in the paper for rates.
        </p>
      </section>

      <section aria-labelledby="codebook" className="space-y-6">
        <h2 id="codebook" className="font-serif text-3xl">Codebook</h2>
        {fileNames.map((name) => {
          const fields = cb.files[name].fields.length > 0 ? cb.files[name].fields : name === "works-checked.csv" ? cb.files["works-all.csv.gz"].fields : [];
          return (
            <div key={name} className="space-y-3">
              <h3 className="font-semibold text-xl break-all">{name}</h3>
              <p className="text-base">{cb.files[name].about}</p>
              {fields.length > 0 && (
                <div className="overflow-x-auto rounded-2xl bg-card shadow-soft" tabIndex={0} role="region" aria-label={`Fields of ${name}`}>
                  <table className="w-full min-w-[40rem] text-left text-sm">
                    <caption className="sr-only">Fields of {name}</caption>
                    <thead className="bg-paper-deep">
                      <tr>
                        <th scope="col" className="p-3">Field</th>
                        <th scope="col" className="p-3">Type</th>
                        <th scope="col" className="p-3">Allowed values</th>
                        <th scope="col" className="p-3">Meaning and how it was made</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fields.map((f) => (
                        <tr key={f.name} className="align-top odd:bg-paper/40">
                          <th scope="row" className="p-3 font-mono text-xs font-semibold">{f.name}</th>
                          <td className="p-3">{f.type}</td>
                          <td className="p-3">{f.values || "any"}</td>
                          <td className="p-3">{f.meaning} <span className="text-ink-soft">Made by: {f.made_by}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section aria-labelledby="licence" className="space-y-3">
        <h2 id="licence" className="font-serif text-3xl">Licence and credit</h2>
        <ul className="list-disc space-y-2 pl-6 text-base">
          <li>
            <strong className="font-semibold">Museum text, titles, artist names:</strong> CC0 open data from the{" "}
            <a className="underline" href="https://www.artic.edu/open-access">Art Institute of Chicago</a>, the{" "}
            <a className="underline" href="https://github.com/ClevelandMuseumArt/openaccess">Cleveland Museum of Art</a> and the{" "}
            <a className="underline" href="https://github.com/NationalGalleryOfArt/opendata">National Gallery of Art</a> and the{" "}
            <a className="underline" href="https://data.rijksmuseum.nl/policy/">Rijksmuseum</a> and the{" "}
            <a className="underline" href="https://github.com/artsmia/collection">Minneapolis Institute of Art</a>. The{" "}
            <a className="underline" href="https://github.com/Princeton-University-Art-Museum/puam-api-docs">Princeton University Art Museum</a> states no
            licence in its API docs; I use its records as those docs invite for data projects, and I am confirming reuse with the museum. Please credit the museums.
            NGA also asks for a citation, no use of its logo, and no suggestion that it endorses your work. Its data is provided as is.
          </li>
          <li>
            <strong className="font-semibold">Labels, events, timelines, codebook:</strong>{" "}
            <a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Reuse freely and credit the project.
          </li>
          <li>
            <strong className="font-semibold">Name checks</strong> use two public lists: the{" "}
            <a className="underline" href="https://errproject.org/jeudepaume/">ERR Project owner list</a> and the 1946 OSS Art Looting Investigation Unit
            red-flag names (a{" "}
            <a className="underline" href="https://www.openartdata.org/p/red-flag-names-from-art-looting.html">reprint</a>, CC BY). Being on a list is not proof about a person or a work.
          </li>
          <li>
            <strong className="font-semibold">Prior work:</strong> Mariani, F. (2023), Structured Provenance Events Dataset from the Art Institute of Chicago,{" "}
            <a className="underline" href="https://doi.org/10.5281/zenodo.15655528">doi 10.5281/zenodo.15655528</a> (CC BY 4.0). Not copied into this dataset.
          </li>
        </ul>
      </section>

      <section aria-labelledby="cite" className="space-y-3">
        <h2 id="cite" className="font-serif text-3xl">How to cite</h2>
        <blockquote className="rounded-2xl bg-paper-deep p-5 text-base select-all">{citation(m)}</blockquote>
        <p className="text-base">
          Found a mistake or want to check a label against your own records? Please tell me:{" "}
          <a className="underline" href={`mailto:${CONTACT_EMAIL}?subject=Missing%20Years%20data`}>{CONTACT_EMAIL}</a>. See also{" "}
          <a className="underline" href="/questions">open questions a study could test</a>.
        </p>
      </section>
    </div>
  );
}
