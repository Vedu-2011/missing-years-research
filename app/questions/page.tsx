import type { Metadata } from "next";
import { GapNote } from "@/components/GapNote";
import { CONTACT_EMAIL } from "@/lib/dataset";
import { QUESTIONS } from "@/lib/questions";

export const metadata: Metadata = {
  title: "Open questions",
  description: "Questions a study could test with the Missing Years dataset, each with the fields that answer it.",
};

export default function QuestionsPage() {
  return (
    <div className="pt-8 sm:pt-12 space-y-12 max-w-3xl">
      <header className="space-y-4">
        <h1 className="font-serif text-4xl sm:text-6xl">Open questions</h1>
        <p className="text-lg text-ink-soft">
          Things a study could test with this data. Each one names the fields in the <a className="underline" href="/data">dataset</a> that
          answer it. I have not answered them.
        </p>
        <GapNote compact />
      </header>

      <ol className="space-y-6">
        {QUESTIONS.map((q, i) => (
          <li key={q.id} id={q.id} className="rounded-2xl bg-card p-6 shadow-soft scroll-mt-6">
            <h2 className="font-serif text-2xl">{i + 1}. {q.question}</h2>
            <p className="mt-2 text-lg">{q.why}</p>
            <h3 className="mt-4 font-semibold">Fields</h3>
            <ul className="mt-1 list-disc space-y-1 pl-6 text-base">
              {q.fields.map((f) => <li key={f}><code>{f}</code></li>)}
            </ul>
            <h3 className="mt-4 font-semibold">One way to test it</h3>
            <p className="mt-1 text-lg">{q.how}</p>
            <h3 className="mt-4 font-semibold">Be careful</h3>
            <p className="mt-1 text-lg">{q.careful}</p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="work" className="rounded-2xl bg-paper-deep p-6 space-y-3">
        <h2 id="work" className="font-serif text-3xl">Work with this data</h2>
        <p className="text-lg">
          If you do provenance research, teach it or run a collection, I would like to hear what is wrong, what is missing and what you
          would test. I will fix errors you find and credit you.
        </p>
        <p className="text-lg">
          <a className="underline" href={`mailto:${CONTACT_EMAIL}?subject=Missing%20Years%20data`}>{CONTACT_EMAIL}</a>
        </p>
        <p className="text-base text-ink-soft">
          Start with the <a className="underline" href="/method">method</a> and the <a className="underline" href="/data">codebook</a>.
        </p>
      </section>
    </div>
  );
}
