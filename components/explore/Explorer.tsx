"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { LABEL_RESULTS, type LabelResult, type MuseumSlug } from "@/lib/schema";
import type { ExploreWork } from "@/lib/explore-types";
import type { Interval } from "@/lib/live/types";
import { buildRows, filtersFromParams, filtersToParams, type Filters } from "@/lib/explore";
import { ExploreFilters } from "./ExploreFilters";
import { YearGrid } from "./YearGrid";
import { CellWorks } from "./CellWorks";

export interface MuseumInfo {
  slug: MuseumSlug;
  name: string;
  shortName: string;
  n: number;
  gap: Interval;
  cantTell: Interval;
  works: ExploreWork[];
}

export interface Selected {
  slug: MuseumSlug;
  year: number;
}

export function Explorer({ museums }: { museums: MuseumInfo[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const slugs = useMemo(() => museums.map((m) => m.slug), [museums]);
  // Filters live in state so a click shows at once; the URL follows so the view can be shared.
  const query = params.toString();
  const [filters, setFilterState] = useState<Filters>(() => filtersFromParams(new URLSearchParams(query), slugs, LABEL_RESULTS));
  // If the URL changes from outside (for example the menu link to plain /explore), follow it.
  const [seenQuery, setSeenQuery] = useState(query);
  if (query !== seenQuery) {
    setSeenQuery(query);
    setFilterState(filtersFromParams(new URLSearchParams(query), slugs, LABEL_RESULTS));
  }
  const [selected, setSelected] = useState<Selected | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const setFilters = useCallback(
    (next: Filters) => {
      const q = filtersToParams(next).toString();
      setFilterState(next);
      router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
      setSelected((s) => (s && next.museums.length > 0 && !next.museums.includes(s.slug) ? null : s));
    },
    [router, pathname],
  );

  const rows = useMemo(() => buildRows(museums, filters), [museums, filters]);
  const info = useMemo(() => new Map(museums.map((m) => [m.slug, m])), [museums]);

  const pick = useCallback((s: Selected) => {
    setSelected(s);
    // Move to the list on small screens, where it sits below the grid.
    requestAnimationFrame(() => resultsRef.current?.focus({ preventScroll: false }));
  }, []);

  // Closing the list puts focus back on the square that opened it, so keyboard users keep their place.
  const close = useCallback(() => {
    const last = selected;
    setSelected(null);
    if (last) requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-cell="${last.slug}-${last.year}"]`)?.focus());
  }, [selected]);

  const selectedMuseum = selected ? info.get(selected.slug) : undefined;

  return (
    <div className="space-y-8">
      <ExploreFilters museums={museums} filters={filters} onChange={setFilters} />
      <YearGrid rows={rows} info={info} selected={selected} onPick={pick} labelFilter={filters.label as LabelResult | "all"} />
      <div ref={resultsRef} tabIndex={-1} className="outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-2xl"
        aria-labelledby={selected && selectedMuseum ? "cell-title" : undefined}
      >
        {selected && selectedMuseum ? (
          <CellWorks key={`${selected.slug}-${selected.year}`} museum={selectedMuseum} year={selected.year} filters={filters} onClose={close} />
        ) : (
          <p className="rounded-2xl bg-card px-5 py-4 text-base shadow-soft">Pick a square from 1933 to 1945 to list the works behind it.</p>
        )}
      </div>
    </div>
  );
}
