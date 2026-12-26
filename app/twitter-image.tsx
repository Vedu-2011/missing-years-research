import { OG_SIZE, shareCard } from "@/lib/og";

export const alt = "Missing Years: European artworks with years of no recorded owner between 1933 and 1945";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({ kicker: "Missing Years", headline: "Who owned it, 1933 to 1945?", line: "Museums publish ownership histories. This shows the years with no record." });
}
