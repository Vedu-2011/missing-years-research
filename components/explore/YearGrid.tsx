"use client";

import { useState, type KeyboardEvent } from "react";
import type { LabelResult, MuseumSlug } from "@/lib/schema";
import { SHADES, STRIP_YEARS, WINDOW_END, WINDOW_START, pct, shadeFor, type Row } from "@/lib/explore";
import { withRange } from "@/lib/format";
import type { MuseumInfo, Selected } from "./Explorer";

interface YearGridProps {
  rows: Row[];
  info: Map<MuseumSlug, MuseumInfo>;
  selected: Selected | null;
  onPick: (s: Selected) => void;
  labelFilter: LabelResult | "all";
}

const WINDOW_COLS = WINDOW_END - WINDOW_START + 1;

/** Arrow keys move between squares (rows = museums, columns = years 1933–45); Home / End jump to the ends of a row. */
function moveFocus(e: KeyboardEvent<HTMLButtonElement>) {
  const el = e.currentTarget;
  const r = Number(el.dataset.row);
  const c = Number(el.dataset.col);
  const target: Record<string, [number, number]> = {
    ArrowRight: [r, c + 1],
    ArrowLeft: [r, c - 1],
    ArrowDown: [r + 1, c],
    ArrowUp: [r - 1, c],
    Home: [r, 0],
    End: [r, WINDOW_COLS - 1],
  };
  const t = target[e.key];
  if (!t) return;
  const next = el.closest("[data-grid]")?.querySelector<HTMLButtonElement>(`[data-row="${t[0]}"][data-col="${t[1]}"]`);
  if (next) {
    e.preventDefault();
    next.focus();
  }
}

function RowHeader({ row, m, labelFilter }: { row: Row; m: MuseumInfo; labelFilter: LabelResult | "all" }) {
  return (
    // Sticks to the left edge and wraps on phones, so the museum's numbers stay readable while the years scroll.
    <div className="sticky left-0 min-w-0 max-w-[calc(100vw-4.5rem)] sm:max-w-none">
      <p className="font-semibold text-base leading-tight">{m.name}</p>
      <p className="text-sm text-ink-soft leading-snug">
        {row.shown === row.total ? `${row.total} works in the sample` : `${row.shown} of ${row.total} sample works match the filters`}
      </p>
      {labelFilter === "all" && row.shown === row.total && (
        <p className="text-sm text-ink-soft leading-snug">
          Has a gap: {withRange(m.gap)} · Can&apos;t tell: {withRange(m.cantTell)}
        </p>
      )}
    </div>
  );
}

export function YearGrid({ rows, info, selected, onPick, labelFilter }: YearGridProps) {
  // One Tab stop for the whole grid: the last square you were on. Arrow keys move inside it.
  const [active, setActive] = useState<string | null>(null);
  if (rows.length === 0) return <p className="text-base">No museums picked.</p>;
  const firstKey = `${rows[0].slug}-${WINDOW_START}`;
  const validKeys = new Set(rows.map((r) => r.slug));
  const allZero = rows.every((r) => r.cells.every((c) => c.gapCount === 0));
  const tabKey = active && validKeys.has(active.split("-")[0] as MuseumSlug) ? active : firstKey;
  return (
    <section aria-labelledby="grid-title" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="grid-title" className="font-serif text-2xl sm:text-3xl">Works with no owner on record, by year</h2>
        <p className="text-sm text-ink-soft sm:hidden">Swipe sideways to see every year.</p>
      </div>

      {allZero && (
        <p className="rounded-xl bg-paper-deep px-4 py-3 text-base">
          None of the works that match these filters have a year with no owner on record, so every square shows 0%. Try
          &ldquo;Every label&rdquo; or &ldquo;Has a gap&rdquo;.
        </p>
      )}

      <div
        className="overflow-x-auto rounded-2xl bg-card p-3 sm:p-5 shadow-soft"
        tabIndex={0}
        role="region"
        aria-label="Year grid, scrolls sideways"
      >
        <div data-grid className="min-w-[54rem] space-y-5">
          <div className="grid gap-1 text-xs tabular-nums text-ink-soft" style={{ gridTemplateColumns: "repeat(21, minmax(0, 1fr))" }} aria-hidden="true">
            {STRIP_YEARS.map((y) => (
              <span key={y} className={`text-center ${y >= WINDOW_START && y <= WINDOW_END ? "font-semibold text-ink" : ""}`}>
                {y % 5 === 0 || y === WINDOW_START || y === WINDOW_END ? y : `’${String(y).slice(2)}`}
              </span>
            ))}
          </div>

          {rows.map((row, ri) => {
            const m = info.get(row.slug);
            if (!m) return null;
            return (
              <div key={row.slug} className="space-y-2">
                <RowHeader row={row} m={m} labelFilter={labelFilter} />
                <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(21, minmax(0, 1fr))" }} role="group" aria-label={m.name}>
                  {row.cells.map((cell) => {
                    if (!cell.checked) {
                      return (
                        <div key={cell.year} aria-hidden="true" title={`${cell.year}: outside 1933–45, not checked`} className="flex h-11 items-center px-0.5">
                          <span className="block h-1.5 w-full rounded-full bg-paper-deep" />
                        </div>
                      );
                    }
                    const col = cell.year - WINDOW_START;
                    const shade = shadeFor(cell.share);
                    const key = `${row.slug}-${cell.year}`;
                    const isSel = selected?.slug === row.slug && selected.year === cell.year;
                    // Starts with the printed number so the spoken name matches what is on screen.
                    const label = `${pct(cell.share)}: ${m.name}, ${cell.year}, ${cell.gapCount} of ${row.shown} works have no owner on record. Show them.`;
                    return (
                      <button
                        key={cell.year}
                        type="button"
                        data-row={ri}
                        data-col={col}
                        data-cell={key}
                        tabIndex={key === tabKey ? 0 : -1}
                        onFocus={() => setActive(key)}
                        aria-label={label}
                        aria-pressed={isSel}
                        title={label}
                        onKeyDown={moveFocus}
                        onClick={() => onPick({ slug: row.slug, year: cell.year })}
                        className={`h-11 rounded-md text-[11px] font-semibold tabular-nums leading-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent ${isSel ? "ring-3 ring-ink ring-offset-2 ring-offset-card" : ""}`}
                        style={{ background: shade.bg, color: shade.fg }}
                      >
                        {pct(cell.share)}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Legend />
    </section>
  );
}

function Legend() {
  const ranges = ["none", "up to 2%", "2–5%", "5–10%", "over 10%"];
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft" aria-label="Color key">
      {SHADES.map((s, i) => (
        <li key={s.bg} className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-4 w-6 rounded-sm" style={{ background: s.bg }} />
          {ranges[i]}
        </li>
      ))}
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="inline-block h-1.5 w-6 rounded-full bg-paper-deep" />
        Outside 1933–45, not checked
      </li>
    </ul>
  );
}
