import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultsClient } from "@/components/results-client";

export const metadata: Metadata = {
  title: "測定結果",
  description: "SpeedCheckAIの端末内測定結果です。",
  robots: { index: false, follow: true },
  alternates: { canonical: "/results" },
};

export default function ResultsPage() {
  return <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-16" role="status"><h1 className="text-3xl font-black">結果を復元しています</h1><p className="mt-3">端末内に保存された結果を確認しています。</p></div>}><ResultsClient /></Suspense>;
}
