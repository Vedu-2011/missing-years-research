"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LabelBadge } from "@/components/LabelBadge";
import { ROWS, type CompareData, type CompareMuseum, type Example, type ListCompare } from "./types";
import { newcombe, rowScale, verdict, type Share } from "./stats";

// Two colors that also differ for color-blind readers (blue vs warm brown), each at least 3:1 on the track.
// Every bar also carries the museum's name and a shape, so color is never the only cue.
const SIDE = {
  a: { color: "#3f5f7a", mark: "●" },
  b: { color: "#a0704f", mark: "■" },
} as const;
type Side = keyof typeof SIDE;

const DEFAULT_PAIR: readonly [string, string] = ["aic", "cma"];
const pct = (s: Share): string => `${s.pct}% (likely range ${s.lo}–${s.hi}%)`;
const signed = (x: number): string => (x > 0 ? `+${x}` : x < 0 ? `−${Math.abs(x)}` : "0");

function pickPair(slugs: readonly string[], a: string | null, b: string | null): [string, string] {
  const okA = a && slugs.includes(a) ? a : DEFAULT_PAIR[0];
  if (b && slugs.includes(b) && b !== okA) return [okA, b];
  const fallback = DEFAULT_PAIR.find((s) => s !== okA && slugs.includes(s)) ?? slugs.find((s) => s !== okA) ?? okA;
  return [okA, fallback];
}

interface MuseumSelectProps {
  id: string;
  label: string;
  value: string;
  other: string;
  museums: readonly CompareMuseum[];
  side: Side;
  onChange: (slug: string) => void;
}

