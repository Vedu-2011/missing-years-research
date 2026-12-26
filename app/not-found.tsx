import Link from "next/link";

export default function NotFound() {
  return (
    <div className="pt-16 max-w-2xl">
      <h1 className="font-serif text-4xl sm:text-5xl">That page isn&apos;t here.</h1>
      <p className="mt-4 text-lg">
        The work or museum may not be in this data yet.{" "}
        <Link href="/" className="underline">
          Go back to all works
        </Link>
        .
      </p>
    </div>
  );
}
