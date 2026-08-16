import type {
  ConfigOptions,
  MeasurementConfig as CloudflareMeasurementConfig,
  MeasurementType,
  Results,
} from "@cloudflare/speedtest";
import { MEASUREMENT_MODES } from "@/config/measurement-modes";
import { bpsToMbps, nonNegativeOrNull } from "@/domain/normalize";
import type {
  MeasurementConfig,
  MeasurementPhase,
  MeasurementProgress,
  MeasurementSessionOutcome,
  RawMeasurementResult,
  SpeedTestEngine,
} from "@/lib/measurement/types";

const MIN_BANDWIDTH_DURATION_MS = 10;

export function buildCloudflareConfig(
  mode: MeasurementConfig["mode"],
): ConfigOptions {
  return {
    autoStart: false,
    downloadApiUrl: "https://speed.cloudflare.com/__down",
    uploadApiUrl: "https://speed.cloudflare.com/__up",
    measurements: MEASUREMENT_MODES[mode].measurements,
    measureDownloadLoadedLatency: true,
    measureUploadLoadedLatency: true,
    loadedLatencyThrottle: 400,
    bandwidthFinishRequestDuration: 1_000,
    bandwidthAbortRequestDuration: 15_000,
    latencyPercentile: 0.5,
    bandwidthPercentile: 0.9,
    bandwidthMinRequestDuration: MIN_BANDWIDTH_DURATION_MS,
    loadedRequestMinDuration: 250,
    loadedLatencyMaxPoints: 20,
    logMeasurementApiUrl: null,
    logAimApiUrl: null,
    includeCredentials: false,
  };
}

function phaseFromType(type: MeasurementType | CloudflareMeasurementConfig["type"]): MeasurementPhase {
  if (type === "latency") return "latency";
  if (type === "download") return "download";
  if (type === "upload") return "upload";
  if (type === "packetLoss" || type === "packetLossUnderLoad") return "packet_loss";
  return "other";
}

function validBandwidthPoints(results: Results, direction: "download" | "upload") {
  const points =
    direction === "download"
      ? results.getDownloadBandwidthPoints()
      : results.getUploadBandwidthPoints();
  return points.filter(
    (point) =>
      Number.isFinite(point.bps) &&
      point.bps >= 0 &&
      Number.isFinite(point.duration) &&
      point.duration >= MIN_BANDWIDTH_DURATION_MS,
  );
}

function resultToRaw(results: Results): RawMeasurementResult {
  const idlePoints = results.getUnloadedLatencyPoints().filter(Number.isFinite);
  const downloadLoadedPoints = results.getDownLoadedLatencyPoints().filter(Number.isFinite);
  const uploadLoadedPoints = results.getUpLoadedLatencyPoints().filter(Number.isFinite);
  const downloadPoints = validBandwidthPoints(results, "download");
  const uploadPoints = validBandwidthPoints(results, "upload");
  const observedDownload = downloadPoints
    .map((point) => point.transferSize)
    .filter((value) => Number.isFinite(value) && value > 0)
    .reduce((sum, value) => sum + value, 0);
  const observedUpload = uploadPoints
    .map((point) => point.bytes)
    .filter((value) => Number.isFinite(value) && value > 0)
    .reduce((sum, value) => sum + value, 0);
  const hasDownloadObservation = observedDownload > 0;
  const hasUploadObservation = observedUpload > 0;

  return {
    downloadBps: downloadPoints.length > 0 ? results.getDownloadBandwidth() : null,
    uploadBps: uploadPoints.length > 0 ? results.getUploadBandwidth() : null,
    idleLatencyMs: idlePoints.length >= 1 ? results.getUnloadedLatency() : null,
    idleJitterMs: idlePoints.length >= 2 ? results.getUnloadedJitter() : null,
    downloadLoadedLatencyMs:
      downloadLoadedPoints.length >= 1 ? results.getDownLoadedLatency() : null,
    downloadLoadedJitterMs:
      downloadLoadedPoints.length >= 2 ? results.getDownLoadedJitter() : null,
    uploadLoadedLatencyMs:
      uploadLoadedPoints.length >= 1 ? results.getUpLoadedLatency() : null,
    uploadLoadedJitterMs:
      uploadLoadedPoints.length >= 2 ? results.getUpLoadedJitter() : null,
    packetLossRatio: null,
    samples: {
      idleLatency: idlePoints.length,
      download: downloadPoints.length,
      upload: uploadPoints.length,
      downloadLoadedLatency: downloadLoadedPoints.length,
      uploadLoadedLatency: uploadLoadedPoints.length,
      packetLoss: 0,
    },
    observedPayloadBytes:
      hasDownloadObservation || hasUploadObservation
        ? observedDownload + observedUpload
        : null,
    observedPayloadCoverage:
      hasDownloadObservation && hasUploadObservation
        ? "download_and_upload_bodies"
        : hasDownloadObservation
          ? "download_only"
          : hasUploadObservation
            ? "upload_only"
            : "unknown",
    durationMs: results.getTotalDurationMs(),
    qualityFlags: [],
  };
}

