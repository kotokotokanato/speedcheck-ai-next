import type { MetricKey, SpeedTestRecordV1 } from "@/domain/schema";

export type ComparisonDirection = "improved" | "worse" | "same" | "unknown";

const LOWER_IS_BETTER = new Set<MetricKey>([
  "idleLatencyMs",
  "idleJitterMs",
  "downloadLoadedLatencyMs",
  "downloadLoadedJitterMs",
  "uploadLoadedLatencyMs",
  "uploadLoadedJitterMs",
  "packetLossPercent",
]);

const ABSOLUTE_TOLERANCE: Partial<Record<MetricKey, number>> = {
  idleLatencyMs: 5,
  idleJitterMs: 2,
  downloadLoadedLatencyMs: 10,
  downloadLoadedJitterMs: 3,
  uploadLoadedLatencyMs: 10,
  uploadLoadedJitterMs: 3,
  packetLossPercent: 0.5,
};

export function compareMetric(key: MetricKey, before: number | null, after: number | null): ComparisonDirection {
  if (before === null || after === null) return "unknown";
  const tolerance = ABSOLUTE_TOLERANCE[key] ?? Math.max(before, after) * 0.05;
  const difference = after - before;
  if (Math.abs(difference) <= tolerance) return "same";
  const numericallyImproved = LOWER_IS_BETTER.has(key) ? difference < 0 : difference > 0;
  return numericallyImproved ? "improved" : "worse";
}

export function compareRecords(before: SpeedTestRecordV1, after: SpeedTestRecordV1) {
  const keys = Object.keys(before.metrics) as MetricKey[];
  return {
    baseResultId: before.id,
    currentResultId: after.id,
    differentMode: before.mode !== after.mode,
    differentConnection: before.context.connectionType !== after.context.connectionType,
    metrics: keys.map((key) => ({
      key,
      before: before.metrics[key],
      after: after.metrics[key],
      direction: compareMetric(key, before.metrics[key], after.metrics[key]),
    })),
  };
}
