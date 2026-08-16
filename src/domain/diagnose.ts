import { DIAGNOSIS_RULES, type MetricRule, type UseCaseId } from "@/config/diagnosis-rules";
import type { DiagnosisResult, MetricKey, SpeedTestRecordV1, UseCaseStatus } from "@/domain/schema";
import type { RepeatabilityAssessment } from "@/domain/repeatability";
import { loadedLatencyIncrease } from "@/domain/normalize";

function evaluateMetric(value: number, rule: MetricRule): Exclude<UseCaseStatus, "unknown"> {
  if (rule.poorBelow !== undefined && value < rule.poorBelow) return "poor";
  if (rule.poorAtOrAbove !== undefined && value >= rule.poorAtOrAbove) return "poor";
  if (rule.unstableBelow !== undefined && value < rule.unstableBelow) return "unstable";
  if (rule.unstableAtOrAbove !== undefined && value >= rule.unstableAtOrAbove) return "unstable";
  return "good";
}

function assessUseCase(record: SpeedTestRecordV1, id: UseCaseId): DiagnosisResult["useCases"][number] {
  const rules = DIAGNOSIS_RULES[id];
  const knownStatuses: Exclude<UseCaseStatus, "unknown">[] = [];
  const evidenceMetricKeys: string[] = [];
  const missingMetricKeys: string[] = [];

  for (const rule of rules) {
    const value = record.metrics[rule.key];
    if (value === null) {
      if (rule.required) missingMetricKeys.push(rule.key);
      continue;
    }
    evidenceMetricKeys.push(rule.key);
    knownStatuses.push(evaluateMetric(value, rule));
  }

  let status: UseCaseStatus;
  if (knownStatuses.includes("poor")) status = "poor";
  else if (missingMetricKeys.length > 0) status = "unknown";
  else if (knownStatuses.includes("unstable")) status = "unstable";
  else status = "good";

  return { id, status, evidenceMetricKeys, missingMetricKeys };
}

function formatMetric(key: MetricKey, value: number): string {
  if (key.includes("Mbps")) return `${value.toFixed(1)} Mbps`;
  if (key === "packetLossPercent") return `${value.toFixed(1)}%`;
  if (key.includes("Jitter")) return `${value.toFixed(1)} ms`;
  return `${Math.round(value)} ms`;
}

function measurementConfidence(
  current: SpeedTestRecordV1,
  repeatability: RepeatabilityAssessment,
): DiagnosisResult["measurementConfidence"] {
  if (repeatability.status === "consistent") return "high";
  if (
    current.status === "complete" &&
    current.mode !== "light" &&
    current.qualityFlags.length === 0
  ) {
    return "medium";
  }
  return "low";
}

