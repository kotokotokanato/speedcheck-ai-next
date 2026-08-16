"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@/components/use-hydrated";
import { MEASUREMENT_MODES, payloadMegabytes } from "@/config/measurement-modes";
import type { MeasurementContext, MeasurementMode } from "@/domain/schema";
import { createSpeedTestEngine } from "@/lib/measurement/engine-provider";
import { MeasurementSessionController } from "@/lib/measurement/session-controller";
import type { MeasurementProgress, MeasurementUiState } from "@/lib/measurement/types";
import { finalizeAndSaveResult } from "@/lib/result-service";
import { findResult } from "@/lib/storage/results-storage";
import { analytics } from "@/lib/analytics/events";

const INITIAL_CONTEXT: MeasurementContext = {
  accessType: "unknown",
  connectionType: "unknown",
  purpose: "unknown",
};

const PHASE_LABELS = {
  latency: "基準となる遅延を確認中",
  download: "ダウンロードを測定中",
  upload: "アップロードを測定中",
  packet_loss: "パケットロスを測定中",
  other: "測定を進めています",
} as const;

export function MeasurementPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [context, setContext] = useState<MeasurementContext>(INITIAL_CONTEXT);
  const [mode, setMode] = useState<MeasurementMode>("light");
  const [detailedConfirmed, setDetailedConfirmed] = useState(false);
  const [state, setState] = useState<MeasurementUiState>({ name: "idle" });
  const [liveMessage, setLiveMessage] = useState("");
  const controllerRef = useRef<MeasurementSessionController | null>(null);
  const hydrated = useHydrated();

  const baseResultId = searchParams.get("base");
  const experimentId = searchParams.get("experiment");
  const freeFixId = searchParams.get("fix");
  const busy = ["preparing", "running", "finalizing"].includes(state.name);

  useEffect(() => {
    return () => {
      void controllerRef.current?.dispose();
    };
  }, []);

  const connection = hydrated ? navigator.connection : undefined;
  const networkNotice =
    connection?.saveData || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "")
      ? "データセーバーまたはモバイル通信の可能性があるため、節約モードを提案しています。"
      : null;

  function updateContext<Key extends keyof MeasurementContext>(key: Key, value: MeasurementContext[Key]) {
    setContext((current) => ({ ...current, [key]: value }));
    if (key === "connectionType") {
      if (value === "wifi" || value === "ethernet") setMode("standard");
      else setMode("light");
    }
  }

  async function startMeasurement() {
    if (busy) return;
    if (mode === "detailed" && !detailedConfirmed) {
      setState({ name: "failed", errorCategory: "detailed_confirmation_required" });
      return;
    }

    const controller = new MeasurementSessionController(createSpeedTestEngine);
    controllerRef.current = controller;
    const startedAt = new Date().toISOString();
    setState({ name: "preparing" });
    setLiveMessage("測定を準備しています。ページを開いたままにしてください。");
    analytics.track({
      name: "measurement_started",
      payload: { mode, connectionKnown: context.connectionType !== "unknown" },
    });
    if (baseResultId) {
      analytics.track({ name: "retest_started", payload: { mode, hasFreeFix: Boolean(freeFixId) } });
    }

    const interrupt = async (reason: "page_hidden" | "offline" | "connection_changed") => {
      if (!controller.isRunning) return;
      await controller.cancel();
      setState({ name: "interrupted", reason });
      setLiveMessage("測定を中断しました。結果は保存していません。");
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") void interrupt("page_hidden");
    };
    const onOffline = () => void interrupt("offline");
    const onConnectionChange: EventListener = () => void interrupt("connection_changed");
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("offline", onOffline);
    navigator.connection?.addEventListener?.("change", onConnectionChange);

    try {
      const outcome = await controller.run(
        { mode, context, baseResultId, experimentId, freeFixId },
        (progress: MeasurementProgress) => {
          setState({ name: "running", progress });
          setLiveMessage(PHASE_LABELS[progress.phase]);
        },
      );
      if (outcome.status === "complete" || outcome.status === "partial") {
        setState({ name: "finalizing" });
        setLiveMessage(outcome.status === "complete" ? "測定が完了しました。結果を保存しています。" : "一部の測定が完了しました。未計測を区別して保存しています。");
        const previous = baseResultId ? findResult(baseResultId).result?.record : null;
        const { persisted } = finalizeAndSaveResult({
          raw: outcome.raw,
          status: outcome.status,
          config: { mode, context, baseResultId, experimentId, freeFixId },
          previous,
          startedAt,
          endedAt: new Date().toISOString(),
        });
        if (outcome.status === "complete") setState({ name: "completed", resultId: persisted.record.id });
        else setState({ name: "partial", resultId: persisted.record.id });
        analytics.track({
          name: "measurement_completed",
          payload: { mode, status: outcome.status, confidence: persisted.diagnosisSnapshot.measurementConfidence },
        });
        router.push(`/results?id=${encodeURIComponent(persisted.record.id)}`);
      } else if (outcome.status === "failed") {
        setState({ name: "failed", errorCategory: outcome.errorCategory });
        setLiveMessage("測定に失敗しました。結果は保存していません。");
        analytics.track({ name: "measurement_failed", payload: { mode, category: outcome.errorCategory } });
      } else if (outcome.status === "cancelled") {
        setState({ name: "cancelled" });
        setLiveMessage("測定を中止しました。結果は保存していません。");
        analytics.track({ name: "measurement_cancelled", payload: { mode, cause: "user_or_session" } });
      } else {
        setState({ name: "interrupted", reason: outcome.reason });
        setLiveMessage("測定を中断しました。結果は保存していません。");
        analytics.track({ name: "measurement_failed", payload: { mode, category: `interrupted_${outcome.reason}` } });
      }
    } catch {
      setState({ name: "failed", errorCategory: "unexpected_error" });
      setLiveMessage("測定に失敗しました。結果は保存していません。");
      analytics.track({ name: "measurement_failed", payload: { mode, category: "unexpected_error" } });
    } finally {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("offline", onOffline);
      navigator.connection?.removeEventListener?.("change", onConnectionChange);
    }
  }

  async function cancelMeasurement() {
    await controllerRef.current?.cancel();
    setState({ name: "cancelled" });
    setLiveMessage("測定を中止しました。結果は保存していません。");
  }

  function reset() {
    setState({ name: "idle" });
    setLiveMessage("");
  }

  const progress = state.name === "running" ? state.progress : null;

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-10" data-hydrated={hydrated ? "true" : "false"}>
      <div aria-atomic="true" aria-live="polite" className="sr-only" role="status">
        {liveMessage}
      </div>

      <div className="mb-8">
        <p className="font-bold text-[var(--primary)]">測定の準備</p>
        <h2 className="mt-2 text-3xl font-black">通信量と条件を確認</h2>
        <p className="mt-3 max-w-3xl text-[var(--text-muted)]">
          質問はすべて任意です。回答によって測定値を書き換えたり、「わからない」を不利な条件に置き換えたりしません。
        </p>
      </div>

      <div aria-disabled={busy} className="grid gap-8">
        <fieldset disabled={busy}>
          <legend className="text-lg font-black">任意の利用状況</legend>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <label className="grid gap-2 font-bold">
              回線種別
              <select className="min-h-12 rounded-xl border border-[var(--border)] bg-white px-3" onChange={(event) => updateContext("accessType", event.target.value as MeasurementContext["accessType"])} value={context.accessType}>
                <option value="unknown">わからない／回答しない</option>
                <option value="fiber">光回線</option>
                <option value="home_router">ホームルーター</option>
                <option value="cable">ケーブル回線</option>
                <option value="mobile">モバイル回線</option>
                <option value="other">その他</option>
              </select>
            </label>
            <label className="grid gap-2 font-bold">
              接続方法
              <select className="min-h-12 rounded-xl border border-[var(--border)] bg-white px-3" onChange={(event) => updateContext("connectionType", event.target.value as MeasurementContext["connectionType"])} value={context.connectionType}>
                <option value="unknown">わからない／回答しない</option>
                <option value="wifi">Wi-Fi</option>
                <option value="ethernet">有線LAN</option>
                <option value="mobile">モバイル通信</option>
                <option value="other">その他</option>
              </select>
            </label>
            <label className="grid gap-2 font-bold">
              主な用途
              <select className="min-h-12 rounded-xl border border-[var(--border)] bg-white px-3" onChange={(event) => updateContext("purpose", event.target.value as MeasurementContext["purpose"])} value={context.purpose}>
                <option value="unknown">わからない／回答しない</option>
                <option value="general">普段使い</option>
                <option value="video">動画視聴</option>
                <option value="video_call">ビデオ通話</option>
                <option value="gaming">オンラインゲーム</option>
                <option value="multiple_devices">複数台で同時利用</option>
              </select>
            </label>
          </div>
        </fieldset>

        <fieldset disabled={busy}>
          <legend className="text-lg font-black">通信量モード</legend>
          {networkNotice ? <p className="mt-3 rounded-xl bg-cyan-50 p-3 text-sm font-bold text-cyan-950">{networkNotice}</p> : null}
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {(Object.values(MEASUREMENT_MODES)).map((definition) => (
              <label className={`relative grid min-h-44 cursor-pointer rounded-2xl border-2 p-5 ${mode === definition.id ? "border-[var(--primary)] bg-blue-50" : "border-[var(--border)]"}`} key={definition.id}>
                <span className="flex items-center gap-3">
                  <input checked={mode === definition.id} name="mode" onChange={() => setMode(definition.id)} type="radio" value={definition.id} />
                  <strong className="text-xl">{definition.label}</strong>
                </span>
                <span className="mt-2 text-sm text-[var(--text-muted)]">{definition.description}</span>
                <span className="mt-4 font-bold">{definition.durationLabel}</span>
                <span className="text-sm">測定用ペイロード最大目安 {payloadMegabytes(definition.id).toFixed(1)} MB</span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-[var(--text-muted)]">
            1 MB = 1,000,000 bytes。HTTP/TLSヘッダー、0-byte遅延リクエスト等のオーバーヘッドは含まず、実際の通信量は目安より増える場合があります。
          </p>
          {mode === "detailed" ? (
            <label className="mt-4 flex min-h-12 items-start gap-3 rounded-xl bg-amber-50 p-4 font-bold text-amber-950">
              <input checked={detailedConfirmed} className="mt-1 size-5" onChange={(event) => setDetailedConfirmed(event.target.checked)} type="checkbox" />
              詳細モードでは測定用ペイロードが最大288.4 MBになることを確認しました
            </label>
          ) : null}
        </fieldset>
      </div>

      <div className="mt-8 rounded-2xl bg-[var(--surface-muted)] p-5">
        <p className="font-bold">外部通信と中止について</p>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          開始後、ブラウザからCloudflareへ測定通信を直接送ります。同社がIPアドレス等を処理し得ます。SpeedCheckAIから測定結果ログは送信しません。測定中はいつでも中止できます。
        </p>
      </div>

      {progress ? (
        <div aria-busy="true" className="mt-8 rounded-2xl border border-[var(--border)] p-5">
          <p className="text-lg font-black">{PHASE_LABELS[progress.phase]}</p>
          <label className="mt-4 block font-bold" htmlFor="measurement-progress">測定ステップ {progress.stepIndex}/{progress.totalSteps}</label>
          <progress className="mt-2 h-4 w-full" id="measurement-progress" max={progress.totalSteps} value={progress.stepIndex} />
          <p className="mt-3 text-sm text-[var(--text-muted)]">ページを開いたままにしてください。表示中の値は暫定値です。</p>
          <dl className="mt-4 flex flex-wrap gap-3 text-sm">
            {progress.provisional.downloadMbps !== undefined ? <div className="rounded-lg bg-blue-50 px-3 py-2"><dt>暫定の下り</dt><dd className="font-black">{progress.provisional.downloadMbps?.toFixed(1) ?? "未計測"} Mbps</dd></div> : null}
            {progress.provisional.idleLatencyMs !== undefined ? <div className="rounded-lg bg-blue-50 px-3 py-2"><dt>暫定の遅延</dt><dd className="font-black">{progress.provisional.idleLatencyMs?.toFixed(0) ?? "未計測"} ms</dd></div> : null}
          </dl>
        </div>
      ) : null}

      {state.name === "failed" ? (
        <div className="mt-6 rounded-2xl border border-red-300 bg-red-50 p-5 text-red-950" role="alert">
          <p className="font-black">{state.errorCategory === "detailed_confirmation_required" ? "通信量の確認が必要です" : "測定を完了できませんでした"}</p>
          <p className="mt-2 text-sm">{state.errorCategory === "detailed_confirmation_required" ? "詳細モードの通信量を確認してチェックを入れてください。" : "接続を確認して、もう一度お試しください。例外の詳細や個人情報は表示・送信していません。"}</p>
        </div>
      ) : null}

      {state.name === "cancelled" || state.name === "interrupted" ? (
        <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
          <p className="font-black">{state.name === "cancelled" ? "測定を中止しました" : "測定を中断しました"}</p>
          <p className="mt-2 text-sm">途中の値は診断や履歴に保存していません。同じ条件でもう一度測定できます。</p>
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        {!busy ? (
          <button className="min-h-14 rounded-xl bg-[var(--primary)] px-7 py-3 text-lg font-black text-white hover:bg-[var(--primary-dark)] disabled:cursor-not-allowed disabled:opacity-60" disabled={state.name === "completed" || state.name === "partial"} onClick={() => void startMeasurement()} type="button">
            {state.name === "idle" ? "この条件で測定を開始" : "もう一度測定する"}
          </button>
        ) : null}
        {busy ? (
          <button className="min-h-12 rounded-xl border-2 border-red-700 bg-white px-5 font-black text-red-800" onClick={() => void cancelMeasurement()} type="button">測定を中止</button>
        ) : null}
        {(state.name === "failed" || state.name === "cancelled" || state.name === "interrupted") ? (
          <button className="min-h-12 rounded-xl border border-[var(--border)] bg-white px-5 font-bold" onClick={reset} type="button">入力を確認する</button>
        ) : null}
      </div>
    </div>
  );
}
