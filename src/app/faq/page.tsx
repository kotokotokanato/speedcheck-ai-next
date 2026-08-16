import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { FAQ_ITEMS } from "@/content/faq";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "よくある質問",
  description: "SpeedCheckAIの測定方法、通信量、Ping、パケットロス、履歴、共有についてのよくある質問です。",
  path: "/faq",
});

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
  return <><JsonLd data={jsonLd} /><div className="mx-auto max-w-4xl px-4 py-12 sm:py-16"><p className="font-bold text-[var(--primary)]">FAQ</p><h1 className="mt-2 text-4xl font-black">SpeedCheckAIのよくある質問</h1><p className="mt-5 text-[var(--text-muted)]">画面上の回答と同じ内容だけを構造化データにも反映しています。FAQのリッチ表示を保証するものではありません。</p><div className="mt-8 grid gap-4">{FAQ_ITEMS.map((item) => <details className="rounded-2xl border border-[var(--border)] bg-white p-5" key={item.question}><summary className="min-h-11 cursor-pointer font-black">{item.question}</summary><p className="mt-4 text-[var(--text-muted)]">{item.answer}</p></details>)}</div></div></>;
}
