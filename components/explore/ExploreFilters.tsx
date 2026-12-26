"use client";

import { LABEL_RESULTS, type MuseumSlug } from "@/lib/schema";
import { NO_FILTERS, type Filters } from "@/lib/explore";
import type { MuseumInfo } from "./Explorer";

interface ExploreFiltersProps {
  museums: MuseumInfo[];
  filters: Filters;
  onChange: (f: Filters) => void;
}

const chip =
  "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-base motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const on = "bg-ink text-paper";
const off = "bg-card text-ink shadow-soft hover:bg-paper-deep";

export function ExploreFilters({ museums, filters, onChange }: ExploreFiltersProps) {
  const toggleMuseum = (slug: MuseumSlug) => {
    const has = filters.museums.includes(slug);
    const next = has ? filters.museums.filter((m) => m !== slug) : [...filters.museums, slug];
    // Picking every museum is the same as picking none: show all.
    onChange({ ...filters, museums: next.length === museums.length ? [] : next });
  };
  const changed = filters.museums.length > 0 || filters.label !== "all" || filters.nameMatchOnly;

  return (
    <section aria-labelledby="filters" className="space-y-5 rounded-2xl bg-paper-deep/60 p-5">
      <h2 id="filters" className="font-serif text-2xl">Filters</h2>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Museums {filters.museums.length === 0 && <span className="font-normal text-ink-soft">(showing all)</span>}</legend>
        <div className="flex flex-wrap gap-2">
          {museums.map((m) => {
            const active = filters.museums.includes(m.slug);
            return (
              <button key={m.slug} type="button" aria-pressed={active} onClick={() => toggleMuseum(m.slug)} className={`${chip} ${active ? on : off}`}>
                {active && <span aria-hidden="true">✓</span>}
                {m.shortName}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Label</legend>
        <div className="flex flex-wrap gap-2">
          {(["all", ...LABEL_RESULTS] as const).map((l) => {
            const active = filters.label === l;
            return (
              <button key={l} type="button" aria-pressed={active} onClick={() => onChange({ ...filters, label: l })} className={`${chip} ${active ? on : off}`}>
                {l === "all" ? "Every label" : l}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="flex items-start gap-3 text-base cursor-pointer">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 accent-[var(--accent)]"
          checked={filters.nameMatchOnly}
          onChange={(e) => onChange({ ...filters, nameMatchOnly: e.target.checked })}
        />
        <span>
          Only works where a name in the history matches the ERR Project or ALIU 1946 Red Flag lists
          <span className="block text-sm text-ink-soft">A computer matched the spelling. It can match the wrong person, so this is a reason to look, not a finding.</span>
        </span>
      </label>

      {changed && (
        <button type="button" onClick={() => onChange(NO_FILTERS)} className="text-base underline underline-offset-4 min-h-11">
          Clear filters
        </button>
      )}
    </section>
  );
}
