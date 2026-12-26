import type { Metadata } from "next";
import { GapNote } from "@/components/GapNote";
import { packetIndex } from "@/lib/packet/index-list";

export const metadata: Metadata = {
  title: "Research packets",
  description: "A PDF for each museum and each work: the record, the quoted sentences, the label and why, and who to ask.",
};

const workHref = (slug: string, id: string) => `/packet/work/${slug}/${encodeURIComponent(id)}`;

export default function PacketPage() {
  const museums = packetIndex();
  return (
    <div className="pt-8 sm:pt-12 space-y-12 max-w-3xl">
      <header className="space-y-4">
        <h1 className="font-serif text-4xl sm:text-6xl">Research packets</h1>
        <p className="text-lg">
          A packet is a PDF you can print or send. For one work it holds the museum&apos;s full text, the sentences behind the label,
          the years 1933 to 1945 one by one, names a person should check, the museum&apos;s published contact, a letter you can send,
          and how to cite it. For one museum it holds the random-sample results with their likely ranges and every checked work with
          a gap.
        </p>
        <p className="text-base text-ink-soft">
          Every work has one. Its address is the work&apos;s page address with <code>/packet</code> in front, for example{" "}
          <code>/packet/work/aic/12345</code>.
        </p>
        <GapNote compact />
      </header>

      <ul className="space-y-4">
        {museums.map((m) => (
          <li key={m.slug} className="rounded-2xl bg-card p-6 shadow-soft space-y-3">
            <h2 className="font-serif text-2xl">{m.name}</h2>
            <p>
              <a className="underline underline-offset-4 font-medium" href={`/packet/museum/${m.slug}`}>
                Museum packet (PDF)
              </a>{" "}
              · lists {m.gapWorks.toLocaleString("en-US")} checked {m.gapWorks === 1 ? "work" : "works"} with a gap
            </p>
            {m.examples.length > 0 && (
              <div>
                <p className="text-sm font-semibold">Work packets, for example</p>
                <ul className="mt-1 space-y-1">
                  {m.examples.map((w) => (
                    <li key={w.id}>
                      <a className="underline" href={workHref(m.slug, w.id)}>{w.title}</a>
                      <span className="text-ink-soft"> · {w.artist}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
