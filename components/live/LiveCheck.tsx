import { num, withRange } from "@/lib/format";
import { getMuseum } from "@/lib/museums";
import { liveStats } from "@/lib/live/read";
import { builtOnMuseums, ownListText } from "@/lib/live/text";

/** "How I checked it" for live data. Every number comes from data/live/stats.json. */
const shortName = (slug: string): string => getMuseum(slug as never)?.shortName ?? slug;

export function LiveCheck() {
  const s = liveStats();
  const m = s.method;
  const museumFlagNotes = s.other_museum_flags.filter((x) => x.status);
  return (
    <section aria-labelledby="check" className="rounded-2xl bg-paper-deep p-6 space-y-4">
      <h2 id="check" className="font-serif text-2xl">How I checked it</h2>
      <p className="text-lg">
        Two separate readers labelled the same {m.heldout_n} random works I had not used to tune anything: a rule parser and an AI
        model. They gave the same label on <strong className="font-semibold">{m.label_agree} of {m.heldout_n}</strong> works ({m.label_agree_pct}%,
        Cohen&apos;s kappa {m.kappa}).
      </p>
      <p className="text-lg">
        <strong className="font-semibold">Read that number with care.</strong> Most works are &ldquo;Can&apos;t tell&rdquo;, which both readers
        agree on easily. On the {m.definite_n} works where at least one reader gave a definite label, they agreed on {m.definite_agree} (
        {Math.round((m.definite_agree / m.definite_n) * 100)}%). {m.note}
      </p>
      <p className="text-lg">
        A label shows as checked only when the AI and the rule parser agreed, or a third AI pass settled it. {num(s.ai_checked_total)} works have
        been checked so far. Every other work says &ldquo;Not checked by AI yet&rdquo; and shows only an unverified guess.
      </p>
      {s.museum_agreement.length > 0 && (
        <p className="text-lg">
          <strong className="font-semibold">Newer museums.</strong>{" "}
          {s.museum_agreement.map((a) => `${getMuseum(a.slug)?.name}: the two readers gave the same label on ${a.agree} of ${a.n} sampled works (${a.pct}%${a.kappa === null ? "" : `, kappa ${a.kappa}`})`).join("; ")}. {builtOnMuseums(s, shortName)} were {m.label_agree_pct}% on {m.heldout_n} held-out works. The readers were built on those museums&apos; texts, so lower agreement is expected on new ones.
        </p>
      )}
      {s.museum_agreement.some((a) => a.hand_corrected > 0) && (
        <p className="text-lg">
          <strong className="font-semibold">Second check.</strong>{" "}
          After the readers ran, a second check (a careful AI review, not a person) went through the gap works and corrected{" "}
          {s.museum_agreement.filter((a) => a.hand_corrected > 0).map((a) => `${a.hand_corrected} ${getMuseum(a.slug)?.shortName} sample ${a.hand_corrected === 1 ? "label" : "labels"}`).join(" and ")}.
          In most cases a gift or bequest year had been read as the year a donor got the work. The numbers on the museum pages include these
          corrections, and the AI&apos;s own first answers are kept in the data as &ldquo;as run&rdquo;. No person has checked these corrections, and I am not a provenance expert, so a curator should
          check them.
        </p>
      )}
      {s.seizure.some((x) => x.found_by_word_scan) && (
        <p className="text-lg">
          <strong className="font-semibold">Word scan.</strong>{" "}
          I also scanned every Princeton and Mia text by code for a seizure word outside square brackets. It found {s.seizure.filter((x) => x.found_by_word_scan).length} works the
          AI reader had missed. They are listed with the other seizure mentions, marked &ldquo;found by the word scan&rdquo;, and counted on their own line.
        </p>
      )}
      {s.own_lists.map((l) => {
        const museum = getMuseum(l.slug);
        return (
          <p key={l.slug} className="text-lg">
            <strong className="font-semibold">Compared with the {museum?.shortName} museum&apos;s own list.</strong> {l.list_name} covers {num(l.listed_in_scope)} works in this data.{" "}
            {ownListText(l)}{" "}
            A list entry means the museum researched the work, not that it was taken.
          </p>
        );
      })}
      {museumFlagNotes.length > 0 && (
        <ul className="list-disc space-y-1 pl-6 text-base">
          {museumFlagNotes.map((x) => (
            <li key={x.museum}>{x.museum}: {x.status}</li>
          ))}
        </ul>
      )}
      <p className="text-sm text-ink-soft">Source: {s.generated_at} import of the museums&apos; open data (pulled {s.pulled_at}) and the label files read {s.reader_made}.</p>
    </section>
  );
}
