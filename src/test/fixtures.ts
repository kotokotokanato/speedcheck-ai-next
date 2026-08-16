import { DIAGNOSTIC_VERSION } from "@/domain/normalize";
import type { SpeedTestRecordV1 } from "@/domain/schema";

export function createRecord(
  overrides: Omit<Partial<SpeedTestRecordV1>, "metrics"> & {
    metrics?: Partial<SpeedTestRecordV1["metrics"]>;
  } = {},
): SpeedTestRecordV1 {
  const base: SpeedTestRecordV1 = {
    schemaVersion: 1,
    id: "fixture-good",
    startedAt: "2026-08-16T12:00:00.000Z",
    endedAt: "2026-08-16T12:00:30.000Z",
    status: "complete",
    mode: "standard",
    engine: {
      name: "@cloudflare/speedtest",
      version: "1.13.0",
      targetDescription: "Cloudflare測定拠点までのブラウザHTTP通信",
    },
    diagnosticVersion: DIAGNOSTIC_VERSION,
    comparison: { baseResultId: null, experimentId: null, freeFixId: null },
    context: { accessType: "unknown", connectionType: "wifi", purpose: "general" },
    metrics: {
      downloadMbps: 100,
      uploadMbps: 20,
      idleLatencyMs: 25,
      idleJitterMs: 5,
      downloadLoadedLatencyMs: 40,
      downloadLoadedJitterMs: 8,
      uploadLoadedLatencyMs: 50,
      uploadLoadedJitterMs: 9,
      packetLossPercent: null,
    },
    samples: { idleLatency: 20, download: 8, upload: 8 },
    traffic: {
      estimatedMaxPayloadBytes: 108_400_000,
      observedPayloadBytes: 24_000_000,
      observedPayloadCoverage: "download_and_upload_bodies",
    },
    durationMs: 30_000,
    qualityFlags: [],
  };
  return { ...base, ...overrides, metrics: { ...base.metrics, ...overrides.metrics } };
}
