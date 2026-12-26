import { OG_SIZE, shareCard } from "@/lib/og";

export const alt = "Missing Years: paste an ownership history and see the gaps";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({ kicker: "Missing Years · Try it", headline: "Paste a history. See the gaps.", line: "Read any ownership history and see which years have no record." });
}
