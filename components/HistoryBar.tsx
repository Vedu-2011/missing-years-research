import { ERA_END, ERA_START, type ProvEvent } from "@/lib/schema";
import { toSpans } from "@/lib/timeline/build";
import type { OwnerColor } from "./palette";

interface HistoryBarProps {
  events: readonly ProvEvent[];
  colors: Map<string, OwnerColor>;
  today: number;
}

interface Segment {
  owner: string;
  start: number;
  end: number;
}

function segments(events: readonly ProvEvent[], today: number): Segment[] {
  return toSpans(events)
    .filter((s): s is typeof s & { start: number; end: number } => s.start !== null && s.end !== null)
    .map((s) => ({ owner: s.owner, start: s.start, end: Math.min(s.end, today) }));
}

/** The whole recorded history on one line, with 1933–1945 lit up. Empty stretches = no record. */
export function HistoryBar({ events, colors, today }: HistoryBarProps) {
  const segs = segments(events, today);
  const first = Math.min(ERA_START - 10, ...segs.map((s) => s.start));
  const last = Math.max(ERA_END + 10, today);
  const span = last - first + 1;
  const pct = (year: number) => ((year - first) / span) * 100;
  const ticks = [first, ERA_START, ERA_END + 1, last].filter((v, i, a) => a.indexOf(v) === i);

  return (
    <figure className="m-0">
      <div className="relative h-14 sm:h-20 rounded-lg bg-paper-deep overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-y-0 bg-era"
          style={{ left: `${pct(ERA_START)}%`, width: `${pct(ERA_END + 1) - pct(ERA_START)}%` }}
        />
        {segs.map((s, i) => {
          const c = colors.get(s.owner);
          return (
            <div
              key={`${s.owner}-${i}`}
              className="grow-in absolute top-3 bottom-3 sm:top-4 sm:bottom-4 rounded-md"
              style={{
                left: `${pct(s.start)}%`,
                width: `max(4px, ${pct(s.end + 1) - pct(s.start)}%)`,
                background: c?.bg,
                animationDelay: `${i * 90}ms`,
              }}
              title={`${s.owner}: ${s.start}${s.end !== s.start ? `–${s.end}` : ""}`}
            />
          );
        })}
        <div
          className="absolute inset-y-0 shadow-[inset_0_0_0_2px_var(--accent)] rounded-sm"
          style={{ left: `${pct(ERA_START)}%`, width: `${pct(ERA_END + 1) - pct(ERA_START)}%` }}
        />
      </div>
      <div className="relative mt-2 h-5 text-xs sm:text-sm tabular-nums text-ink-soft" aria-hidden="true">
        {ticks.map((t) => (
          <span
            key={t}
            className="absolute -translate-x-1/2"
            style={{ left: `${Math.min(97, Math.max(3, pct(t)))}%` }}
          >
            {t === ERA_END + 1 ? ERA_END : t}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">
        Ownership from {first} to {last}. {segs.length === 0 ? "No owner has a firm date." : segs.map((s) => `${s.owner} ${s.start}${s.end !== s.start ? ` to ${s.end}` : ""}`).join(". ")}. Empty stretches have no record.
      </figcaption>
    </figure>
  );
}
