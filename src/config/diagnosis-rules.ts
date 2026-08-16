import type { MetricKey } from "@/domain/schema";

export type UseCaseId = "browsing" | "video" | "video_call" | "gaming" | "multiple_devices";

export type MetricRule = {
  key: MetricKey;
  required: boolean;
  poorBelow?: number;
  unstableBelow?: number;
  unstableAtOrAbove?: number;
  poorAtOrAbove?: number;
  source: string;
};

const packetLossRule: MetricRule = {
  key: "packetLossPercent",
  required: false,
  unstableAtOrAbove: 1,
  poorAtOrAbove: 2,
  source: "Zoom公式統計の2%以下推奨を参考にした製品判断",
};

export const DIAGNOSIS_RULES: Record<UseCaseId, readonly MetricRule[]> = {
  browsing: [
    { key: "downloadMbps", required: true, poorBelow: 1, unstableBelow: 5, source: "SpeedCheckAI製品判断" },
    { key: "idleLatencyMs", required: true, unstableAtOrAbove: 150, poorAtOrAbove: 300, source: "Meet公式RTT目安と製品判断" },
    { key: "idleJitterMs", required: false, unstableAtOrAbove: 20, poorAtOrAbove: 40, source: "Zoom公式40ms以下と製品判断" },
    packetLossRule,
  ],
  video: [
    { key: "downloadMbps", required: true, poorBelow: 2.5, unstableBelow: 5, source: "YouTube公式720p/1080p推奨速度" },
    { key: "downloadLoadedLatencyMs", required: true, unstableAtOrAbove: 100, poorAtOrAbove: 250, source: "Cloudflare AIM区分を参考にした製品判断" },
    packetLossRule,
  ],
  video_call: [
    { key: "downloadMbps", required: true, poorBelow: 1.8, unstableBelow: 4, source: "Zoom/Google Meet公式帯域" },
    { key: "uploadMbps", required: true, poorBelow: 1.7, unstableBelow: 2.6, source: "Zoom/Google Meet公式帯域" },
    { key: "idleLatencyMs", required: true, unstableAtOrAbove: 100, poorAtOrAbove: 300, source: "Google Meet公式RTT目安" },
    { key: "idleJitterMs", required: true, unstableAtOrAbove: 20, poorAtOrAbove: 40, source: "Zoom公式40ms以下と製品判断" },
    { key: "downloadLoadedLatencyMs", required: true, unstableAtOrAbove: 100, poorAtOrAbove: 250, source: "Cloudflare AIM区分を参考にした製品判断" },
    { key: "uploadLoadedLatencyMs", required: true, unstableAtOrAbove: 100, poorAtOrAbove: 250, source: "Cloudflare AIM区分を参考にした製品判断" },
    packetLossRule,
  ],
  gaming: [
    { key: "downloadMbps", required: true, poorBelow: 5, unstableBelow: 15, source: "GeForce NOW公式HD要件を参考にした製品判断" },
    { key: "uploadMbps", required: true, poorBelow: 1, unstableBelow: 3, source: "SpeedCheckAI製品判断" },
    { key: "idleLatencyMs", required: true, unstableAtOrAbove: 40, poorAtOrAbove: 80, source: "GeForce NOW公式遅延要件" },
    { key: "idleJitterMs", required: true, unstableAtOrAbove: 10, poorAtOrAbove: 30, source: "SpeedCheckAI製品判断" },
    { key: "downloadLoadedLatencyMs", required: true, unstableAtOrAbove: 100, poorAtOrAbove: 250, source: "Cloudflare AIM区分を参考にした製品判断" },
    packetLossRule,
  ],
  multiple_devices: [
    { key: "downloadMbps", required: true, poorBelow: 10, unstableBelow: 25, source: "複数用途の同時利用を想定した製品判断" },
    { key: "uploadMbps", required: true, poorBelow: 2.6, unstableBelow: 5, source: "複数用途の同時利用を想定した製品判断" },
    { key: "downloadLoadedLatencyMs", required: true, unstableAtOrAbove: 100, poorAtOrAbove: 250, source: "Cloudflare AIM区分を参考にした製品判断" },
    { key: "uploadLoadedLatencyMs", required: true, unstableAtOrAbove: 100, poorAtOrAbove: 250, source: "Cloudflare AIM区分を参考にした製品判断" },
    packetLossRule,
  ],
};
