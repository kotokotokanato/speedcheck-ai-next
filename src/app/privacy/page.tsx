import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "プライバシーポリシー",
  description: "SpeedCheckAIが端末内へ保存する測定データと、Cloudflare等が処理し得る情報を説明します。",
  path: "/privacy",
});

export default function PrivacyPage() {
  return <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16"><p className="font-bold text-[var(--primary)]">最終更新 2026-08-17</p><h1 className="mt-2 text-4xl font-black">プライバシーポリシー</h1><p className="mt-6 text-[var(--text-muted)]">このページは初期版の実装内容を説明します。SpeedCheckAI自身が保存する情報と、測定・ホスティング提供者が処理し得る情報を区別します。</p><div className="mt-10 grid gap-9"><section><h2 className="text-2xl font-black">端末内に保存する情報</h2><p className="mt-3 text-[var(--text-muted)]">完了または意味のある部分測定の数値、モード、任意回答、日時、品質フラグ、診断スナップショットをブラウザのlocalStorageへ保存します。最大20件または90日間の短い方まで保持し、履歴ページから個別または全削除できます。他端末とは同期しません。</p><p className="mt-3 text-[var(--text-muted)]">IPアドレス、正確な位置、SSID、ISP名、自由入力、メール、詳細な端末識別情報は履歴へ保存しません。</p></section><section><h2 className="text-2xl font-black">Cloudflareへの測定通信</h2><p className="mt-3 text-[var(--text-muted)]">測定開始後、ブラウザからCloudflareの速度測定エンドポイントへ直接HTTP通信を送ります。Cloudflareは接続に必要なIPアドレス等を同社の方針に従って処理し得ます。SpeedCheckAIはライブラリの結果ログ送信先を無効化していますが、測定リクエスト自体まで匿名とは保証しません。</p><a className="mt-3 inline-flex min-h-11 items-center font-bold text-[var(--primary)]" href="https://speed.cloudflare.com/about" rel="noopener noreferrer" target="_blank">Cloudflare Speed Testのデータ説明</a></section><section><h2 className="text-2xl font-black">分析・AI・広告</h2><p className="mt-3 text-[var(--text-muted)]">初期状態では外部分析Provider、AI API、アフィリエイト商品を有効にしていません。Cookie、独自の永続ユーザーID、フィンガープリントを作りません。将来有効にする場合は、送信項目・目的・保存期間・同意またはオプトアウトを確認し、このページとデータマップを更新します。</p></section><section><h2 className="text-2xl font-black">ホスティングログ</h2><p className="mt-3 text-[var(--text-muted)]">Vercel等のホスティング事業者は、サービス提供・セキュリティのためアクセスログを処理し得ます。SpeedCheckAIの端末内履歴とは別です。実際の公開設定と保持期間は公開前に運営者が確認します。</p></section><section><h2 className="text-2xl font-black">削除と問い合わせ</h2><p className="mt-3 text-[var(--text-muted)]">端末内履歴は<Link className="font-bold text-[var(--primary)]" href="/history">履歴ページ</Link>から削除できます。正式な運営者名と問い合わせ先は未提供のため、本番公開前の必須確認事項です。</p></section></div></div>;
}
