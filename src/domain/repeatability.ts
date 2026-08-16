import type { SpeedTestRecordV1 } from "@/domain/schema";

export type RepeatabilityAssessment = {
  status: "consistent" | "inconsistent" | "not_comparable";
  reasons: string[];
};

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

function relativeDifference(a: number, b: number): number {
  const larger = Math.max(a, b);
  return larger === 0 ? 0 : Math.abs(a - b) / larger;
}

export function assessRepeatability(
  current: SpeedTestRecordV1,
  previous?: SpeedTestRecordV1 | null,
): RepeatabilityAssessment {
  if (!previous) return { status: "not_comparable", reasons: ["比較できる前回結果がありません。"] };
  if (current.mode === "light" || previous.mode === "light") {
    return { status: "not_comparable", reasons: ["節約モードは高信頼の再現性判定に使いません。"] };
  }
  if (current.qualityFlags.length > 0 || previous.qualityFlags.length > 0) {
    return { status: "not_comparable", reasons: ["品質上の注意がある測定は比較対象外です。"] };
  }
  const elapsed = Math.abs(new Date(current.endedAt).getTime() - new Date(previous.endedAt).getTime());
  if (!Number.isFinite(elapsed) || elapsed > FIFTEEN_MINUTES_MS) {
    return { status: "not_comparable", reasons: ["2回の測定が15分以内ではありません。"] };
  }

  const required = [
    current.metrics.downloadMbps,
    previous.metrics.downloadMbps,
    current.metrics.uploadMbps,
    previous.metrics.uploadMbps,
    current.metrics.idleLatencyMs,
    previous.metrics.idleLatencyMs,
    current.metrics.idleJitterMs,
    previous.metrics.idleJitterMs,
  ];
  if (required.some((value) => value === null)) {
    return { status: "not_comparable", reasons: ["再現性判定に必要な値が不足しています。"] };
  }

  const [downloadA, downloadB, uploadA, uploadB, latencyA, latencyB, jitterA, jitterB] =
    required as number[];
  const differences = [
    relativeDifference(downloadA, downloadB) <= 0.2,
    relativeDifference(uploadA, uploadB) <= 0.2,
    Math.abs(latencyA - latencyB) <= 20,
    Math.abs(jitterA - jitterB) <= 10,
  ];

  return differences.every(Boolean)
    ? { status: "consistent", reasons: ["15分以内の2回で主要指標が許容差内でした。"] }
    : { status: "inconsistent", reasons: ["2回の主要指標に許容差を超える違いがあります。"] };
}
