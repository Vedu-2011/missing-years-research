import type { Metadata } from "next";
import Link from "next/link";
import { GapNote } from "@/components/GapNote";
import { Compare } from "@/components/compare/Compare";
import { buildCompareData } from "@/components/compare/data";
import { dataMode } from "@/lib/data/load";

export const metadata: Metadata = {
  title: "Compare museums",
  description: "Pick two museums and see side by side how often their published ownership histories have a gap in 1933–45.",
};

export default function ComparePage() {
  const live = dataMode() === "live";
  return (
    <div className="pt-8 sm:pt-12 space-y-10">
      <header className="max-w-3xl space-y-4">
        <h1 className="font-serif text-4xl sm:text-6xl">Compare two museums</h1>
        <p className="text-lg">
          Pick two museums. For each one I read a random sample of its ownership histories and labelled every work. Here the two
          samples sit side by side, with a likely range on every number, so you can see where they really differ.
        </p>
        <GapNote compact />
      </header>
      {live ? (
        <Compare data={buildCompareData()} />
      ) : (
        <p className="max-w-3xl text-lg">
          This page only works with the real museum data, and this copy of the site is running on made-up sample data. See a{" "}
          <Link className="underline" href="/">museum page</Link> instead.
        </p>
      )}
    </div>
  );
}
