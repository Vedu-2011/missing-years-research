/** Public address of the site. Set NEXT_PUBLIC_SITE_URL once the real domain is chosen. */
export function siteUrl(): string {
  const set = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!set) return "http://localhost:3060";
  return set.startsWith("http") ? set : `https://${set}`;
}
