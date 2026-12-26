import { parseInline, type Block, type Paper } from "@/lib/paper";

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((x, i) => {
        if (x.k === "b") return <strong key={i} className="font-semibold">{x.text}</strong>;
        if (x.k === "i") return <em key={i}>{x.text}</em>;
        if (x.k === "code") return <code key={i} className="text-base">{x.text}</code>;
        if (x.k === "a") return <a key={i} className="underline" href={x.href}>{x.text}</a>;
        return <span key={i}>{x.text}</span>;
      })}
    </>
  );
}

function BlockView({ b }: { b: Block }) {
  if (b.t === "p") return <p className="text-lg"><Inline text={b.text} /></p>;
  if (b.t === "ul") {
    return (
      <ul className="list-disc space-y-2 pl-6 text-lg">
        {b.items.map((i) => <li key={i}><Inline text={i} /></li>)}
      </ul>
    );
  }
  return (
    <div className="overflow-x-auto rounded-xl bg-card shadow-soft" tabIndex={0} role="region" aria-label={b.caption}>
      <table className="w-full text-left text-base">
        <caption className="px-4 pt-3 pb-2 text-left text-sm text-ink-soft">{b.caption}</caption>
        <thead className="bg-paper-deep">
          <tr>{b.head.map((h) => <th key={h} scope="col" className="px-4 py-2 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {b.rows.map((r, i) => (
            <tr key={i} className={i % 2 ? "bg-paper-deep/40" : ""}>
              {r.map((c, j) => <td key={j} className="px-4 py-2 align-top"><Inline text={c} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PaperView({ paper }: { paper: Paper }) {
  return (
    <>
      <nav aria-label="Sections" className="rounded-2xl bg-paper-deep p-5">
        <p className="font-semibold">In this paper</p>
        <ol className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          {paper.sections.map((s) => (
            <li key={s.id}><a className="underline" href={`#${s.id}`}>{s.title.replace(/^\d+\.\s*/, "")}</a></li>
          ))}
        </ol>
      </nav>
      {paper.sections.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="space-y-4 scroll-mt-6">
          <h2 id={`${s.id}-h`} className="font-serif text-3xl">{s.title}</h2>
          {s.blocks.map((b, i) => <BlockView key={i} b={b} />)}
        </section>
      ))}
    </>
  );
}
