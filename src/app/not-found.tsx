import Link from "next/link";

export default function NotFound() {
  return <div className="mx-auto max-w-3xl px-4 py-20 text-center"><p className="font-black text-[var(--primary)]">404</p><h1 className="mt-2 text-4xl font-black">ページが見つかりません</h1><p className="mt-5 text-[var(--text-muted)]">URLが変更されたか、ページが削除された可能性があります。</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Link className="inline-flex min-h-12 items-center rounded-xl bg-[var(--primary)] px-5 font-black text-white no-underline" href="/">トップへ戻る</Link><Link className="inline-flex min-h-12 items-center rounded-xl border border-[var(--border)] bg-white px-5 font-black no-underline" href="/guides">ガイドを見る</Link></div></div>;
}
