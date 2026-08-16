import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { GuideMeasurementCta } from "@/components/guide-measurement-cta";
import { GUIDE_BY_SLUG, GUIDES } from "@/content/guides";
import { SITE_URL } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDE_BY_SLUG.get(slug);
  if (!guide) return {};
  return pageMetadata({ title: guide.title, description: guide.description, path: `/guides/${guide.slug}`, type: "article" });
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = GUIDE_BY_SLUG.get(slug);
  if (!guide) notFound();
  const path = `/guides/${guide.slug}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: guide.description,
      datePublished: guide.updatedAt,
      dateModified: guide.updatedAt,
      mainEntityOfPage: new URL(path, SITE_URL).toString(),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ホーム", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "ガイド", item: `${SITE_URL}/guides` },
        { "@type": "ListItem", position: 3, name: guide.title, item: new URL(path, SITE_URL).toString() },
      ],
    },
  ];
  return <><JsonLd data={jsonLd} /><article className="mx-auto max-w-4xl px-4 py-10 sm:py-16"><nav aria-label="パンくず"><ol className="flex list-none flex-wrap gap-2 p-0 text-sm text-[var(--text-muted)]"><li><Link href="/">ホーム</Link> /</li><li><Link href="/guides">ガイド</Link> /</li><li aria-current="page">{guide.title}</li></ol></nav><header className="mt-8"><p className="font-bold text-[var(--primary)]">確認日 {guide.checkedAt}・更新日 {guide.updatedAt}</p><h1 className="mt-3 text-4xl font-black leading-tight">{guide.title}</h1><p className="mt-6 rounded-2xl bg-blue-50 p-5 text-lg font-bold text-blue-950">短い答え：{guide.shortAnswer}</p></header><div className="mt-10 grid gap-10">{guide.sections.map((section) => <section key={section.heading}><h2 className="text-2xl font-black">{section.heading}</h2>{section.paragraphs.map((paragraph) => <p className="mt-4 text-[var(--text-muted)]" key={paragraph}>{paragraph}</p>)}{section.steps ? <ol className="mt-5 grid gap-3 pl-6">{section.steps.map((step) => <li className="pl-2 font-bold" key={step}>{step}</li>)}</ol> : null}</section>)}</div><section className="mt-12 rounded-2xl border border-[var(--border)] bg-white p-6"><h2 className="text-2xl font-black">出典</h2><p className="mt-2 text-sm text-[var(--text-muted)]">必要帯域などの技術的主張は、確認日時点の一次情報を優先しています。</p><ul className="mt-4 grid gap-3 pl-5">{guide.sources.map((source) => <li key={source.href}><a className="font-bold text-[var(--primary)]" href={source.href} rel="noopener noreferrer" target="_blank">{source.label}</a></li>)}</ul></section><aside className="mt-10 rounded-3xl bg-[#0d2745] p-7 text-white"><h2 className="text-2xl font-black">同じ条件で測って確かめる</h2><p className="mt-3 text-slate-200">SpeedCheckAIは、原因を断定せず、測れた事実と次の無料対策を案内します。</p><GuideMeasurementCta slug={guide.slug} /></aside></article></>;
}
