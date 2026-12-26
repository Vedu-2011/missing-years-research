import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { namesPrivatePerson } from "./private-name";

const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
/** The only words the repo may use for an expert who gave no permission. */
const ROLES = ["A provenance researcher", "A museum professional"];
const EXACT_DAY = /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? \d{1,2}\b/;
const CLOCK = /\b\d{1,2}:\d{2}\b/;
const GENDERED = /\b(?:he|she|his|her|hers|him)\b/i;

/** Rows of the table whose permission column does not say YES. */
function unnamedRows(file: string): string[] {
  return read(file).split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| #") && !l.startsWith("| Who") && !l.includes("**YES**"));
}

describe("experts without permission stay unidentifiable", () => {
  it.each(["docs/FEEDBACK.md", "docs/story/FEEDBACK.md"])("%s gives only a role, a month and the advice", (file) => {
    const rows = unnamedRows(file);
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      const who = row.split("|").map((c) => c.trim()).find((c) => /^A /.test(c)) ?? "";
      expect(ROLES.some((r) => who === `${r} (no permission to name or quote)`), who).toBe(true);
      expect(row).not.toMatch(EXACT_DAY);
      expect(row).not.toMatch(CLOCK);
      expect(row).not.toMatch(GENDERED);
    }
  });

  it.each(["docs/story/DEVPOST.md", "docs/story/DEVPOST.filled.md"])("%s gives only a role and the advice", (file) => {
    const rows = read(file).split("\n").filter((l) => ROLES.some((r) => l.startsWith(`- ${r}`)));
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row).not.toMatch(EXACT_DAY);
      expect(row).not.toMatch(GENDERED);
    }
  });

  it.each(["docs/FEEDBACK.md", "docs/story/FEEDBACK.md", "docs/story/DEVPOST.md", "docs/story/DEVPOST.filled.md"])("%s lists the unnamed experts first and the named person last", (file) => {
    const text = read(file);
    const named = text.search(/^(?:\| (?:\d+ \| )?|- \*\*)Professor Johanna Drucker/m);
    for (const role of ROLES) {
      const at = text.indexOf(role);
      expect(at, role).toBeGreaterThan(-1);
      expect(at, role).toBeLessThan(named);
    }
  });

  it("no line in the docs puts a day, a clock time or a school next to an unnamed expert", () => {
    const files = readdirSync(join(process.cwd(), "docs"), { recursive: true, encoding: "utf8" }).filter((f) => /\.(?:md|html|srt|txt)$/.test(f));
    expect(files.length).toBeGreaterThan(20);
    for (const file of files) {
      for (const line of read(join("docs", file)).split("\n")) {
        if (!/\b(?:a|the) (?:provenance researcher|museum professional)\b/i.test(line)) continue;
        expect(line, file).not.toMatch(EXACT_DAY);
        expect(line, file).not.toMatch(/\b\d{1,2}:\d{2} (?:AM|PM)\b/);
        expect(line, file).not.toMatch(/\b(?:University|College|Professor)\b/);
      }
    }
  });

  it("the /experts page shows only allowed roles", () => {
    const who = [...read("app/experts/page.tsx").matchAll(/^\s+who: "(.+)",$/gm)].map((m) => m[1]);
    expect(who.length).toBeGreaterThan(0);
    for (const w of who) expect(ROLES).toContain(w);
  });

  it("the name check catches titles and listed surnames, and allows the person who said yes", () => {
    expect(namesPrivatePerson("Professor Jane Example told me")).toBe(true);
    expect(namesPrivatePerson("I asked EXAMPLE about it", "other, example")).toBe(true);
    expect(namesPrivatePerson("Professor Johanna Drucker (UCLA)")).toBe(false);
    expect(namesPrivatePerson("A provenance researcher told me")).toBe(false);
  });
});
