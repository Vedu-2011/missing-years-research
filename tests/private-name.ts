/** People who gave written permission to be named (docs/FEEDBACK.md, quote permission = YES). */
const ALLOWED = ["Johanna Drucker"];

/**
 * True if the text names a person who should not be named. Two checks:
 *  - a title (Professor, Prof., Dr.) followed by a name that is not on the allowed list;
 *  - any surname in the PRIVATE_SURNAMES environment variable (comma separated), which is never written in the repo.
 */
export function namesPrivatePerson(text: string, surnames: string = process.env.PRIVATE_SURNAMES ?? ""): boolean {
  const titled = [...text.matchAll(/\b(?:[Pp]rofessor|[Pp]rof\.|Dr\.)\s+((?:\p{Lu}[\p{L}'’-]*\.?\s*)+)/gu)].map((m) => m[1].trim());
  if (titled.some((name) => !ALLOWED.some((a) => name.startsWith(a)))) return true;
  const secret = new Set(surnames.toLowerCase().split(",").map((s) => s.trim()).filter(Boolean));
  return (text.toLowerCase().match(/\p{L}+/gu) ?? []).some((w) => secret.has(w));
}