function MuseumSelect({ id, label, value, other, museums, side, onChange }: MuseumSelectProps) {
  return (
    <div className="min-w-0 flex-1">
      <label htmlFor={id} className="block text-sm font-medium">
        <span aria-hidden="true" style={{ color: SIDE[side].color }}>{SIDE[side].mark}</span> {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl bg-card px-4 py-3 text-base shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        {museums.filter((m) => m.slug !== other).map((m) => (
          <option key={m.slug} value={m.slug}>{m.name}</option>
        ))}
      </select>
    </div>
  );
}

interface BarProps {
  side: Side;
  name: string;
  share: Share;
  scale: number;
  /** Name, bar and numbers on their own lines at every width (long names, narrow cards). */
  stacked?: boolean;
}

function Bar({ side, name, share, scale, stacked = false }: BarProps) {
  const at = (x: number): number => Math.min(100, (x / scale) * 100);
  const c = SIDE[side].color;
  const grid = stacked ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-[10rem_1fr_20rem] sm:items-center sm:gap-x-4";
  return (
    <div className={`grid gap-y-1 ${grid}`}>
      <span className="text-sm font-medium">
        <span aria-hidden="true" style={{ color: c }}>{SIDE[side].mark}</span> {name}
      </span>
      <span aria-hidden="true" className="relative block h-4 rounded-full bg-paper-deep">
        <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${at(share.pct)}%`, background: c }} />
        {/* likely range: a dark whisker with end caps, drawn over the bar */}
        <span
          className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-ink/70"
          style={{ left: `${at(share.lo)}%`, width: `${at(share.hi) - at(share.lo)}%` }}
        />
        <span className="absolute inset-y-0.5 w-0.5 bg-ink/70" style={{ left: `${at(share.lo)}%` }} />
        <span className="absolute inset-y-0.5 w-0.5 -translate-x-full bg-ink/70" style={{ left: `${at(share.hi)}%` }} />
      </span>
      <span className={`text-sm tabular-nums text-ink-soft ${stacked ? "" : "sm:whitespace-nowrap sm:text-right"}`}>
        {pct(share)} · {share.k} of {share.n}
      </span>
    </div>
  );
}

function VerdictLine({ a, b, sa, sb }: { a: CompareMuseum; b: CompareMuseum; sa: Share; sb: Share }) {
  const d = newcombe(sa, sb);
  const v = verdict(d);
  const text =
    v === "same"
      ? "Too close to tell apart with samples this size"
      : `Clearly higher at ${v === "a" ? a.shortName : b.shortName}`;
  return (
    <p className="text-sm">
      <span className="font-medium">{text}</span>
      <span className="text-ink-soft"> · difference {signed(d.points)} points, likely range {signed(d.lo)} to {signed(d.hi)}</span>
    </p>
  );
}

function ShareRow({ label, hint, a, b, sa, sb }: { label: string; hint?: string; a: CompareMuseum; b: CompareMuseum; sa: Share; sb: Share }) {
  const scale = rowScale(sa.hi, sb.hi);
  return (
    <li className="space-y-2 rounded-2xl bg-card p-4 shadow-soft sm:p-5">
      <h3 className="font-serif text-xl">
        {label}
        {hint && <span className="block font-sans text-sm text-ink-soft">{hint}</span>}
      </h3>
      <Bar side="a" name={a.shortName} share={sa} scale={scale} />
      <Bar side="b" name={b.shortName} share={sb} scale={scale} />
      <p className="text-xs text-ink-soft">Bars run from 0 to {scale}%. The dark line with end marks is the likely range.</p>
      <VerdictLine a={a} b={b} sa={sa} sb={sb} />
    </li>
  );
}

function ListCard({ m, side }: { m: CompareMuseum; side: Side }) {
  return (
    <div className="space-y-3 rounded-2xl bg-card p-4 shadow-soft sm:p-5">
      <h3 className="font-serif text-xl">
        <span aria-hidden="true" style={{ color: SIDE[side].color }}>{SIDE[side].mark}</span> {m.name}
      </h3>
      {m.list ? <ListBody m={m} list={m.list} side={side} /> : <p className="text-base">{m.listNote}</p>}
    </div>
  );
}

function ListBody({ m, list, side }: { m: CompareMuseum; list: ListCompare; side: Side }) {
  const rows = [list.listed, ...(list.notListed ? [list.notListed] : [])];
  const scale = rowScale(...rows.map((r) => r.share.hi));
  const d = list.notListed ? newcombe(list.listed.share, list.notListed.share) : null;
  const v = d ? verdict(d) : null;
  return (
    <>
      <p className="text-base">
        {list.name}: {list.listedInScope.toLocaleString("en-US")} works in this data. Share with a gap or a seizure mention:
      </p>
      {rows.map((r) => (
        <Bar key={r.label} side={side} name={r.label} share={r.share} scale={scale} stacked />
      ))}
      {d && (
        <p className="text-sm">
          <span className="font-medium">
            {v === "same" ? "I can't tell the two apart" : v === "a" ? "Higher on the list" : "Higher off the list"}
          </span>
          <span className="text-ink-soft"> · difference {signed(d.points)} points, likely range {signed(d.lo)} to {signed(d.hi)}</span>
        </p>
      )}
      <p className="text-sm text-ink-soft">
        A list entry means {m.shortName} researched the work, not that it was taken.
      </p>
    </>
  );
}

function ExampleItem({ slug, e }: { slug: string; e: Example }) {
  return (
    <li className="space-y-2 rounded-xl bg-card p-4 shadow-soft">
      <Link href={`/work/${slug}/${encodeURIComponent(e.id)}`} className="font-serif text-lg underline underline-offset-4">
        {e.title}
      </Link>
      <p className="text-sm text-ink-soft">{e.artist} · {e.dateMade}</p>
      <LabelBadge result={e.result} detail={e.detail} />
      {e.quote && (
        <blockquote className="rounded-lg bg-paper px-3 py-2 font-serif text-base italic">&ldquo;{e.quote}&rdquo;</blockquote>
      )}
    </li>
  );
}

function Examples({ m, side }: { m: CompareMuseum; side: Side }) {
  return (
    <div className="min-w-0 space-y-3">
      <h3 className="font-serif text-xl">
        <span aria-hidden="true" style={{ color: SIDE[side].color }}>{SIDE[side].mark}</span> {m.name}
      </h3>
      {m.examples.length === 0 ? (
        <p>No checked works to show yet.</p>
      ) : (
        <ul className="space-y-3">{m.examples.map((e) => <ExampleItem key={e.id} slug={m.slug} e={e} />)}</ul>
      )}
    </div>
  );
}

export function Compare({ data }: { data: CompareData }) {
  const slugs = data.museums.map((m) => m.slug);
  const [[aSlug, bSlug], setPair] = useState<[string, string]>(() => pickPair(slugs, null, null));

  // Read ?a=&b= after the first paint (the page itself is static), and follow back/forward.
  useEffect(() => {
    const read = () => {
      const q = new URLSearchParams(window.location.search);
      setPair(pickPair(slugs, q.get("a"), q.get("b")));
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
    // slugs come from build-time data and never change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (next: [string, string]) => {
    setPair(next);
    const q = new URLSearchParams(window.location.search);
    q.set("a", next[0]);
    q.set("b", next[1]);
    window.history.replaceState(null, "", `?${q.toString()}`);
  };

  const a = data.museums.find((m) => m.slug === aSlug);
  const b = data.museums.find((m) => m.slug === bSlug);
  if (!a || !b || a.slug === b.slug) return <p>Pick two different museums.</p>;
  const headline = newcombe(a.shares.gap, b.shares.gap);
  const hv = verdict(headline);

  return (
    <div className="space-y-12">
      <section aria-label="Pick two museums" className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <MuseumSelect id="museum-a" label="First museum" value={a.slug} other={b.slug} museums={data.museums} side="a" onChange={(s) => choose([s, b.slug])} />
        <button
          type="button"
          onClick={() => choose([b.slug, a.slug])}
          className="rounded-xl bg-paper-deep px-4 py-3 text-base font-medium hover:bg-era focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Swap
        </button>
        <MuseumSelect id="museum-b" label="Second museum" value={b.slug} other={a.slug} museums={data.museums} side="b" onChange={(s) => choose([a.slug, s])} />
      </section>

      <section aria-labelledby="headline" className="space-y-3 rounded-2xl bg-card p-5 shadow-soft sm:p-6">
        <h2 id="headline" className="font-serif text-2xl sm:text-3xl">Works with a gap in 1933–45</h2>
        <Bar side="a" name={a.shortName} share={a.shares.gap} scale={rowScale(a.shares.gap.hi, b.shares.gap.hi)} />
        <Bar side="b" name={b.shortName} share={b.shares.gap} scale={rowScale(a.shares.gap.hi, b.shares.gap.hi)} />
        <p className="text-lg">
          {hv === "same"
            ? `In these random samples I can't tell ${a.shortName} and ${b.shortName} apart on gaps.`
            : `In these random samples, gaps are more common at ${hv === "a" ? a.shortName : b.shortName}.`}{" "}
          <span className="text-ink-soft">
            Difference {signed(headline.points)} points, likely range {signed(headline.lo)} to {signed(headline.hi)}.
          </span>
        </p>
        <p className="text-sm text-ink-soft">
          This compares what each museum has written down, not what happened to the art. A text too vague to tell never counts as a gap, so a museum with vaguer texts can show fewer gaps (see the last row below). {a.shortName}: {a.sampleN} works picked at
          random from {a.pool.toLocaleString("en-US")}. {b.shortName}: {b.sampleN} from {b.pool.toLocaleString("en-US")}. Works made
          1500–1945 that the museum does not say it held all through 1933–45.
        </p>
      </section>

      <section aria-labelledby="shares" className="space-y-4">
        <h2 id="shares" className="font-serif text-3xl">Every label, side by side</h2>
        <p className="max-w-3xl text-lg">
          Each work in a sample gets one label, so each museum&apos;s rows add up to 100%.
        </p>
        <ul className="space-y-4">
          {ROWS.map((r) => (
            <ShareRow key={r.key} label={r.label} hint={r.hint} a={a} b={b} sa={a.shares[r.key]} sb={b.shares[r.key]} />
          ))}
        </ul>
        <div className="max-w-3xl space-y-2 rounded-2xl bg-card p-4 shadow-soft sm:p-5">
          <h3 className="font-serif text-xl">Only the works whose text lets me decide</h3>
          <p className="text-base">
            {a.shortName}: {a.decidable.k} of {a.decidable.n} have a gap, {pct(a.decidable)}. {b.shortName}: {b.decidable.k} of{" "}
            {b.decidable.n}, {pct(b.decidable)}.
          </p>
          <p className="text-sm text-ink-soft">
            Museums differ a lot in how many texts are too vague, so this rate is not a fair way to rank them.
          </p>
        </div>
      </section>

      <section aria-labelledby="lists" className="space-y-4">
        <h2 id="lists" className="font-serif text-3xl">The museum&apos;s own list vs a random sample</h2>
        <p className="max-w-3xl text-lg">
          Some museums publish a list of works they are researching for 1933–45. If my labels track real concerns, listed works
          might show more gaps than random ones.
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          <ListCard m={a} side="a" />
          <ListCard m={b} side="b" />
        </div>
      </section>

      <section aria-labelledby="examples" className="space-y-4">
        <h2 id="examples" className="font-serif text-3xl">Example works</h2>
        <p className="max-w-3xl text-lg">One checked work of each kind from each museum, made 1500–1945 like the samples. Open one to see its owners year by year.</p>
        <div className="grid gap-6 lg:grid-cols-2">
          <Examples m={a} side="a" />
          <Examples m={b} side="b" />
        </div>
      </section>

      <p className="text-sm text-ink-soft">
        Source: museum open data pulled {data.pulledAt}; labels read {data.readerMade}. Ranges are 95% likely ranges computed from
        the counts shown. See the <Link className="underline" href="/method">method page</Link>.
      </p>
    </div>
  );
}
