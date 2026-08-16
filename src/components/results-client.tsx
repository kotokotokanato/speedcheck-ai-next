"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useHydrated } from "@/components/use-hydrated";
import { compareRecords } from "@/domain/comparison";
import type { PersistedResultV1 } from "@/domain/schema";
import { buildResultViewModel } from "@/domain/view-model";
import { findResult } from "@/lib/storage/results-storage";
import { ShareResult } from "@/components/share-result";
import { AffiliateOffers } from "@/components/affiliate-offers";
import { analytics } from "@/lib/analytics/events";
import { useEffect, useRef } from "react";
import { formatLocalTimestamp } from "@/lib/format/date";

const CONFIDENCE_LABELS = { high: "高（15分以内の再測定で一致）", medium: "中（1回の標準・詳細測定）", low: "低（節約・部分測定・品質注意あり）" } as const;

function ResultAnalytics({ hasComparison }: { hasComparison: boolean }) {
  const tracked = useRef(false);
  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    analytics.track({ name: "result_viewed", payload: { hasComparison } });
    analytics.track({ name: "free_fix_viewed", payload: { hasComparison } });
    if (hasComparison) analytics.track({ name: "comparison_viewed", payload: {} });
  }, [hasComparison]);
  return null;
}

function metricLabel(key: string): string {
  const labels: Record<string, string> = {
    downloadMbps: "下り速度",
    uploadMbps: "上り速度",
    idleLatencyMs: "アイドル時遅延",
    idleJitterMs: "アイドル時ジッター",
    downloadLoadedLatencyMs: "下り負荷中遅延",
    uploadLoadedLatencyMs: "上り負荷中遅延",
    packetLossPercent: "パケットロス",
  };
  return labels[key] ?? key;
}

