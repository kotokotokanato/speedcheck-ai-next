import type { MeasurementConfig } from "@cloudflare/speedtest";
import type { MeasurementMode } from "@/domain/schema";

export type MeasurementModeDefinition = {
  id: MeasurementMode;
  label: string;
  description: string;
  durationLabel: string;
  hardLimitBytes: number;
  measurements: MeasurementConfig[];
};

const MB = 1_000_000;

export function calculatePayloadBytes(measurements: readonly MeasurementConfig[]): number {
  return measurements.reduce((total, measurement) => {
    if (measurement.type === "download" || measurement.type === "upload") {
      return total + measurement.bytes * measurement.count;
    }
    return total;
  }, 0);
}

export const MEASUREMENT_MODES: Record<MeasurementMode, MeasurementModeDefinition> = {
  light: {
    id: "light",
    label: "節約",
    description: "モバイル通信や簡易確認向け",
    durationLabel: "約15〜30秒",
    hardLimitBytes: 35 * MB,
    measurements: [
      { type: "latency", numPackets: 2 },
      { type: "download", bytes: 100_000, count: 2 },
      { type: "latency", numPackets: 10 },
      { type: "upload", bytes: 100_000, count: 2 },
      { type: "download", bytes: 1_000_000, count: 3 },
      { type: "upload", bytes: 1_000_000, count: 3 },
      { type: "download", bytes: 5_000_000, count: 3 },
      { type: "upload", bytes: 3_000_000, count: 3 },
    ],
  },
  standard: {
    id: "standard",
    label: "標準",
    description: "Wi-Fi・有線LANでの通常確認向け",
    durationLabel: "約30〜60秒",
    hardLimitBytes: 120 * MB,
    measurements: [
      { type: "latency", numPackets: 2 },
      { type: "download", bytes: 100_000, count: 2 },
      { type: "latency", numPackets: 18 },
      { type: "upload", bytes: 100_000, count: 2 },
      { type: "download", bytes: 1_000_000, count: 4 },
      { type: "upload", bytes: 1_000_000, count: 4 },
      { type: "download", bytes: 5_000_000, count: 4 },
      { type: "upload", bytes: 5_000_000, count: 4 },
      { type: "download", bytes: 20_000_000, count: 2 },
      { type: "upload", bytes: 10_000_000, count: 2 },
    ],
  },
  detailed: {
    id: "detailed",
    label: "詳細",
    description: "高速回線を詳しく確認したい場合",
    durationLabel: "約45〜90秒",
    hardLimitBytes: 300 * MB,
    measurements: [
      { type: "latency", numPackets: 2 },
      { type: "download", bytes: 100_000, count: 2 },
      { type: "latency", numPackets: 20 },
      { type: "upload", bytes: 100_000, count: 2 },
      { type: "download", bytes: 1_000_000, count: 4 },
      { type: "upload", bytes: 1_000_000, count: 4 },
      { type: "download", bytes: 5_000_000, count: 4 },
      { type: "upload", bytes: 5_000_000, count: 4 },
      { type: "download", bytes: 20_000_000, count: 3 },
      { type: "upload", bytes: 10_000_000, count: 3 },
      { type: "download", bytes: 50_000_000, count: 2 },
      { type: "upload", bytes: 25_000_000, count: 2 },
    ],
  },
};

export function payloadMegabytes(mode: MeasurementMode): number {
  return calculatePayloadBytes(MEASUREMENT_MODES[mode].measurements) / MB;
}
