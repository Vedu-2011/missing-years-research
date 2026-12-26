"use client";

import Link from "next/link";
import { useState } from "react";
import { LabelBadge } from "@/components/LabelBadge";
import { worksInCell, type Filters } from "@/lib/explore";
import type { MuseumInfo } from "./Explorer";

const FIRST_PAGE = 40;

interface CellWorksProps {
  museum: MuseumInfo;
  year: number;
  filters: Filters;
  onClose: () => void;
}

/** The works behind one square, each linking to its own page. */
export function CellWorks({ museum, year, filters, onClose }: CellWorksProps) {
  const works = worksInCell(museum.works, year, filters);
  const [showAll, setShowAll] = useState(false);
  const list = showAll ? works : works.slice(0, FIRST_PAGE);

  return (
    <section aria-labelledby="cell-title" className="rounded-2xl bg-card p-5 sm:p-6 shadow-soft space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="cell-title" className="font-serif text-2xl sm:text-3xl">
          {museum.name}, {year}: {works.length} {works.length === 1 ? "work" : "works"} with no owner on record
        </h2>
        <button type="button" onClick={onClose} className="min-h-11 text-base underline underline-offset-4">
          Close list
        </button>
      </div>
      {works.length === 0 ? (
        <p className="text-base">None of the sample works that match the filters have a gap this year.</p>
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2">
            {list.map((w) => (
              <li key={w.id}>
                <Link
                  href={`/work/${museum.slug}/${encodeURIComponent(w.id)}`}
                  className="block h-full rounded-xl bg-paper px-4 py-3 hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:transition-colors"
                >
                  <span className="block font-serif text-lg leading-snug">{w.title}</span>
                  <span className="block text-sm text-ink-soft">
                    {w.artist} · {w.date}
                  </span>
                  <span className="mt-2 flex flex-wrap items-center gap-2">
                    <LabelBadge result={w.label} />
                    {w.name && <span className="rounded-full bg-paper-deep px-2.5 py-1 text-sm">Name on a list: check</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {works.length > list.length && (
            <button type="button" onClick={() => setShowAll(true)} className="min-h-11 rounded-full bg-ink px-5 text-base text-paper">
              Show all {works.length}
            </button>
          )}
        </>
      )}
    </section>
  );
}
