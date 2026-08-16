import Link from "next/link";
import { Suspense } from "react";
import { MeasurementPanel } from "@/components/measurement-panel";
import { JsonLd } from "@/components/json-ld";
import { FAQ_ITEMS } from "@/content/faq";
import { GUIDES } from "@/content/guides";
import { SITE_URL } from "@/config/site";

export default function HomePage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "SpeedCheckAI",
      url: SITE_URL,
      inLanguage: "ja",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "SpeedCheckAI",
      url: SITE_URL,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web browser",
      inLanguage: "ja",
      description: "ブラウザで回線速度と通信中の遅延を測定し、原因候補と無料でできる切り分けを案内するWebアプリです。",
    },
  ];
  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="overflow-hidden bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:py-24">
          <div>
            <p className="mb-4 font-bold text-[var(--primary)]">無料・ログイン不要・端末内保存</p>
            <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-tight sm:text-5xl">
              ネット回線速度を測って、<span className="text-[var(--primary)]">遅い原因候補</span>を切り分け
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-[var(--text-muted)]">
              ダウンロード・アップロード速度だけでなく、通信中に待ち時間が増える傾向も確認します。原因を断定せず、まず無料で試せる対策を案内します。
            </p>
            <a
              className="mt-8 inline-flex min-h-14 items-center justify-center rounded-xl bg-[var(--primary)] px-7 py-3 text-lg font-black text-white no-underline shadow-lg shadow-blue-200 hover:bg-[var(--primary-dark)]"
              href="#measurement"
            >
              回線速度を測定する
            </a>
            <p className="mt-4 text-sm text-[var(--text-muted)]">
              測定では通信量が発生します。開始前にモード別の目安を確認できます。
            </p>
          </div>
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)] p-6 shadow-sm">
            <p className="text-sm font-bold text-[var(--primary)]">測れること</p>
            <ul className="mt-4 grid list-none gap-4 p-0">
              {[
                "下り・上りの実効速度",
                "測定拠点までのブラウザHTTP往復遅延",
                "ダウンロード・アップロード負荷中の遅延",
                "用途別の使いやすさと診断の限界",
              ].map((item) => (
                <li className="flex gap-3 rounded-xl bg-white p-4 font-bold" key={item}>
                  <span aria-hidden="true" className="text-[var(--good)]">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16" id="measurement">
        <Suspense fallback={<div className="rounded-3xl border border-[var(--border)] bg-white p-8" role="status">測定画面を準備しています。</div>}>
          <MeasurementPanel />
        </Suspense>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-3xl font-black">SpeedCheckAIが大切にすること</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ["測れた事実を優先", "測定していない値を0や問題なしに置き換えません。"],
            ["原因を決めつけない", "1回のブラウザ測定でルーターや回線事業者を原因と断定しません。"],
            ["無料対策から", "機器や回線を勧める前に、費用のかからない切り分けを案内します。"],
          ].map(([title, body]) => (
            <article className="rounded-2xl border border-[var(--border)] bg-white p-6" key={title}>
              <h3 className="text-xl font-black">{title}</h3>
              <p className="mt-3 text-[var(--text-muted)]">{body}</p>
            </article>
          ))}
        </div>
        <p className="mt-8"><Link className="font-bold text-[var(--primary)]" href="/about">測定と診断の考え方を見る →</Link></p>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="font-bold text-[var(--primary)]">無料でできる切り分け</p><h2 className="mt-2 text-3xl font-black">ネット回線ガイド</h2></div><Link className="inline-flex min-h-11 items-center font-black text-[var(--primary)]" href="/guides">5つのガイドをすべて見る →</Link></div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">{GUIDES.slice(0, 3).map((guide) => <article className="rounded-2xl border border-[var(--border)] bg-white p-6" key={guide.slug}><h3 className="text-xl font-black"><Link href={`/guides/${guide.slug}`}>{guide.title}</Link></h3><p className="mt-3 text-sm text-[var(--text-muted)]">{guide.description}</p><Link className="mt-4 inline-flex min-h-11 items-center font-black text-[var(--primary)]" href={`/guides/${guide.slug}`}>読む →</Link></article>)}</div>
      </section>
      <section className="mx-auto max-w-4xl px-4 py-16">
        <p className="font-bold text-[var(--primary)]">よくある質問</p><h2 className="mt-2 text-3xl font-black">測定前に知っておきたいこと</h2>
        <div className="mt-8 grid gap-4">{FAQ_ITEMS.slice(0, 3).map((item) => <details className="rounded-2xl border border-[var(--border)] bg-white p-5" key={item.question}><summary className="min-h-11 cursor-pointer font-black">{item.question}</summary><p className="mt-4 text-[var(--text-muted)]">{item.answer}</p></details>)}</div>
        <p className="mt-6"><Link className="inline-flex min-h-11 items-center font-black text-[var(--primary)]" href="/faq">FAQをすべて見る →</Link></p>
      </section>
    </>
  );
}
