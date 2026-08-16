"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@/components/use-hydrated";
import { STATUS_PRESENTATION } from "@/config/status";
import { clearResults, readResults, removeResult } from "@/lib/storage/results-storage";
import { analytics } from "@/lib/analytics/events";
import { formatLocalTimestamp } from "@/lib/format/date";

export function HistoryClient() {
  const hydrated = useHydrated();
  const [, setRevision] = useState(0);
  const tracked = useRef(false);
  const read = hydrated ? readResults() : null;
  const items = read?.items ?? null;
  const storageAvailable = read?.storageAvailable ?? true;

  useEffect(() => {
    if (!hydrated || tracked.current) return;
    tracked.current = true;
    analytics.track({ name: "history_opened", payload: {} });
  }, [hydrated]);

  function refresh() {
    setRevision((value) => value + 1);
  }

  function remove(id: string) {
    removeResult(id);
    refresh();
  }

  function clearAll() {
    if (!window.confirm("この端末内の測定履歴をすべて削除しますか？元に戻せません。")) return;
    clearResults();
    refresh();
  }

  if (items === null) return <p className="mt-6" role="status">履歴を読み込んでいます。</p>;
  return (
    <div>
      {!storageAvailable ? <p className="mt-5 rounded-xl bg-amber-50 p-4 font-bold text-amber-950" role="status">このブラウザでは端末内履歴を利用できません。</p> : null}
      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[var(--border)] bg-white p-8"><h2 className="text-2xl font-black">履歴はまだありません</h2><p className="mt-3 text-[var(--text-muted)]">測定が完了すると、この端末内に最大20件・90日間保存します。</p><Link className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-[var(--primary)] px-5 font-black text-white no-underline" href="/#measurement">最初の測定をする</Link></div>
      ) : (
        <>
          <div className="mt-6 flex justify-end"><button className="min-h-12 rounded-xl border-2 border-red-700 bg-white px-5 font-black text-red-800" onClick={clearAll} type="button">履歴をすべて削除</button></div>
          <ul className="mt-5 grid list-none gap-4 p-0">
            {items.map((item) => {
              const status = STATUS_PRESENTATION[item.diagnosisSnapshot.overall];
              return <li className="rounded-2xl border border-[var(--border)] bg-white p-5" key={item.record.id}><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="font-black">{status.symbol} {status.label}</p><p className="mt-1 text-sm text-[var(--text-muted)]">{formatLocalTimestamp(item.record.endedAt)}</p><p className="mt-2 text-sm">下り {item.record.metrics.downloadMbps?.toFixed(1) ?? "未計測"} Mbps / 上り {item.record.metrics.uploadMbps?.toFixed(1) ?? "未計測"} Mbps</p></div><div className="flex flex-wrap gap-2"><Link className="inline-flex min-h-11 items-center rounded-xl bg-[var(--primary)] px-4 font-bold text-white no-underline" href={`/results?id=${encodeURIComponent(item.record.id)}`}>結果を見る</Link><button className="min-h-11 rounded-xl border border-red-400 bg-white px-4 font-bold text-red-800" onClick={() => remove(item.record.id)} type="button">削除</button></div></div></li>;
            })}
          </ul>
        </>
      )}
    </div>
  );
}
