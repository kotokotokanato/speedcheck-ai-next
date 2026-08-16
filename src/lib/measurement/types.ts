import type { MeasurementContext, MeasurementMode, SpeedTestRecordV1 } from "@/domain/schema";

export type MeasurementPhase = "latency" | "download" | "upload" | "packet_loss" | "other";

export type MeasurementProgress = {
  phase: MeasurementPhase;
  stepIndex: number;
  totalSteps: number;
  provisional: Partial<SpeedTestRecordV1["metrics"]>;
};

export type RawMeasurementResult = {
  downloadBps: unknown;
  uploadBps: unknown;
  idleLatencyMs: unknown;
  idleJitterMs: unknown;
  downloadLoadedLatencyMs: unknown;
  downloadLoadedJitterMs: unknown;
  uploadLoadedLatencyMs: unknown;
  uploadLoadedJitterMs: unknown;
  packetLossRatio: unknown;
  samples: Record<string, number>;
  observedPayloadBytes: unknown;
  observedPayloadCoverage: SpeedTestRecordV1["traffic"]["observedPayloadCoverage"];
  durationMs: unknown;
  qualityFlags: string[];
};

export type MeasurementSessionOutcome =
  | { status: "complete"; raw: RawMeasurementResult }
  | {
      status: "partial";
      raw: RawMeasurementResult;
      missingMetricKeys: string[];
      errorCategory: string | null;
    }
  | { status: "failed"; errorCategory: string }
  | { status: "cancelled" }
  | {
      status: "interrupted";
      reason: "page_hidden" | "offline" | "connection_changed" | "unknown";
    };

export type MeasurementConfig = {
  mode: MeasurementMode;
  context: MeasurementContext;
  baseResultId: string | null;
  experimentId: string | null;
  freeFixId: string | null;
};

export interface SpeedTestEngine {
  run(
    config: MeasurementConfig,
    onProgress: (progress: MeasurementProgress) => void,
  ): Promise<MeasurementSessionOutcome>;
  cancel(): Promise<void> | void;
  dispose(): Promise<void> | void;
}

export type MeasurementUiState =
  | { name: "idle" }
  | { name: "preparing" }
  | { name: "running"; progress: MeasurementProgress }
  | { name: "finalizing" }
  | { name: "completed"; resultId: string }
  | { name: "partial"; resultId: string }
  | { name: "failed"; errorCategory: string }
  | { name: "cancelled" }
  | { name: "interrupted"; reason: string };
