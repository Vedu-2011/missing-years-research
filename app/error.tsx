"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="pt-16 max-w-2xl">
      <h1 className="font-serif text-4xl">Something went wrong loading this page.</h1>
      <button type="button" onClick={reset} className="mt-6 rounded-full bg-ink px-5 py-3 text-paper">
        Try again
      </button>
    </div>
  );
}