function hasMeaningfulResult(raw: RawMeasurementResult): boolean {
  return (
    nonNegativeOrNull(raw.downloadBps) !== null ||
    nonNegativeOrNull(raw.uploadBps) !== null ||
    nonNegativeOrNull(raw.idleLatencyMs) !== null
  );
}

export class CloudflareSpeedTestAdapter implements SpeedTestEngine {
  private engine: import("@cloudflare/speedtest").default | null = null;
  private settle: ((outcome: MeasurementSessionOutcome) => void) | null = null;
  private settled = false;

  async run(
    config: MeasurementConfig,
    onProgress: (progress: MeasurementProgress) => void,
  ): Promise<MeasurementSessionOutcome> {
    if (this.engine) return { status: "failed", errorCategory: "already_running" };

    const { default: CloudflareSpeedTest } = await import("@cloudflare/speedtest");
    const mode = MEASUREMENT_MODES[config.mode];
    const engine = new CloudflareSpeedTest(buildCloudflareConfig(config.mode));
    this.engine = engine;

    return new Promise<MeasurementSessionOutcome>((resolve) => {
      this.settle = resolve;
      const settleOnce = (outcome: MeasurementSessionOutcome) => {
        if (this.settled) return;
        this.settled = true;
        resolve(outcome);
      };
      let currentStep = 0;
      let currentPhase: MeasurementPhase = "other";

      engine.onPhaseChange = ({ measurementId, measurement }) => {
        currentStep = measurementId + 1;
        currentPhase = phaseFromType(measurement.type);
        onProgress({
          phase: currentPhase,
          stepIndex: currentStep,
          totalSteps: mode.measurements.length,
          provisional: {},
        });
      };
      engine.onResultsChange = () => {
        const results = engine.results;
        const raw = resultToRaw(results);
        onProgress({
          phase: currentPhase,
          stepIndex: currentStep,
          totalSteps: mode.measurements.length,
          provisional: {
            downloadMbps: bpsToMbps(raw.downloadBps),
            uploadMbps: bpsToMbps(raw.uploadBps),
            idleLatencyMs: nonNegativeOrNull(raw.idleLatencyMs),
          },
        });
      };
      engine.onFinish = (results) => settleOnce({ status: "complete", raw: resultToRaw(results) });
      engine.onError = () => {
        const raw = resultToRaw(engine.results);
        settleOnce(
          hasMeaningfulResult(raw)
            ? {
                status: "partial",
                raw,
                missingMetricKeys: [],
                errorCategory: "provider_error",
              }
            : { status: "failed", errorCategory: "provider_error" },
        );
      };
      engine.play();
    });
  }

  cancel(): void {
    if (!this.engine || this.settled) return;
    this.settled = true;
    this.engine.pause();
    this.engine.onResultsChange = () => undefined;
    this.engine.onPhaseChange = () => undefined;
    this.engine.onFinish = () => undefined;
    this.engine.onError = () => undefined;
    this.settle?.({ status: "cancelled" });
  }

  dispose(): void {
    this.cancel();
    this.engine = null;
    this.settle = null;
  }
}
