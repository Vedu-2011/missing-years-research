"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { LiveStatus } from "@/components/live/LiveBits";
import { MUSEUMS } from "@/lib/museums";
import type { LabelResult } from "@/lib/schema";

interface Item {
  museum: string;
  museumName: string;
  id: string;
  title: string;
  artist: string;
  dateMade: string;
  verified: LabelResult | null;
  ruleGuess: LabelResult | null;
  heldWholeWindow: boolean;
  detail: "w" | "b" | "c" | "";
}

const STATUS = [
  ["all", "All"],
  ["Has a gap", "Has a gap (either kind)"],
  ["Mentions seizure or forced sale", "Mentions seizure or forced sale"],
  ["Fully documented", "Fully documented"],
  ["Can't tell", "Can't tell"],
  ["not-checked", "Not checked by AI yet"],
] as const;
const MADE = [
  ["any", "Any date"],
  ["1500-1945", "Made 1500–1945"],
  ["before-1500", "Older objects (before 1500)"],
] as const;

export function LiveSearch() {
  const [query, setQuery] = useState("");
  const [museum, setMuseum] = useState("all");
  const [status, setStatus] = useState("all");
  const [made, setMade] = useState("any");
  const [items, setItems] = useState<Item[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputId = useId();

  function url(offset: number): string {
    return `/api/search?${new URLSearchParams({ q: query, museum, status, made, offset: String(offset) })}`;
  }

  async function fetchPage(offset: number, signal?: AbortSignal): Promise<{ total: number; items: Item[] } | null> {
    try {
      const res = await fetch(url(offset), { signal });
      if (!res.ok) throw new Error("bad status");
      return (await res.json()) as { total: number; items: Item[] };
    } catch (e) {
      if ((e as Error).name === "AbortError") return null;
      setError("Search is not working right now. Please try again in a moment.");
      return null;
    }
  }

  useEffect(() => {
    const ctl = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      const page = await fetchPage(0, ctl.signal);
      if (page) {
        setItems(page.items);
        setTotal(page.total);
      }
      setLoading(false);
    }, 250);
    return () => {
      clearTimeout(timer);
      ctl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetchPage reads the same four values listed here
  }, [query, museum, status, made]);

  async function more() {
    setError(null);
    setLoading(true);
    const page = await fetchPage(items.length);
    if (page) setItems((cur) => [...cur, ...page.items]);
    setLoading(false);
  }

  const chip = (on: boolean) => `rounded-full px-3.5 py-2.5 text-sm ${on ? "bg-ink text-paper" : "bg-paper-deep text-ink"}`;

  return (
    <section id="search" className="scroll-mt-6" aria-labelledby={`${inputId}-h`}>
      <h2 id={`${inputId}-h`} className="font-serif text-3xl sm:text-4xl">Look up a work</h2>
      <label htmlFor={inputId} className="mt-4 block text-ink-soft">Search by title or artist</label>
      <input
        id={inputId}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="e.g. harbor, Moran, Rembrandt"
        className="mt-2 w-full rounded-xl bg-card px-4 py-3 text-lg shadow-soft outline-none focus-visible:shadow-[0_0_0_3px_var(--accent)]"
      />
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Museum">
        <button type="button" aria-pressed={museum === "all"} onClick={() => setMuseum("all")} className={chip(museum === "all")}>All museums</button>
        {MUSEUMS.map((m) => (
          <button key={m.slug} type="button" aria-pressed={museum === m.slug} onClick={() => setMuseum(m.slug)} className={chip(museum === m.slug)}>
            {m.shortName}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Show only">
        {STATUS.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)} className={chip(status === value)}>
            {label}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Year made">
        {MADE.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={made === value} onClick={() => setMade(value)} className={chip(made === value)}>
            {label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-ink-soft" aria-live="polite">
        {error ?? (total === null ? "Loading…" : `${total.toLocaleString("en-US")} ${total === 1 ? "work" : "works"}${total > items.length ? `, showing ${items.length}` : ""}`)}
      </p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {items.map((it) => (
          <li key={`${it.museum}-${it.id}`}>
            <Link
              href={`/work/${it.museum}/${encodeURIComponent(it.id)}`}
              className="block h-full rounded-xl bg-card px-4 py-4 shadow-soft transition-transform hover:-translate-y-0.5"
            >
              <span className="block font-serif text-xl leading-snug">{it.title}</span>
              <span className="mt-1 block text-sm text-ink-soft">{it.artist} · {it.dateMade} · {it.museumName}</span>
              <span className="mt-3 block"><LiveStatus verified={it.verified} ruleGuess={it.ruleGuess} heldWholeWindow={it.heldWholeWindow} detail={it.detail} /></span>
            </Link>
          </li>
        ))}
      </ul>
      {total !== null && total > items.length && (
        <button type="button" onClick={more} disabled={loading} className="mt-5 rounded-full bg-ink px-5 py-3 text-paper disabled:opacity-60">
          {loading ? "Loading…" : "Show more"}
        </button>
      )}
    </section>
  );
}
