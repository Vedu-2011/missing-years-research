import type { Metadata } from "next";
import Link from "next/link";
import { Newsreader, Public_Sans } from "next/font/google";
import { SampleBanner } from "@/components/SampleBanner";
import { dataMode } from "@/lib/data/load";
import { liveStats } from "@/lib/live/read";
import { tagline } from "@/lib/live/hero";
import { museumNamesText } from "@/lib/museums";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"], style: ["normal", "italic"] });
const publicSans = Public_Sans({ variable: "--font-public-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  alternates: { canonical: "./" },
  openGraph: { siteName: "Missing Years", type: "website" },
  twitter: { card: "summary_large_image" },
  title: { default: "Missing Years", template: "%s · Missing Years" },
  description:
    dataMode() === "live"
      ? tagline(liveStats())
      : "Museums publish who owned each artwork and when. Missing Years shows which European works have years between 1933 and 1945 with no record of an owner.",
};

const NAV = [
  { href: "/", label: "Works" },
  { href: "/explore", label: "Explore" },
  { href: "/try", label: "Try it" },
  { href: "/compare", label: "Compare" },
  { href: "/method", label: "Method" },
  { href: "/data", label: "Data" },
  { href: "/questions", label: "Questions" },
  { href: "/about", label: "About" },
  { href: "/experts", label: "Experts" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const sample = dataMode() === "sample";
  return (
    <html lang="en" className={`${newsreader.variable} ${publicSans.variable} antialiased`}>
      <body className="min-h-dvh flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded focus:bg-card focus:px-3 focus:py-2">
          Skip to content
        </a>
        {sample && <SampleBanner />}
        <header className="mx-auto w-full max-w-6xl px-5 sm:px-8 pt-6 pb-2 flex flex-wrap items-baseline justify-between gap-3">
          <Link href="/" className="font-serif text-2xl sm:text-3xl tracking-tight">
            Missing <em>Years</em>
          </Link>
          <nav aria-label="Main">
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-base">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="hover:underline underline-offset-4">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8 pb-20">
          {children}
        </main>
        <footer className="bg-paper-deep">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 py-8 text-sm text-ink-soft space-y-2">
            <p>
              A gap is not proof of wrongdoing. It means no record of who owned the work in those years has been published.
            </p>
            <p>
              Browsing a museum&apos;s own website?{" "}
              <Link href="/lens" className="underline underline-offset-4">
                Get the Missing Years lens for Chrome
              </Link>
              .
            </p>
            <p>
              Data: the museums&apos; own open data ({museumNamesText()}).
              Made by Vedhanth for InnovArt 2027.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
