import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SITE_URL } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ネット回線速度を無料測定｜遅い原因候補を自動診断 | SpeedCheckAI",
    template: "%s | SpeedCheckAI",
  },
  description:
    "ブラウザで回線速度と通信中の遅延を測定し、測定できた事実から遅さの原因候補と無料で試せる切り分け方法を案内します。",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: "SpeedCheckAI",
    url: "/",
    title: "ネット回線速度を無料測定｜SpeedCheckAI",
    description: "回線速度と通信中の遅延を測り、原因候補と次の無料対策を案内します。",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "SpeedCheckAI - 回線速度を測って原因候補を切り分け" }],
  },
  twitter: { card: "summary_large_image", images: ["/opengraph-image"] },
  manifest: "/manifest.webmanifest",
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#075ee6",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html data-scroll-behavior="smooth" lang="ja">
      <body>
        <a className="skip-link" href="#main-content">
          本文へ移動
        </a>
        <header className="border-b border-[var(--border)] bg-white">
          <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link className="text-xl font-black no-underline" href="/">
              <span className="text-[var(--primary)]">SpeedCheck</span>AI
            </Link>
            <nav aria-label="主要メニュー">
              <ul className="flex list-none flex-wrap items-center gap-x-4 gap-y-2 p-0 text-sm font-bold sm:text-base">
                <li><Link href="/guides">ガイド</Link></li>
                <li><Link href="/history">履歴</Link></li>
                <li><Link href="/faq">FAQ</Link></li>
              </ul>
            </nav>
          </div>
        </header>
        <main id="main-content">{children}</main>
        <footer className="mt-20 border-t border-[var(--border)] bg-[#0d2745] text-white">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2">
            <div>
              <p className="text-lg font-black">SpeedCheckAI</p>
              <p className="max-w-xl text-sm text-slate-200">
                測定できた事実と、分からないことを分けて案内する回線速度チェックです。
              </p>
            </div>
            <nav aria-label="フッターメニュー">
              <ul className="grid list-none grid-cols-2 gap-3 p-0 text-sm">
                <li><Link href="/about">このサイトについて</Link></li>
                <li><Link href="/privacy">プライバシー</Link></li>
                <li><Link href="/terms">利用規約</Link></li>
                <li><Link href="/faq">よくある質問</Link></li>
              </ul>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
