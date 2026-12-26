import { describe, expect, it } from "vitest";
import { SEIZURE_WORDS } from "@/lib/live/seizure";

describe("SEIZURE_WORDS", () => {
  it("matches word starts", () => {
    expect(SEIZURE_WORDS.test("Seized by the Gestapo in 1938")).toBe(true);
    expect(SEIZURE_WORDS.test("sold under duress")).toBe(true);
  });
  it("does not match inside another word", () => {
    expect(SEIZURE_WORDS.test("a reinforced frame")).toBe(false);
  });
});
