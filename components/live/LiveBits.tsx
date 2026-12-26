import { LabelBadge, type LabelDetail } from "@/components/LabelBadge";
import type { LabelResult } from "@/lib/schema";

/** A verified label, or a plain "not checked" note with the free rule guess marked unverified. */
export function LiveStatus({ verified, ruleGuess, heldWholeWindow, detail = "" }: { verified: LabelResult | null; ruleGuess: LabelResult | null; heldWholeWindow: boolean; detail?: LabelDetail }) {
  if (verified) return <LabelBadge result={verified} detail={detail} />;
  return (
    <span className="inline-flex flex-col gap-0.5 text-sm">
      <span className="inline-flex w-fit items-center rounded-full bg-paper-deep px-2.5 py-1 font-medium">Not checked by AI yet</span>
      {(heldWholeWindow || ruleGuess) && (
        <span className="text-ink-soft">
          {heldWholeWindow ? "Museum's text says it held this work through 1933–45 (unverified)" : `Unverified guess: ${ruleGuess}`}
        </span>
      )}
    </span>
  );
}

/** Year strip for a work whose label was verified. Only gap years are known by name; other years only "an owner is named". */
export function GapYearStrip({ gapYears, years }: { gapYears: readonly number[]; years: readonly number[] }) {
  const gaps = new Set(gapYears);
  return (
    <div>
      <div
        role="img"
        className="grid gap-1 sm:gap-1.5"
        style={{ gridTemplateColumns: "repeat(13, minmax(0, 1fr))" }}
        aria-label={`Years from 1933 to 1945. No owner on record: ${gapYears.length ? gapYears.join(", ") : "none"}.`}
      >
        {years.map((y) => (
          <div key={y} aria-hidden="true" className={`h-16 sm:h-24 rounded-md ${gaps.has(y) ? "hatch-gap" : "bg-[#3f5f7a]"}`} title={`${y}: ${gaps.has(y) ? "no owner on record" : "an owner is named"}`}>
            <span className="flex h-full items-end justify-center pb-1 text-[11px] font-semibold text-white sm:text-sm">{gaps.has(y) ? "" : <span className="hidden sm:inline">Owner</span>}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 grid text-[11px] sm:text-sm tabular-nums text-ink-soft" style={{ gridTemplateColumns: "repeat(13, minmax(0, 1fr))" }} aria-hidden="true">
        {years.map((y) => (
          <span key={y} className="text-center">
            <span className="sm:hidden">{String(y).slice(2)}</span>
            <span className="hidden sm:inline">{y}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
