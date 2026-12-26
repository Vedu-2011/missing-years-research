"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import type { LabelResult } from "@/lib/schema";

export interface SearchItem {
  museum: string;
  museumName: string;
  id: string;
  title: string;
  artist: string;
  dateMade: string;
  result: LabelResult;
  /** 13 entries for 1933–1945: "o" owner known, "g" gap, "u" unclear */
  strip: string;
}

const CELL: Record<string, string> = { o: "bg-[#3f5f7a]", g: "hatch-gap", u: "hatch-unclear" };
const FILTERS: Array<LabelResult | "All"> = ["All", "Has a gap", "Mentions seizure or forced sale", "Can't tell", "Fully documented"];
const MAX_SHOWN = 60;

export function WorkSearch({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<LabelResult | "All">("All");
  const inputId = useId();

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (it) =>
        (filter === "All" || it.result === filter) &&
        (q === "" || `${it.title} ${it.artist} ${it.museumName}`.toLowerCase().includes(q)),
    );
  }, [items, query, filter]);

  return (
    <section aria-labelledby={`${inputId}-h`}>
      <h2 id={`${inputId}-h`} className="font-serif text-3xl sm:text-4xl">Look up a work</h2>
      <label htmlFor={inputId} className="mt-4 block text-ink-soft">
        Search by title, artist or museum
      </label>
      <input
        id={inputId}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="e.g. harbor, Moran, Cleveland"
        className="mt-2 w-full rounded-xl bg-card px-4 py-3 text-lg shadow-soft outline-none focus-visible:shadow-[0_0_0_3px_var(--accent)]"
      />
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Show only">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-sm ${filter === f ? "bg-ink text-paper" : "bg-paper-deep text-ink"}`}
          >
            {f}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-ink-soft" aria-live="polite">
        {shown.length} {shown.length === 1 ? "work" : "works"}
        {shown.length > MAX_SHOWN ? ` (first ${MAX_SHOWN} shown)` : ""}
      </p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {shown.slice(0, MAX_SHOWN).map((it) => (
          <li key={`${it.museum}-${it.id}`}>
            <Link
              href={`/work/${it.museum}/${encodeURIComponent(it.id)}`}
              className="block rounded-xl bg-card px-4 py-4 shadow-soft transition-transform hover:-translate-y-0.5"
            >
              <span className="block font-serif text-xl leading-snug">{it.title}</span>
              <span className="mt-1 block text-sm text-ink-soft">
                {it.artist} · {it.dateMade} · {it.museumName}
              </span>
              <span className="mt-3 grid gap-0.5" style={{ gridTemplateColumns: "repeat(13, minmax(0, 1fr))" }} aria-hidden="true">
                {it.strip.split("").map((c, i) => (
                  <span key={i} className={`h-2 rounded-sm ${CELL[c]}`} />
                ))}
              </span>
              <span className="mt-2 block text-sm font-medium">{it.result}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
