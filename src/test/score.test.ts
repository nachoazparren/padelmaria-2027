import { describe, expect, it } from "vitest";
import { matchOutcome } from "../lib/score";

describe("matchOutcome", () => {
  it("gana en dos sets", () => expect(matchOutcome("6-4 6-2")).toBe("win"));
  it("pierde en dos sets", () => expect(matchOutcome("4-6 2-6")).toBe("loss"));
  it("gana a tres sets", () => expect(matchOutcome("2-6 6-0 7-5")).toBe("win"));
  it("el desempate entre paréntesis no cuenta como set", () => {
    expect(matchOutcome("6-2 5-7 7-6 (11-9)")).toBe("win");
    expect(matchOutcome("7-5 7-6 (8-6)")).toBe("win");
    expect(matchOutcome("6-7 (2-7) 4-6")).toBe("loss");
  });
});
