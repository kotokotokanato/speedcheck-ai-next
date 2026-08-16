import { FREE_FIXES, type FreeFixId } from "@/config/free-fixes";
import { STATUS_PRESENTATION, USE_CASE_LABELS } from "@/config/status";
import type { DiagnosisResult, SpeedTestRecordV1 } from "@/domain/schema";

export type ResultViewModel = ReturnType<typeof buildResultViewModel>;

function metricText(value: number | null, unit: "Mbps" | "ms" | "%", decimals: number): string {
  return value === null ? "未計測" : `${value.toFixed(decimals)} ${unit}`;
}

export function buildResultViewModel(record: SpeedTestRecordV1, diagnosis: DiagnosisResult) {
  const presentation = STATUS_PRESENTATION[diagnosis.overall];
  const firstFinding = diagnosis.findings[0];
  const freeFixId = (firstFinding?.freeFixIds[0] ?? "repeat_same_conditions") as FreeFixId;
  const freeFix = FREE_FIXES[freeFixId];

  return {
    overall: {
      status: diagnosis.overall,
      label: presentation.label,
      symbol: presentation.symbol,
      conclusion:
        diagnosis.overall === "good"
          ? "今回測れた範囲では、主要な用途に大きな支障の兆候は見つかりませんでした。"
          : diagnosis.overall === "poor"
            ? "今回の測定では、用途によって支障につながり得る値が見つかりました。"
            : diagnosis.overall === "unstable"
              ? "今回は使える範囲ですが、通信状況によって不安定になる兆候があります。"
              : "判断に必要な指標がそろっていないため、良否を断定できません。",
    },
    primaryFreeFix: freeFix,
    metrics: [
      { key: "downloadMbps", label: "下り速度", value: metricText(record.metrics.downloadMbps, "Mbps", 1) },
      { key: "uploadMbps", label: "上り速度", value: metricText(record.metrics.uploadMbps, "Mbps", 1) },
      { key: "idleLatencyMs", label: "アイドル時遅延", value: metricText(record.metrics.idleLatencyMs, "ms", 0) },
      { key: "idleJitterMs", label: "アイドル時ジッター", value: metricText(record.metrics.idleJitterMs, "ms", 1) },
      { key: "downloadLoadedLatencyMs", label: "下り負荷中遅延", value: metricText(record.metrics.downloadLoadedLatencyMs, "ms", 0) },
      { key: "uploadLoadedLatencyMs", label: "上り負荷中遅延", value: metricText(record.metrics.uploadLoadedLatencyMs, "ms", 0) },
      { key: "packetLossPercent", label: "パケットロス", value: metricText(record.metrics.packetLossPercent, "%", 1) },
    ],
    useCases: diagnosis.useCases.map((useCase) => ({
      ...useCase,
      label: USE_CASE_LABELS[useCase.id],
      presentation: STATUS_PRESENTATION[useCase.status],
    })),
    findings: diagnosis.findings,
    limitations: diagnosis.limitations,
    measurementConfidence: diagnosis.measurementConfidence,
  };
}
