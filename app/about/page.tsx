import type { Metadata } from "next";
import { MUSEUMS } from "@/lib/museums";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="pt-8 sm:pt-12 space-y-10 max-w-3xl">
      <header>
        <h1 className="font-serif text-4xl sm:text-6xl">About</h1>
      </header>
      <section className="space-y-4 text-lg">
        <p>
          Every artwork has a chain of owners. When a link in that chain is missing between 1933 and 1945, it is worth a closer
          look. Museums already publish these histories, but they are long paragraphs that are hard to scan.
        </p>
        <p>
          I built Missing Years to turn those paragraphs into a picture: one bar per owner, with the missing years easy to see.
          It is a starting point for questions, not a verdict.
        </p>
      </section>

      <section aria-labelledby="sources" className="space-y-3">
        <h2 id="sources" className="font-serif text-3xl">Sources</h2>
        <ul className="space-y-2 text-lg">
          {MUSEUMS.map((m) => (
            <li key={m.slug}>
              {m.name}:{" "}
              <a className="underline" href={m.dataSource}>
                open data
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="built" className="space-y-3">
        <h2 id="built" className="font-serif text-3xl">Built with</h2>
        <p className="text-lg">Next.js, Tailwind CSS, zod and Vitest. Code written with Claude Code.</p>
      </section>
    </div>
  );
}
