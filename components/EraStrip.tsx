import { ERA_YEARS, UNCLEAR, type Timeline } from "@/lib/schema";
import { initials, type OwnerColor } from "./palette";

interface EraStripProps {
  timeline: Timeline;
  colors: Map<string, OwnerColor>;
  size?: "sm" | "lg";
}

function describe(timeline: Timeline): string {
  return ERA_YEARS.map((y) => {
    const v = timeline.years[String(y)];
    return `${y}: ${v === null ? "no record" : v === UNCLEAR ? "unclear" : v}`;
  }).join("; ");
}

/** 13 cells, one per year 1933–1945. Gaps are hatched amber, unclear years striped gray. */
export function EraStrip({ timeline, colors, size = "sm" }: EraStripProps) {
  const large = size === "lg";
  return (
    <div>
      <ol
        className={`grid grid-cols-13 ${large ? "gap-1 sm:gap-1.5" : "gap-0.5"}`}
        style={{ gridTemplateColumns: "repeat(13, minmax(0, 1fr))" }}
        aria-label={`Owner each year from 1933 to 1945. ${describe(timeline)}`}
      >
        {ERA_YEARS.map((y) => {
          const v = timeline.years[String(y)];
          const color = v && v !== UNCLEAR ? colors.get(v) : undefined;
          const cls = v === null ? "hatch-gap" : v === UNCLEAR ? "hatch-unclear" : "";
          return (
            <li
              key={y}
              aria-hidden="true"
              className={`${cls} ${large ? "h-16 sm:h-24 rounded-md" : "h-3 rounded-sm"}`}
              style={color ? { background: color.bg } : undefined}
              title={`${y}: ${v === null ? "no record" : v}`}
            >
              {large && color && v && (
                <span className="flex h-full items-center justify-center text-sm font-semibold sm:text-lg" style={{ color: color.fg }}>
                  {initials(v)}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {large && (
        <div className="mt-2 grid text-[11px] sm:text-sm tabular-nums text-ink-soft" style={{ gridTemplateColumns: "repeat(13, minmax(0, 1fr))" }} aria-hidden="true">
          {ERA_YEARS.map((y) => (
            <span key={y} className="text-center">
              <span className="sm:hidden">{String(y).slice(2)}</span>
              <span className="hidden sm:inline">{y}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
