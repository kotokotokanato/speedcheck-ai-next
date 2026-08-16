import { describe, expect, it } from "vitest";
import { bpsToMbps, loadedLatencyIncrease, nonNegativeOrNull, normalizeMeasurement, ratioToPercent } from "@/domain/normalize";
import type { RawMeasurementResult } from "@/lib/measurement/types";

const context = {
  mode: "light" as const,
  context: { accessType: "unknown" as const, connectionType: "unknown" as const, purpose: "unknown" as const },
  baseResultId: null,
  experimentId: null,
  freeFixId: null,
};

function raw(overrides: Partial<RawMeasurementResult> = {}): RawMeasurementResult {
  return {
    downloadBps: 100_000_000,
    uploadBps: 20_000_000,
    idleLatencyMs: 25,
    idleJitterMs: 5,
    downloadLoadedLatencyMs: 40,
    downloadLoadedJitterMs: 8,
    uploadLoadedLatencyMs: 50,
    uploadLoadedJitterMs: 9,
    packetLossRatio: null,
    samples: { download: 1 },
    observedPayloadBytes: null,
    observedPayloadCoverage: "unknown",
    durationMs: 1_000,
    qualityFlags: [],
    ...overrides,
  };
}

describe("measurement normalization", () => {
  it("converts units without rounding", () => {
    expect(bpsToMbps(12_345_678)).toBe(12.345678);
    expect(ratioToPercent(0.012)).toBe(1.2);
  });

  it("keeps measured zero distinct from missing and invalid values", () => {
    expect(nonNegativeOrNull(0)).toBe(0);
    expect(nonNegativeOrNull(undefined)).toBeNull();
    expect(nonNegativeOrNull(Number.NaN)).toBeNull();
    expect(nonNegativeOrNull(Number.POSITIVE_INFINITY)).toBeNull();
    expect(nonNegativeOrNull(-1)).toBeNull();
    expect(ratioToPercent(1.1)).toBeNull();
  });

  it("normalizes missing values to null and preserves real zero packet loss", () => {
    const missing = normalizeMeasurement(raw({ uploadBps: Number.NaN, packetLossRatio: null }), {
      id: "missing",
      startedAt: "2026-08-16T00:00:00.000Z",
      endedAt: "2026-08-16T00:00:01.000Z",
      status: "partial",
      config: context,
    });
    const zero = normalizeMeasurement(raw({ packetLossRatio: 0 }), {
      id: "zero",
      startedAt: "2026-08-16T00:00:00.000Z",
      endedAt: "2026-08-16T00:00:01.000Z",
      status: "complete",
      config: context,
    });
    expect(missing.metrics.uploadMbps).toBeNull();
    expect(missing.metrics.packetLossPercent).toBeNull();
    expect(zero.metrics.packetLossPercent).toBe(0);
  });

  it("computes direction-specific loaded latency increases", () => {
    expect(loadedLatencyIncrease(250, 20)).toBe(230);
    expect(loadedLatencyIncrease(null, 20)).toBeNull();
  });
});
