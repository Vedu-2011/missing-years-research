import type { Metadata } from "next";
import { GapNote } from "@/components/GapNote";
import { PaperView } from "@/components/Paper";
import { readManifest } from "@/lib/dataset";
import { museumNamesText } from "@/lib/museums";
import { liveStats } from "@/lib/live/read";
import { buildPaper } from "@/lib/paper";
import { dataMode, loadValidator } from "@/lib/data/load";

export const metadata: Metadata = { title: "Method" };

const STEPS = [
  {
    title: "1. Read the museum's own words",
    body: "Each museum publishes an ownership history for many works as open data. I only use that text, from " + museumNamesText(true) + ". No scraping, no other sources.",
  },
  {
    title: "2. AI lists who owned it and when",
    body: "An AI model reads the history and writes down each owner, the dates, and how the work changed hands. For every line it must copy the exact sentence it got it from. If that sentence is not found word for word in the museum's text, the line is thrown out.",
  },
  {
    title: "3. Plain code builds the years",
    body: "Code, not AI, decides who held the work in each year from 1933 to 1945. \"By 1938\" means the owner is only known from 1938 on, so earlier years stay empty. \"Around 1936\" makes the nearby years unclear instead of guessing.",
  },
  {
    title: "4. Each work gets one of four labels",
    body: "Fully documented: an owner is named for every year. Has a gap: some years from 1933 to 1945 have no owner on record, either for all of them or between named owners. Mentions seizure or forced sale: the museum's own text says so, and the site quotes it. Can't tell: the dates are too vague or too few.",
  },
];

export default function MethodPage() {
  const live = dataMode() === "live";
  if (live) return <LiveMethod />;
  const validator = loadValidator();
  return (
    <div className="pt-8 sm:pt-12 space-y-12 max-w-3xl">
      <header>
        <h1 className="font-serif text-4xl sm:text-6xl">How it works</h1>
        <p className="mt-4 text-lg text-ink-soft">AI reads. Code decides. Every claim points back to the museum&apos;s own sentence.</p>
      </header>

      <ol className="space-y-6">
        {STEPS.map((s) => (
          <li key={s.title} className="rounded-2xl bg-card p-6 shadow-soft">
            <h2 className="font-serif text-2xl">{s.title}</h2>
            <p className="mt-2 text-lg">{s.body}</p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="check" className="rounded-2xl bg-paper-deep p-6">
        <h2 id="check" className="font-serif text-2xl">How I checked it</h2>
        {validator ? (
          <p className="mt-2 text-lg">
            A second, separate method agreed with the label on{" "}
            <strong className="font-semibold">
              {validator.agreed} of {validator.checked}
            </strong>{" "}
            works ({validator.checked > 0 ? Math.round((validator.agreed / validator.checked) * 100) : 0}%). {validator.method}{" "}
            <span className="text-sm text-ink-soft">Run {validator.run_at}.</span>
          </p>
        ) : (
          <p className="mt-2 text-lg">
            Not run yet (this preview uses sample data). When it runs, this box shows how often a
            second, separate method agreed with each label.
          </p>
        )}
      </section>

      <section aria-labelledby="limits" className="space-y-3">
        <h2 id="limits" className="font-serif text-3xl">What this can&apos;t do</h2>
        <ul className="list-disc space-y-2 pl-6 text-lg">
          <li>It only knows what the museum has published. A gap here may already be solved in the museum&apos;s files.</li>
          <li>It never says a work was looted or stolen unless the museum&apos;s own text says so, and then it quotes it.</li>
          <li>The AI can misread a sentence. That is why every line shows its source sentence, so anyone can check it.</li>
        </ul>
        <GapNote />
      </section>

      <section aria-labelledby="prior" className="space-y-3">
        <h2 id="prior" className="font-serif text-3xl">Work this builds on</h2>
        <p className="text-lg">
          In 2023, researchers published a dataset of ownership events pulled out of the Art Institute of Chicago&apos;s
          provenance texts:{" "}
          <a
            className="underline"
            href="https://fis.leuphana.de/de/datasets/structured-provenance-events-dataset-from-the-art-institute-of-ch/"
          >
            Structured provenance events dataset (Leuphana University)
          </a>
          . Missing Years is new work, but that project showed this kind of text can be read by a machine.
        </p>
      </section>
    </div>
  );
}

function LiveMethod() {
  const paper = buildPaper(liveStats(), readManifest());
  return (
    <div className="pt-8 sm:pt-12 space-y-10 max-w-3xl">
      <header>
        <h1 className="font-serif text-4xl sm:text-6xl">Method</h1>
        <p className="mt-4 text-lg text-ink-soft">
          {paper.title}. Version {paper.version}, {paper.date}. Every number below is read from the data files.
        </p>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-lg">
          <a className="underline" href="/paper.pdf">Download as PDF</a>
          <a className="underline" href="/data">Get the data</a>
          <a className="underline" href="/questions">Open questions</a>
        </p>
      </header>
      <GapNote />
      <PaperView paper={paper} />
    </div>
  );
}
