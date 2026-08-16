import { z } from "zod";

const nullableMetricSchema = z.number().finite().nonnegative().nullable();

export const speedTestRecordV1Schema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().min(1).max(100),
  startedAt: z.string().datetime(),
  endedAt: z.string().datetime(),
  status: z.enum(["complete", "partial"]),
  mode: z.enum(["light", "standard", "detailed"]),
  engine: z.object({
    name: z.string().min(1),
    version: z.string().min(1),
    targetDescription: z.string().min(1),
  }),
  diagnosticVersion: z.string().min(1),
  comparison: z.object({
    baseResultId: z.string().nullable(),
    experimentId: z.string().nullable(),
    freeFixId: z.string().nullable(),
  }),
  context: z.object({
    accessType: z.enum(["fiber", "home_router", "cable", "mobile", "other", "unknown"]),
    connectionType: z.enum(["wifi", "ethernet", "mobile", "other", "unknown"]),
    purpose: z.enum(["general", "video", "video_call", "gaming", "multiple_devices", "unknown"]),
  }),
  metrics: z.object({
    downloadMbps: nullableMetricSchema,
    uploadMbps: nullableMetricSchema,
    idleLatencyMs: nullableMetricSchema,
    idleJitterMs: nullableMetricSchema,
    downloadLoadedLatencyMs: nullableMetricSchema,
    downloadLoadedJitterMs: nullableMetricSchema,
    uploadLoadedLatencyMs: nullableMetricSchema,
    uploadLoadedJitterMs: nullableMetricSchema,
    packetLossPercent: nullableMetricSchema,
  }),
  samples: z.record(z.string(), z.number().int().nonnegative()),
  traffic: z.object({
    estimatedMaxPayloadBytes: z.number().int().nonnegative(),
    observedPayloadBytes: z.number().int().nonnegative().nullable(),
    observedPayloadCoverage: z.enum([
      "download_only",
      "upload_only",
      "download_and_upload_bodies",
      "unknown",
    ]),
  }),
  durationMs: z.number().finite().nonnegative(),
  qualityFlags: z.array(z.string()),
});

export const useCaseStatusSchema = z.enum(["good", "unstable", "poor", "unknown"]);

export const diagnosisResultSchema = z.object({
  diagnosticVersion: z.string().min(1),
  overall: useCaseStatusSchema,
  measurementConfidence: z.enum(["high", "medium", "low"]),
  useCases: z.array(
    z.object({
      id: z.enum(["browsing", "video", "video_call", "gaming", "multiple_devices"]),
      status: useCaseStatusSchema,
      evidenceMetricKeys: z.array(z.string()),
      missingMetricKeys: z.array(z.string()),
    }),
  ),
  findings: z.array(
    z.object({
      code: z.string().min(1),
      observation: z.string().min(1),
      evidence: z.array(z.object({ metricKey: z.string(), formattedValue: z.string() })),
      candidateCauses: z.array(z.string()),
      diagnosisConfidence: z.enum(["medium", "low"]),
      freeFixIds: z.array(z.string()),
      nextExperimentId: z.string().min(1),
    }),
  ),
  limitations: z.array(z.string()),
});

export const persistedResultV1Schema = z.object({
  schemaVersion: z.literal(1),
  record: speedTestRecordV1Schema,
  diagnosisSnapshot: diagnosisResultSchema,
});

export type SpeedTestRecordV1 = z.infer<typeof speedTestRecordV1Schema>;
export type DiagnosisResult = z.infer<typeof diagnosisResultSchema>;
export type PersistedResultV1 = z.infer<typeof persistedResultV1Schema>;
export type UseCaseStatus = z.infer<typeof useCaseStatusSchema>;
export type MetricKey = keyof SpeedTestRecordV1["metrics"];
export type MeasurementMode = SpeedTestRecordV1["mode"];
export type MeasurementContext = SpeedTestRecordV1["context"];
