import type {
  MeasurementConfig,
  MeasurementProgress,
  MeasurementSessionOutcome,
  RawMeasurementResult,
  SpeedTestEngine,
} from "@/lib/measurement/types";

type MockScenario = "success" | "loaded_delay" | "partial" | "failed" | "slow_success";

function scenario(): MockScenario {
  if (typeof window === "undefined") return "success";
  return window.__SPEEDCHECK_MOCK_SCENARIO__ ?? "success";
}

function fixture(kind: MockScenario): RawMeasurementResult {
  const base: RawMeasurementResult = {
    downloadBps: 100_000_000,
    uploadBps: 20_000_000,
    idleLatencyMs: 25,
    idleJitterMs: 5,
    downloadLoadedLatencyMs: 40,
    downloadLoadedJitterMs: 8,
    uploadLoadedLatencyMs: 50,
    uploadLoadedJitterMs: 9,
    packetLossRatio: null,
    samples: {
      idleLatency: 20,
      download: 8,
      upload: 8,
      downloadLoadedLatency: 10,
      uploadLoadedLatency: 10,
      packetLoss: 0,
    },
    observedPayloadBytes: 24_000_000,
    observedPayloadCoverage: "download_and_upload_bodies",
    durationMs: 12_400,
    qualityFlags: [],
  };
  if (kind === "loaded_delay") return { ...base, idleLatencyMs: 20, downloadLoadedLatencyMs: 250 };
  if (kind === "partial") {
    return {
      ...base,
      uploadBps: null,
      uploadLoadedLatencyMs: null,
      uploadLoadedJitterMs: null,
      qualityFlags: ["partial_measurement"],
    };
  }
  return base;
}

export class MockSpeedTestAdapter implements SpeedTestEngine {
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private settle: ((value: MeasurementSessionOutcome) => void) | null = null;
  private cancelled = false;

  run(
    _config: MeasurementConfig,
    onProgress: (progress: MeasurementProgress) => void,
  ): Promise<MeasurementSessionOutcome> {
    const kind = scenario();
    const delay = kind === "slow_success" ? 1_200 : 80;
    const schedule = (callback: () => void, timeout: number) => {
      const timer = setTimeout(() => {
        this.timers.delete(timer);
        if (!this.cancelled) callback();
      }, timeout);
      this.timers.add(timer);
    };

    return new Promise((resolve) => {
      this.settle = resolve;
      schedule(
        () => onProgress({ phase: "latency", stepIndex: 1, totalSteps: 3, provisional: { idleLatencyMs: 25 } }),
        delay,
      );
      schedule(
        () => onProgress({ phase: "download", stepIndex: 2, totalSteps: 3, provisional: { downloadMbps: 100 } }),
        delay * 2,
      );
      schedule(() => {
        if (kind === "failed") resolve({ status: "failed", errorCategory: "provider_error" });
        else if (kind === "partial") {
          resolve({
            status: "partial",
            raw: fixture(kind),
            missingMetricKeys: ["uploadMbps", "uploadLoadedLatencyMs"],
            errorCategory: "provider_error",
          });
        } else resolve({ status: "complete", raw: fixture(kind) });
      }, delay * 3);
    });
  }

  cancel(): void {
    if (this.cancelled) return;
    this.cancelled = true;
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
    this.settle?.({ status: "cancelled" });
  }

  dispose(): void {
    this.cancel();
    this.settle = null;
  }
}