export function ResultsClient() {
  const searchParams = useSearchParams();
  const loaded = useHydrated();
  const found = loaded ? findResult(searchParams.get("id")) : null;
  const persisted: PersistedResultV1 | null = found?.result ?? null;
  const storageAvailable = found?.storageAvailable ?? true;
  const discarded = found?.discardedInvalidData ?? false;

  if (!loaded) {
    return <div className="mx-auto max-w-4xl px-4 py-16" role="status"><h1 className="text-3xl font-black">結果を復元しています</h1><p className="mt-3 text-[var(--text-muted)]">端末内に保存された測定結果を確認しています。</p></div>;
  }
  if (!persisted) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <h1 className="text-3xl font-black">測定結果が見つかりません</h1>
        <p className="mt-4 text-[var(--text-muted)]">結果が削除された、URLのIDが違う、保存データが壊れている、またはこの端末で測定していない可能性があります。</p>
        {discarded ? <p className="mt-4 rounded-xl bg-amber-50 p-4 font-bold text-amber-950">壊れた保存データを安全に無視しました。</p> : null}
        <Link className="mt-8 inline-flex min-h-14 items-center rounded-xl bg-[var(--primary)] px-6 font-black text-white no-underline" href="/#measurement">もう一度測定する</Link>
      </div>
    );
  }

  const { record, diagnosisSnapshot } = persisted;
  const view = buildResultViewModel(record, diagnosisSnapshot);
  const base = record.comparison.baseResultId ? findResult(record.comparison.baseResultId).result : null;
  const comparison = base ? compareRecords(base.record, record) : null;
  const retestHref = `/?base=${encodeURIComponent(record.id)}&fix=${encodeURIComponent(view.primaryFreeFix.id)}&experiment=${encodeURIComponent(view.primaryFreeFix.experimentId)}#measurement`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-16">
      <ResultAnalytics hasComparison={Boolean(comparison)} />
      {record.status === "partial" ? <p className="mb-5 rounded-xl bg-amber-50 p-4 font-bold text-amber-950" role="status">一部の測定だけ完了しました。未計測の値は0や正常として扱っていません。</p> : null}
      {!storageAvailable ? <p className="mb-5 rounded-xl bg-amber-50 p-4 font-bold text-amber-950" role="status">この端末には履歴を保存できません。現在の結果は、このタブを閉じるまで表示できます。</p> : null}
      <section className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-sm sm:p-10">
        <p className="font-bold text-[var(--primary)]">測定データに基づく自動診断</p>
        <div className="mt-3 flex items-start gap-4">
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-blue-50 text-2xl font-black text-[var(--primary)]">{view.overall.symbol}</span>
          <div>
            <h1 className="text-3xl font-black sm:text-4xl">{view.overall.label}</h1>
            <p className="mt-3 text-lg text-[var(--text-muted)]">{view.overall.conclusion}</p>
          </div>
        </div>
        <div className="mt-8 rounded-2xl bg-emerald-50 p-5 text-emerald-950">
          <p className="text-sm font-bold">今すぐ無料で試す</p>
          <h2 className="mt-1 text-xl font-black">{view.primaryFreeFix.title}</h2>
          <p className="mt-2">{view.primaryFreeFix.description}</p>
        </div>
        <Link className="mt-5 inline-flex min-h-14 items-center justify-center rounded-xl bg-[var(--primary)] px-6 text-lg font-black text-white no-underline" href={retestHref}>対策後にもう一度測る</Link>
      </section>

      <section className="mt-8 rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-black">主要な測定値</h2>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {view.metrics.slice(0, 6).map((metric) => (
            <div className="rounded-2xl bg-[var(--surface-muted)] p-4" key={metric.key}>
              <dt className="text-sm font-bold text-[var(--text-muted)]">{metric.label}</dt>
              <dd className="mt-1 text-xl font-black">{metric.value}</dd>
            </div>
          ))}
        </dl>
        <details className="mt-5 rounded-xl border border-[var(--border)] p-4">
          <summary className="min-h-11 cursor-pointer font-black">指標の説明とパケットロス</summary>
          <div className="mt-4 text-sm text-[var(--text-muted)]">
            <p>遅延はCloudflare測定拠点までのブラウザHTTP往復時間です。ICMP Pingや特定サービスへの遅延ではありません。</p>
            <p className="mt-2">パケットロス: <strong className="text-[var(--text)]">{view.metrics.find(({ key }) => key === "packetLossPercent")?.value}</strong>。初期版は認証済みTURN環境がないため測定しません。</p>
          </div>
        </details>
      </section>

      <section className="mt-8 rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-black">用途別の目安</h2>
        <p className="mt-2 text-[var(--text-muted)]">すべて同じ保存済み診断結果を表示しています。</p>
        <ul className="mt-6 grid list-none gap-4 p-0 sm:grid-cols-2">
          {view.useCases.map((useCase) => (
            <li className="rounded-2xl border border-[var(--border)] p-5" key={useCase.id}>
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-blue-50 font-black">{useCase.presentation.symbol}</span>
                <div><p className="font-black">{useCase.label}</p><p className="text-sm text-[var(--text-muted)]">{useCase.presentation.label}</p></div>
              </div>
              {useCase.missingMetricKeys.length > 0 ? <p className="mt-3 text-sm">不足: {useCase.missingMetricKeys.map(metricLabel).join("、")}</p> : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8 rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-black">観測したことと原因候補</h2>
        <p className="mt-2 text-sm font-bold">測定信頼度: {CONFIDENCE_LABELS[view.measurementConfidence]}</p>
        {view.findings.length === 0 ? <p className="mt-5 rounded-xl bg-blue-50 p-4">大きな悪化の所見はありません。ただし、下記の診断限界は残ります。</p> : (
          <div className="mt-6 grid gap-5">
            {view.findings.map((finding) => (
              <article className="rounded-2xl border border-[var(--border)] p-5" key={finding.code}>
                <h3 className="text-lg font-black">{finding.observation}</h3>
                <dl className="mt-4 flex flex-wrap gap-3">{finding.evidence.map((evidence) => <div className="rounded-lg bg-[var(--surface-muted)] px-3 py-2" key={evidence.metricKey}><dt className="text-xs">{metricLabel(evidence.metricKey)}</dt><dd className="font-black">{evidence.formattedValue}</dd></div>)}</dl>
                <p className="mt-4 font-bold">考えられる候補（確信度: {finding.diagnosisConfidence === "medium" ? "中" : "低"}）</p>
                <p className="mt-1 text-[var(--text-muted)]">{finding.candidateCauses.join("、")}。この測定だけでは発生場所を確定できません。</p>
              </article>
            ))}
          </div>
        )}
        <details className="mt-6 rounded-xl border border-[var(--border)] p-4">
          <summary className="min-h-11 cursor-pointer font-black">診断の限界を確認</summary>
          <ul className="mt-4 grid gap-2 pl-5 text-sm text-[var(--text-muted)]">{view.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}</ul>
        </details>
      </section>

      {comparison ? (
        <section className="mt-8 rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-black">対策前との比較</h2>
          {(comparison.differentMode || comparison.differentConnection) ? <p className="mt-3 rounded-xl bg-amber-50 p-4 font-bold text-amber-950">測定モードまたは接続方法が異なります。差を対策の効果と断定できません。</p> : null}
          <ul className="mt-5 grid list-none gap-3 p-0 sm:grid-cols-2">{comparison.metrics.slice(0, 6).map((metric) => <li className="rounded-xl border border-[var(--border)] p-4" key={metric.key}><span className="font-bold">{metricLabel(metric.key)}</span><span className="ml-2 text-sm">{metric.direction === "improved" ? "改善" : metric.direction === "worse" ? "悪化" : metric.direction === "same" ? "ほぼ同じ" : "比較不可"}</span></li>)}</ul>
        </section>
      ) : null}

      <section className="mt-8 grid gap-5 rounded-3xl border border-[var(--border)] bg-white p-6 sm:grid-cols-2 sm:p-8">
        <div><h2 className="text-2xl font-black">履歴と共有</h2><p className="mt-2 text-[var(--text-muted)]">結果はこの端末内だけに保存され、他の端末とは同期しません。</p><Link className="mt-4 inline-flex min-h-12 items-center font-black text-[var(--primary)]" href="/history">測定履歴を見る →</Link></div>
        <ShareResult view={view} />
      </section>
      <AffiliateOffers currentRecord={record} diagnosis={diagnosisSnapshot} previousRecord={base?.record} />
      <p className="mt-8 text-center text-sm text-[var(--text-muted)]">測定日時（端末の時刻）: {formatLocalTimestamp(record.endedAt)} / モード: {MEASUREMENT_MODES_LABEL(record.mode)}</p>
    </div>
  );
}

function MEASUREMENT_MODES_LABEL(mode: string): string {
  return mode === "light" ? "節約" : mode === "standard" ? "標準" : "詳細";
}
