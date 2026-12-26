import { OG_SIZE, shareCard } from "@/lib/og";

export const alt = "Missing Years: one artwork's ownership history, year by year";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({ kicker: "Missing Years · one work", headline: "Owners, year by year", line: "Every year of this work's history, and the years with no record." });
}
