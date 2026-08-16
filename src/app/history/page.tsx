import type { Metadata } from "next";
import { HistoryClient } from "@/components/history-client";

export const metadata: Metadata = {
  title: "測定履歴",
  description: "この端末内に保存されたSpeedCheckAIの測定履歴です。",
  robots: { index: false, follow: true },
  alternates: { canonical: "/history" },
};

export default function HistoryPage() {
  return <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16"><h1 className="text-4xl font-black">この端末の測定履歴</h1><p className="mt-4 max-w-3xl text-[var(--text-muted)]">ログインやクラウド同期は行いません。履歴はこの端末内だけに、最大20件または90日間の短い方まで保存します。</p><HistoryClient /></div>;
}