export function diagnose(input: {
  current: SpeedTestRecordV1;
  repeatability: RepeatabilityAssessment;
}): DiagnosisResult {
  const { current, repeatability } = input;
  const useCases = (Object.keys(DIAGNOSIS_RULES) as UseCaseId[]).map((id) =>
    assessUseCase(current, id),
  );
  const statuses = useCases.map(({ status }) => status);
  const overall: UseCaseStatus = statuses.includes("poor")
    ? "poor"
    : statuses.includes("unknown")
      ? "unknown"
      : statuses.includes("unstable")
        ? "unstable"
        : "good";

  const confidence = measurementConfidence(current, repeatability);
  const findingConfidence = confidence === "low" ? "low" : "medium";
  const findings: DiagnosisResult["findings"] = [];
  const downloadIncrease = loadedLatencyIncrease(
    current.metrics.downloadLoadedLatencyMs,
    current.metrics.idleLatencyMs,
  );
  const uploadIncrease = loadedLatencyIncrease(
    current.metrics.uploadLoadedLatencyMs,
    current.metrics.idleLatencyMs,
  );

  if (downloadIncrease !== null && downloadIncrease >= 100) {
    findings.push({
      code: "download_queue_delay",
      observation: `ダウンロード中の遅延が、アイドル時より${Math.round(downloadIncrease)} ms増えました。通信が混み合うと待ち時間が増える傾向があります。`,
      evidence: [
        { metricKey: "idleLatencyMs", formattedValue: formatMetric("idleLatencyMs", current.metrics.idleLatencyMs ?? 0) },
        { metricKey: "downloadLoadedLatencyMs", formattedValue: formatMetric("downloadLoadedLatencyMs", current.metrics.downloadLoadedLatencyMs ?? 0) },
      ],
      candidateCauses: ["同時に動いている通信", "Wi-Fi区間", "端末・ルーターの処理待ち", "回線経路上のキュー"],
      diagnosisConfidence: findingConfidence,
      freeFixIds: ["pause_other_traffic"],
      nextExperimentId: "same_place_quiet_network",
    });
  }

  if (uploadIncrease !== null && uploadIncrease >= 100) {
    findings.push({
      code: "upload_queue_delay",
      observation: `アップロード中の遅延が、アイドル時より${Math.round(uploadIncrease)} ms増えました。送信中に待ち時間が増える傾向があります。`,
      evidence: [
        { metricKey: "idleLatencyMs", formattedValue: formatMetric("idleLatencyMs", current.metrics.idleLatencyMs ?? 0) },
        { metricKey: "uploadLoadedLatencyMs", formattedValue: formatMetric("uploadLoadedLatencyMs", current.metrics.uploadLoadedLatencyMs ?? 0) },
      ],
      candidateCauses: ["クラウド同期や動画送信", "Wi-Fi区間", "端末・ルーターの処理待ち", "回線経路上のキュー"],
      diagnosisConfidence: findingConfidence,
      freeFixIds: ["pause_other_traffic"],
      nextExperimentId: "same_place_quiet_network",
    });
  }

  if (current.metrics.downloadMbps !== null && current.metrics.downloadMbps < 5) {
    findings.push({
      code: "low_download",
      observation: `下り速度は${current.metrics.downloadMbps.toFixed(1)} Mbpsでした。高画質動画などで余裕が少ない測定値です。`,
      evidence: [{ metricKey: "downloadMbps", formattedValue: formatMetric("downloadMbps", current.metrics.downloadMbps) }],
      candidateCauses: ["周囲のWi-Fi電波状況", "同時利用", "端末の状態", "契約回線・時間帯・経路"],
      diagnosisConfidence: findingConfidence,
      freeFixIds: [current.context.connectionType === "wifi" ? "move_near_router" : "repeat_same_conditions"],
      nextExperimentId: current.context.connectionType === "wifi" ? "near_router" : "repeatability_check",
    });
  }

  if (current.metrics.idleJitterMs !== null && current.metrics.idleJitterMs >= 40) {
    findings.push({
      code: "high_idle_jitter",
      observation: `アイドル時ジッターは${current.metrics.idleJitterMs.toFixed(1)} msで、応答時間のばらつきが大きい傾向です。`,
      evidence: [{ metricKey: "idleJitterMs", formattedValue: formatMetric("idleJitterMs", current.metrics.idleJitterMs) }],
      candidateCauses: ["Wi-Fi干渉", "同時通信", "端末負荷", "測定拠点までの経路変動"],
      diagnosisConfidence: findingConfidence,
      freeFixIds: ["repeat_same_conditions"],
      nextExperimentId: "repeatability_check",
    });
  }

  const limitations = [
    "この測定はCloudflare測定拠点までのブラウザHTTP通信です。ICMP Pingやゲーム・会議サービスのサーバーまでの遅延ではありません。",
    "1回のブラウザ測定だけでは、端末、Wi-Fi、ルーター、宅内配線、回線事業者、経路のどこで問題が起きたかを確定できません。",
  ];
  if (current.metrics.packetLossPercent === null) {
    limitations.push("パケットロスは、認証済みTURN環境がないため未計測です。0%を意味しません。");
  }
  if (repeatability.status !== "consistent") limitations.push(...repeatability.reasons);
  if (current.status === "partial") limitations.push("一部の指標だけで診断しています。未計測項目を正常とは扱っていません。");

  return {
    diagnosticVersion: current.diagnosticVersion,
    overall,
    measurementConfidence: confidence,
    useCases,
    findings,
    limitations: [...new Set(limitations)],
  };
}
