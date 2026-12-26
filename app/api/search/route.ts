import { NextResponse } from "next/server";
import { allRows } from "@/lib/live/read";
import { dataMode } from "@/lib/data/load";
import { getMuseum } from "@/lib/museums";
import { parseQuery, runSearch } from "@/lib/live/search";

export async function GET(request: Request) {
  if (dataMode() !== "live") return NextResponse.json({ error: "Search runs on live data only." }, { status: 404 });
  const params = new URL(request.url).searchParams;
  try {
    const { total, items } = runSearch(allRows(), parseQuery((k) => params.get(k)));
    return NextResponse.json({
      total,
      items: items.map((r) => ({
        museum: r.museum,
        museumName: getMuseum(r.museum)?.name ?? r.museum,
        id: r.id,
        title: r.title,
        artist: r.artist,
        dateMade: r.dateMade,
        verified: r.verified,
        ruleGuess: r.ruleGuess,
        heldWholeWindow: r.heldWholeWindow,
        detail: r.detail,
      })),
    }, { headers: { "Cache-Control": "public, s-maxage=60" } });
  } catch (e) {
    console.error("search failed", e);
    return NextResponse.json({ error: "Search is not working right now. Please try again." }, { status: 500 });
  }
}
