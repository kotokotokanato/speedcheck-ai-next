import { describe, expect, it } from "vitest";
import { MEASUREMENT_MODES, calculatePayloadBytes, payloadMegabytes } from "@/config/measurement-modes";

describe("measurement mode payload budgets", () => {
  it.each([
    ["light", 30.4, 35],
    ["standard", 108.4, 120],
    ["detailed", 288.4, 300],
  ] as const)("keeps %s mode under its hard limit", (mode, expectedMb, limitMb) => {
    expect(payloadMegabytes(mode)).toBe(expectedMb);
    expect(calculatePayloadBytes(MEASUREMENT_MODES[mode].measurements)).toBeLessThanOrEqual(limitMb * 1_000_000);
    expect(MEASUREMENT_MODES[mode].measurements.some((step) => step.type === "packetLoss")).toBe(false);
  });
});
