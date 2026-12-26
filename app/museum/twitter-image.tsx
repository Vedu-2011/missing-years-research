import { OG_SIZE, shareCard } from "@/lib/og";

export const alt = "Missing Years: works from one museum with years of no recorded owner";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({ kicker: "Missing Years · one museum", headline: "Works with missing years", line: "From the museum's own open data. A gap is not proof of wrongdoing." });
}
