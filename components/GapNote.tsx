export function GapNote({ compact = false }: { compact?: boolean }) {
  return (
    <p className={`rounded-xl bg-gap-soft/60 text-ink ${compact ? "px-4 py-3 text-sm" : "px-5 py-4 text-base"}`}>
      <strong className="font-semibold">A gap is not proof of wrongdoing.</strong> It only means no record of who owned the work
      in those years has been published. Many gaps are just lost paperwork.
    </p>
  );
}
