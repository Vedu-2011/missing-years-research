import type { LabelResult } from "@/lib/schema";

const STYLES: Record<LabelResult, { bg: string; fg: string; mark: string }> = {
  "Fully documented": { bg: "#e3ebe2", fg: "#2f4a35", mark: "●" },
  "Has a gap": { bg: "#f5e3bd", fg: "#6b4a10", mark: "◐" },
  "Mentions seizure or forced sale": { bg: "#f1dcd8", fg: "#6b2420", mark: "◆" },
  "Can't tell": { bg: "#e2e5ea", fg: "#3d4552", mark: "?" },
};

/** The split wording for the two kinds of gap and for a seizure mark that needs a person to read the museum's sentence. */
export type LabelDetail = "w" | "b" | "c" | "";
export const DETAIL_TEXT: Record<Exclude<LabelDetail, "">, string> = {
  w: "No owner recorded for all of 1933–45",
  b: "Gap between named owners",
  c: "Mentions seizure — check wording",
};

interface LabelBadgeProps {
  result: LabelResult;
  size?: "sm" | "lg";
  detail?: LabelDetail;
}

export function LabelBadge({ result, size = "sm", detail = "" }: LabelBadgeProps) {
  const s = STYLES[result];
  const cls = size === "lg" ? "px-4 py-2 text-base" : "px-2.5 py-1 text-sm";
  return (
    <span className={`inline-flex items-center gap-2 rounded-full font-medium ${cls}`} style={{ background: s.bg, color: s.fg }}>
      <span aria-hidden="true">{s.mark}</span>
      {detail ? DETAIL_TEXT[detail] : result}
    </span>
  );
}
