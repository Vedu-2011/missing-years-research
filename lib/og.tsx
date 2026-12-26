import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 } as const;

interface Card {
  kicker: string;
  headline: string;
  line: string;
}

/** One share card: paper background, a strip of years with the 1933–1945 stretch left empty. */
export function shareCard({ kicker, headline, line }: Card): ImageResponse {
  const years = Array.from({ length: 24 }, (_, i) => 1926 + i);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f5f1e8", color: "#1f1c18", padding: 72 }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: "#6b2f2a", letterSpacing: 2, textTransform: "uppercase" }}>{kicker}</div>
          <div style={{ fontSize: 84, lineHeight: 1.05, marginTop: 24, fontStyle: "italic" }}>{headline}</div>
          <div style={{ fontSize: 36, color: "#57504a", marginTop: 28, maxWidth: 940 }}>{line}</div>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {years.map((y) => {
            const gap = y >= 1933 && y <= 1945;
            return <div key={y} style={{ flex: 1, height: 44, background: gap ? "#f3e2bf" : "#e6dcc6", borderBottom: gap ? "6px solid #c9902b" : "6px solid transparent" }} />;
          })}
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
