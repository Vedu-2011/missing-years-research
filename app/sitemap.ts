import type { MetadataRoute } from "next";
import { dataMode, loadDataset } from "@/lib/data/load";
import { verifiedWorks } from "@/lib/live/read";
import { MUSEUMS } from "@/lib/museums";
import { siteUrl } from "@/lib/site";

const PAGES = ["/", "/try", "/method", "/data", "/questions", "/about", "/experts", "/lens"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const works =
    dataMode() === "live"
      ? verifiedWorks().map((w) => `/work/${w.record.artwork.museum}/${encodeURIComponent(w.record.artwork.object_id)}`)
      : loadDataset().works.map((w) => `/work/${w.artwork.museum}/${encodeURIComponent(w.artwork.object_id)}`);
  const paths = [...PAGES, ...MUSEUMS.map((m) => `/museum/${m.slug}`), ...works];
  return paths.map((p) => ({ url: `${base}${p === "/" ? "" : p}` }));
}
