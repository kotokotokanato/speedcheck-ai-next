import { MEASUREMENT_MODES, calculatePayloadBytes } from "@/config/measurement-modes";
import type { SpeedTestRecordV1 } from "@/domain/schema";
import type { MeasurementConfig, RawMeasurementResult } from "@/lib/measurement/types";

export const DIAGNOSTIC_VERSION = "2026.08.1";

export function nonNegativeOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

export function bpsToMbps(value: unknown): number | null {
  const valid = nonNegativeOrNull(value);
  return valid === null ? null : valid / 1_000_000;
}

export function ratioToPercent(value: unknown): number | null {
  const valid = nonNegativeOrNull(value);
  return valid === null || valid > 1 ? null : valid * 100;
}

export function normalizeMeasurement(
  raw: RawMeasurementResult,
  metadata: {
    id: string;
    startedAt: string;
    endedAt: string;
    status: "complete" | "partial";
    config: MeasurementConfig;
  },
): SpeedTestRecordV1 {
  const observedBytes = nonNegativeOrNull(raw.observedPayloadBytes);
  const duration = nonNegativeOrNull(raw.durationMs);

  return {
    schemaVersion: 1,
    id: metadata.id,
    startedAt: metadata.startedAt,
    endedAt: metadata.endedAt,
    status: metadata.status,
    mode: metadata.config.mode,
    engine: {
      name: "@cloudflare/speedtest",
      version: "1.13.0",
      targetDescription: "Cloudflare測定拠点までのブラウザHTTP通信",
    },
    diagnosticVersion: DIAGNOSTIC_VERSION,
    comparison: {
      baseResultId: metadata.config.baseResultId,
      experimentId: metadata.config.experimentId,
      freeFixId: metadata.config.freeFixId,
    },
    context: metadata.config.context,
    metrics: {
      downloadMbps: bpsToMbps(raw.downloadBps),
      uploadMbps: bpsToMbps(raw.uploadBps),
      idleLatencyMs: nonNegativeOrNull(raw.idleLatencyMs),
      idleJitterMs: nonNegativeOrNull(raw.idleJitterMs),
      downloadLoadedLatencyMs: nonNegativeOrNull(raw.downloadLoadedLatencyMs),
      downloadLoadedJitterMs: nonNegativeOrNull(raw.downloadLoadedJitterMs),
      uploadLoadedLatencyMs: nonNegativeOrNull(raw.uploadLoadedLatencyMs),
      uploadLoadedJitterMs: nonNegativeOrNull(raw.uploadLoadedJitterMs),
      packetLossPercent: ratioToPercent(raw.packetLossRatio),
    },
    samples: Object.fromEntries(
      Object.entries(raw.samples).filter((entry): entry is [string, number] => {
        const value = entry[1];
        return Number.isInteger(value) && value >= 0;
      }),
    ),
    traffic: {
      estimatedMaxPayloadBytes: calculatePayloadBytes(
        MEASUREMENT_MODES[metadata.config.mode].measurements,
      ),
      observedPayloadBytes: observedBytes === null ? null : Math.round(observedBytes),
      observedPayloadCoverage:
        observedBytes === null ? "unknown" : raw.observedPayloadCoverage,
    },
    durationMs: duration ?? 0,
    qualityFlags: [...new Set(raw.qualityFlags)],
  };
}

export function loadedLatencyIncrease(
  loaded: number | null,
  idle: number | null,
): number | null {
  if (loaded === null || idle === null) return null;
  return loaded - idle;
}
