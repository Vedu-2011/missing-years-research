// Calm, distinct owner colors (text on them is ink or white as noted). No owner gets the gap color.
const OWNER_COLORS = [
  { bg: "#3f5f7a", fg: "#ffffff" },
  { bg: "#7c8f6a", fg: "#ffffff" },
  { bg: "#8a5a7a", fg: "#ffffff" },
  { bg: "#2f6f6a", fg: "#ffffff" },
  { bg: "#a0704f", fg: "#ffffff" },
  { bg: "#5b5f8f", fg: "#ffffff" },
] as const;

export interface OwnerColor {
  bg: string;
  fg: string;
}

/** Same owner -> same color everywhere on a page. Order = order the owner first appears. */
export function ownerColors(owners: readonly string[]): Map<string, OwnerColor> {
  const unique = [...new Set(owners)];
  return new Map(unique.map((o, i) => [o, OWNER_COLORS[i % OWNER_COLORS.length]]));
}

/** Up to two capital letters from an owner's name ("Jakob Sternau" -> "JS"), so owners are not told apart by color alone. */
export function initials(owner: string): string {
  const letters = owner
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}]+/u, ""))
    .filter((w) => /^\p{Lu}/u.test(w))
    .map((w) => w[0]);
  const picked = letters.length > 2 ? [letters[0], letters[letters.length - 1]] : letters;
  return picked.join("") || (owner.match(/\p{L}/u)?.[0] ?? "?").toUpperCase();
}
