import type { UseCaseStatus } from "@/domain/schema";

export const STATUS_PRESENTATION: Record<
  UseCaseStatus,
  { label: string; shortLabel: string; symbol: string; ariaLabel: string }
> = {
  good: {
    label: "今回の測定範囲では良好",
    shortLabel: "良好",
    symbol: "✓",
    ariaLabel: "良好",
  },
  unstable: {
    label: "不安定になる可能性あり",
    shortLabel: "要注意",
    symbol: "△",
    ariaLabel: "注意が必要",
  },
  poor: {
    label: "支障が出る可能性あり",
    shortLabel: "要改善",
    symbol: "!",
    ariaLabel: "支障が出る可能性あり",
  },
  unknown: {
    label: "判断に必要な情報が不足",
    shortLabel: "判断保留",
    symbol: "?",
    ariaLabel: "判断に必要な情報が不足",
  },
};

export const USE_CASE_LABELS = {
  browsing: "Web閲覧・普段使い",
  video: "動画視聴",
  video_call: "ビデオ通話",
  gaming: "オンラインゲーム",
  multiple_devices: "複数台での同時利用",
} as const;
