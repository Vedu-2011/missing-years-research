import type { NameCheck } from "@/lib/live/types";

interface HandCheck { what: string; n: number; right: number }

/** A name in the museum's text also appears on a public list. Shown as a prompt for a person, never as a finding. */
export function NameChecks({ checks, handCheck }: { checks: NameCheck[]; handCheck: HandCheck[] }) {
  return (
    <section aria-labelledby="names" className="space-y-4 max-w-3xl">
      <h2 id="names" className="font-serif text-3xl">A person should check this</h2>
      <p className="text-lg">
        A name in this work&apos;s history also appears on a public list. A computer matched the spelling, and it can match the wrong
        person. This is not a finding about the work.
      </p>
      <ul className="space-y-4">
        {checks.map((c, i) => (
          <li key={`${c.list}-${c.name}-${i}`} className="rounded-2xl bg-card p-5 shadow-soft space-y-3">
            <p className="text-lg">
              <strong className="font-semibold">{c.name}</strong> is on the list <em>{c.list}</em> ({c.type} match).
            </p>
            <div>
              <p className="text-sm font-semibold">The museum&apos;s sentence</p>
              <blockquote className="mt-1 rounded-lg bg-paper-deep px-4 py-3 font-serif text-lg italic">&ldquo;{c.sentence}&rdquo;</blockquote>
            </div>
            <div>
              <p className="text-sm font-semibold">The list&apos;s entry</p>
              <p className="mt-1 text-base">
                {c.name}, {c.list}.{" "}
                <a className="underline" href={c.url}>Open the entry on the list&apos;s site</a>
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-base text-ink-soft">
        How often these matches are right: A second check (a careful AI review, not a person) went through random matches.{" "}
        {handCheck.map((h) => `${h.right} of ${h.n} were right (${h.what})`).join("; ")}. Matches that only share an initial are the
        weakest and are not shown.
      </p>
    </section>
  );
}
