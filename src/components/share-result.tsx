"use client";

import { useState } from "react";
import type { ResultViewModel } from "@/domain/view-model";
import { analytics } from "@/lib/analytics/events";

export function ShareResult({ view }: { view: ResultViewModel }) {
  const [status, setStatus] = useState("");
  const [manualText, setManualText] = useState<string | null>(null);
  const keyMetrics = view.metrics.slice(0, 3).map(({ label, value }) => `${label}: ${value}`).join(" / ");
  const text = `SpeedCheckAIの測定結果: ${view.overall.label}\n${keyMetrics}\nhttps://speedcheck-ai.com`;

  async function share() {
    setStatus("");
    setManualText(null);
    if (navigator.share) {
      try {
        await navigator.share({ title: "SpeedCheckAI 測定結果", text });
        setStatus("共有操作が完了しました。");
        analytics.track({ name: "share_completed", payload: { method: "web_share" } });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setManualText(text);
        setStatus("共有できませんでした。共有文を選択してコピーしてください。");
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus("共有文をコピーしました。");
      analytics.track({ name: "share_completed", payload: { method: "clipboard" } });
    } catch {
      setManualText(text);
      setStatus("コピーできませんでした。共有文を選択してコピーしてください。");
    }
  }

  return (
    <div>
      <button className="min-h-12 rounded-xl border-2 border-[var(--primary)] bg-white px-5 font-black text-[var(--primary)]" onClick={() => void share()} type="button">結果を共有</button>
      <p aria-live="polite" className="mt-2 text-sm" role="status">{status}</p>
      {manualText ? <textarea aria-label="手動コピー用の共有文" className="mt-3 min-h-32 w-full rounded-xl border border-[var(--border)] p-3" readOnly value={manualText} /> : null}
    </div>
  );
}
