import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/content/guides";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "ネット回線・Wi-Fiの解説ガイド",
  description: "回線速度、Wi-Fi、Ping・ジッター、ビデオ通話、オンラインゲームを、無料でできる切り分けから解説します。",
  path: "/guides",
});

export default function GuidesPage() {
  return <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16"><p className="font-bold text-[var(--primary)]">SpeedCheckAI ガイド</p><h1 className="mt-2 text-4xl font-black">ネット回線を自分で切り分けるための5ガイド</h1><p className="mt-5 max-w-3xl text-lg text-[var(--text-muted)]">商品の購入や契約変更を急がず、測定事実と無料でできる比較から考えるための記事です。</p><div className="mt-10 grid gap-5 md:grid-cols-2">{GUIDES.map((guide) => <article className="rounded-2xl border border-[var(--border)] bg-white p-6" key={guide.slug}><p className="text-sm font-bold text-[var(--primary)]">更新 {guide.updatedAt}</p><h2 className="mt-2 text-2xl font-black"><Link href={`/guides/${guide.slug}`}>{guide.title}</Link></h2><p className="mt-3 text-[var(--text-muted)]">{guide.description}</p><Link className="mt-5 inline-flex min-h-11 items-center font-black text-[var(--primary)]" href={`/guides/${guide.slug}`}>ガイドを読む →</Link></article>)}</div></div>;
}
