import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "利用規約",
  description: "SpeedCheckAIの測定結果・診断・外部サービス利用に関する利用上の注意です。",
  path: "/terms",
});

export default function TermsPage() {
  return <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16"><p className="font-bold text-[var(--primary)]">最終更新 2026-08-17</p><h1 className="mt-2 text-4xl font-black">利用規約</h1><div className="mt-10 grid gap-8 text-[var(--text-muted)]"><section><h2 className="text-2xl font-black text-[var(--text)]">サービスの目的</h2><p className="mt-3">SpeedCheckAIは、ブラウザで測れた通信指標と一般的な目安を示し、無料でできる切り分けを支援します。通信品質、原因、改善効果、商品適合性を保証しません。</p></section><section><h2 className="text-2xl font-black text-[var(--text)]">通信量と外部サービス</h2><p className="mt-3">測定には選択モードに応じた通信量が発生します。利用者は契約容量や通信料金を確認して開始してください。測定通信はCloudflareの外部エンドポイントへ直接送られ、同社の利用条件等も適用されます。</p></section><section><h2 className="text-2xl font-black text-[var(--text)]">結果の利用</h2><p className="mt-3">表示結果は測定時点・測定先までの参考値です。医療、生命、安全、業務継続等の重要判断をこの結果だけに依存しないでください。回線契約や機器購入は、複数回の比較と提供事業者の確認後に判断してください。</p></section><section><h2 className="text-2xl font-black text-[var(--text)]">禁止事項</h2><p className="mt-3">サービスの妨害、自動化による過度な大量測定、第三者への不正な負荷、法令や外部提供者の条件に反する利用を禁止します。</p></section><section><h2 className="text-2xl font-black text-[var(--text)]">公開前確認</h2><p className="mt-3">正式な運営者情報、問い合わせ先、準拠法・管轄等は未提供です。本ページは実装と診断限界を示す初期文面であり、本番公開前に運営者と専門家が確認する必要があります。法的適合性を保証するものではありません。</p></section></div></div>;
}
