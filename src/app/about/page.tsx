import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "SpeedCheckAIについて",
  description: "SpeedCheckAIの測定方式、診断の考え方、測れることと測れないことを説明します。",
  path: "/about",
});

export default function AboutPage() {
  return <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16"><p className="font-bold text-[var(--primary)]">このサイトについて</p><h1 className="mt-2 text-4xl font-black">分からないことを、分からないまま伝える速度測定</h1><p className="mt-6 text-lg text-[var(--text-muted)]">SpeedCheckAIは、回線やWi-Fiに詳しくない方が、測定事実と原因候補を区別して次の行動を選べるようにする日本語Webアプリです。</p><div className="mt-10 grid gap-8"><section><h2 className="text-2xl font-black">優先順位</h2><p className="mt-3">計測事実 ＞ 不明の明示 ＞ 根拠付きの可能性表示 ＞ 使いやすさ ＞ 収益化、の順で設計しています。商品を表示するために結果を悪く見せることはしません。</p></section><section><h2 className="text-2xl font-black">測定方法</h2><p className="mt-3 text-[var(--text-muted)]">ユーザーが開始した後だけ、ブラウザからCloudflareの測定拠点へHTTP通信を直接送ります。下り・上り速度、アイドル時遅延・ジッター、下り・上り負荷中遅延を別々に保持します。途中値は暫定表示だけに使い、完了または意味のある部分結果だけを診断・保存します。</p></section><section><h2 className="text-2xl font-black">診断の限界</h2><p className="mt-3 text-[var(--text-muted)]">1回のブラウザ測定では、端末、Wi-Fi、ルーター、ONU、宅内配線、ISP、VPN、経路、測定サーバーのどこで問題が起きたかを確定できません。SpeedCheckAIは観測値、候補、確信度、無料でできる次の実験を表示します。</p></section><section><h2 className="text-2xl font-black">AIについて</h2><p className="mt-3 text-[var(--text-muted)]">初期版は外部AI APIを使いません。数値・用途別判定・確信度はバージョン付きの決定論的ルールで生成し、「AIが原因を特定」とは表記しません。</p></section></div><Link className="mt-10 inline-flex min-h-12 items-center rounded-xl bg-[var(--primary)] px-5 font-black text-white no-underline" href="/#measurement">回線速度を測定する</Link></div>;
}
