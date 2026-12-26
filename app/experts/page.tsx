import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "What experts told me",
  description: "Advice I got from people who work on provenance, and what I changed because of it.",
};

/**
 * Kept in step with docs/FEEDBACK.md by hand. A person is named here ONLY when that file says quote permission = yes.
 * Right now nobody is named here. Anyone else gets a role only: no workplace, title, date or project.
 */
interface Advice {
  who: string;
  said: string;
  changed: readonly string[];
}

const ADVICE: readonly Advice[] = [
  {
    who: "A provenance researcher",
    said: "Every name match against a list of known people needs a person to confirm it. Common names and spellings that differ from record to record produce many false matches.",
    changed: [
      "A name match is never shown as a finding. It only says a person should check it.",
      "I publish how often the checks I did by hand agreed with the program, so you can judge how far to trust it.",
      "The second check on each work is described as a careful AI review. It is not described as a person.",
    ],
  },
];

export default function ExpertsPage() {
  return (
    <div className="pt-8 sm:pt-12 space-y-10 max-w-3xl">
      <header className="space-y-3">
        <h1 className="font-serif text-4xl sm:text-6xl">What experts told me</h1>
        <p className="text-lg text-ink-soft">
          I asked people who work on provenance to look at this project. Here is their advice and what I changed. I only use a
          name or a quote when the person has said yes in writing. Advice is not an endorsement of Missing Years.
        </p>
      </header>
      <ol className="space-y-8">
        {ADVICE.map((a, i) => (
          <li key={i} className="rounded-lg bg-card p-5 sm:p-7 shadow-soft space-y-4">
            <h2 className="font-serif text-2xl">{a.who}</h2>
            <p className="text-lg">
              <span className="font-semibold">Advised: </span>
              {a.said}
            </p>
            <div>
              <h3 className="font-semibold text-lg">What I changed</h3>
              <ul className="mt-2 list-disc pl-6 space-y-1 text-lg">
                {a.changed.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      <p className="text-lg">
        See how the checks work on the <Link className="underline" href="/method">Method page</Link>.
      </p>
    </div>
  );
}
