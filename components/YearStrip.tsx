import { ERA_YEARS, UNCLEAR, type Timeline } from "@/lib/schema";
import type { OwnerColor } from "./palette";

interface YearStripProps {
  years: Timeline["years"];
  colors: Map<string, OwnerColor>;
  tall?: boolean;
  /** Short year labels (’33) for narrow cards. */
  compact?: boolean;
}

/** Thirteen blocks, one per year 1933–45: a color per named owner, hatched = no owner on record, pale = unclear dates. */
export function YearStrip({ years, colors, tall = false, compact = false }: YearStripProps) {
  const cells = ERA_YEARS.map((y) => ({ y, v: years[String(y)] ?? null }));
  const owners = [...new Set(cells.flatMap(({ v }) => (v !== null && v !== UNCLEAR ? [v] : [])))];
  const height = tall ? "h-20 sm:h-28" : "h-14 sm:h-20";
  return (
    <div>
      <div
        role="img"
        className="grid gap-1 sm:gap-1.5"
        style={{ gridTemplateColumns: "repeat(13, minmax(0, 1fr))" }}
        aria-label={`Ownership by year, 1933 to 1945. ${cells.filter(({ v }) => v === null).length} of 13 years have no owner on record. ${cells.map(({ y, v }) => `${y} ${v === null ? "no record" : v === UNCLEAR ? "unclear" : v}`).join(", ")}`}
      >
        {cells.map(({ y, v }) => (
          <div
            key={y}
            aria-hidden="true"
            title={`${y}: ${v === null ? "no owner on record" : v === UNCLEAR ? "unclear" : v}`}
            className={`${height} rounded-md ${v === null ? "hatch-gap" : v === UNCLEAR ? "bg-paper-deep" : ""}`}
            style={v !== null && v !== UNCLEAR ? { background: colors.get(v)?.bg } : undefined}
          />
        ))}
      </div>
      <div className="mt-2 grid text-[11px] sm:text-sm tabular-nums text-ink-soft" style={{ gridTemplateColumns: "repeat(13, minmax(0, 1fr))" }} aria-hidden="true">
        {ERA_YEARS.map((y) => (
          <span key={y} className="text-center">
            <span className="sm:hidden">{y % 2 === 1 ? String(y).slice(2) : ""}</span>
            {compact ? <span className="hidden sm:inline">&rsquo;{String(y).slice(2)}</span> : <span className="hidden sm:inline">{y}</span>}
          </span>
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
        <li className="flex items-center gap-2"><span aria-hidden="true" className="hatch-gap inline-block h-4 w-4 rounded-sm" />No owner on record</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="inline-block h-4 w-4 rounded-sm bg-paper-deep" />Dates unclear</li>
        {owners.map((o) => (
          <li key={o} className="flex items-center gap-2"><span aria-hidden="true" className="inline-block h-4 w-4 rounded-sm" style={{ background: colors.get(o)?.bg }} />{o}</li>
        ))}
      </ul>
    </div>
  );
}
