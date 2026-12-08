import { describe, expect, it } from "vitest";
import { initials, oneDecimal, percent, signedPoints } from "@/lib/format";
import { positionLabel } from "@/lib/positions";

describe("format helpers", () => {
  it("formats percentages and decimals", () => {
    expect(percent(86.25)).toBe("86%");
    expect(oneDecimal(16)).toBe("16.0");
    expect(signedPoints(16)).toBe("+16 pp");
    expect(signedPoints(-3)).toBe("-3 pp");
  });

  it("builds initials", () => {
    expect(initials("Lucas", "Moreau")).toBe("LM");
  });
});

describe("positionLabel", () => {
  it("maps known codes and falls back to the raw value", () => {
    expect(positionLabel("OUTSIDE_HITTER")).toBe("Outside hitter");
    expect(positionLabel("UNKNOWN")).toBe("UNKNOWN");
  });
});
