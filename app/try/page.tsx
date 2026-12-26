import type { Metadata } from "next";
import { GapNote } from "@/components/GapNote";
import { TryReader } from "@/components/try/TryReader";
import { tryExamples } from "@/lib/try/examples";

export const metadata: Metadata = { title: "Try it on your own text" };

export default function TryPage() {
  return (
    <div className="pt-10 sm:pt-16 space-y-10">
      <header className="max-w-3xl">
        <h1 className="font-serif text-4xl leading-[1.1] sm:text-6xl">Paste an ownership history. See its 1933–45 years.</h1>
        <p className="mt-5 text-lg sm:text-xl text-ink-soft">
          Copy the provenance text from any museum page. A plain-code reader finds each owner and date and shows who held the work
          in each year from 1933 to 1945. It runs in your browser: nothing you paste is sent, stored or logged.
        </p>
      </header>
      <TryReader examples={tryExamples()} />
      <div className="max-w-3xl">
        <GapNote />
      </div>
    </div>
  );
}
