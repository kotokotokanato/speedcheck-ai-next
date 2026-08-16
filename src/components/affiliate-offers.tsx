"use client";

import { useEffect, useRef } from "react";
import { APPROVED_AFFILIATE_OFFERS } from "@/config/affiliate-products";
import type { DiagnosisResult, SpeedTestRecordV1 } from "@/domain/schema";
import { AMAZON_LINK_REL } from "@/lib/affiliate/amazon-link";
import { selectAffiliateOffers, type SelectedAffiliateOffer } from "@/lib/affiliate/select-offers";
import { analytics } from "@/lib/analytics/events";

function AffiliateCard({ offer }: { offer: SelectedAffiliateOffer }) {
  const cardRef = useRef<HTMLElement>(null);
  const countedRef = useRef(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || typeof IntersectionObserver === "undefined") return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (countedRef.current) return;
        if (entry?.isIntersecting && entry.intersectionRatio >= 0.5) {
          timer ??= setTimeout(() => {
            countedRef.current = true;
            analytics.track({
              name: "affiliate_impression",
              payload: { offerId: offer.id, category: offer.category, provider: offer.provider },
            });
            observer.disconnect();
          }, 1_000);
        } else if (timer) {
          clearTimeout(timer);
          timer = null;
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(card);
    return () => {
      if (timer) clearTimeout(timer);
      observer.disconnect();
    };
  }, [offer]);

  return (
    <article className="rounded-2xl border border-[var(--border)] bg-white p-5" ref={cardRef}>
      <p className="text-sm font-black text-[var(--poor)]">広告・PR・アフィリエイトリンクを含みます</p>
      <h3 className="mt-2 text-xl font-black">{offer.title}</h3>
      <p className="mt-3 text-[var(--text-muted)]">{offer.reason}</p>
      <a
        className="mt-5 inline-flex min-h-12 items-center rounded-xl border-2 border-[var(--primary)] px-5 font-black text-[var(--primary)] no-underline"
        href={offer.href}
        onClick={() => {
          analytics.track({
            name: "affiliate_click",
            payload: { offerId: offer.id, category: offer.category, provider: offer.provider },
          });
        }}
        rel={AMAZON_LINK_REL}
        target="_blank"
      >
        Amazonで最新情報を確認
      </a>
      <p className="mt-3 text-xs text-[var(--text-muted)]">価格・在庫・評価は掲載していません。リンク先で最新情報をご確認ください。</p>
    </article>
  );
}

export function AffiliateOffers({
  diagnosis,
  currentRecord,
  previousRecord,
}: {
  diagnosis: DiagnosisResult;
  currentRecord: SpeedTestRecordV1;
  previousRecord?: SpeedTestRecordV1 | null;
}) {
  const associateName = process.env.NEXT_PUBLIC_AMAZON_ASSOCIATE_NAME?.trim();
  const associateTag = process.env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG?.trim();
  if (!associateName || !associateTag) return null;

  const offers = selectAffiliateOffers({
    diagnosis,
    currentRecord,
    previousRecord,
    approvedOfferConfig: APPROVED_AFFILIATE_OFFERS,
  }).filter((offer) => offer.associateTag === associateTag);
  if (offers.length === 0) return null;

  return (
    <section className="mt-8 rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8">
      <p className="font-bold text-[var(--primary)]">無料対策後の追加候補</p>
      <h2 className="mt-1 text-2xl font-black">条件に合う機器の選択肢</h2>
      <p className="mt-3 text-[var(--text-muted)]">購入で改善するとは限りません。診断結果は商品設定の有無では変わりません。</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {offers.map((offer) => <AffiliateCard key={offer.id} offer={offer} />)}
      </div>
      <p className="mt-6 rounded-xl bg-[var(--surface-muted)] p-4 text-sm font-bold">
        Amazonのアソシエイトとして、{associateName}は適格販売により収入を得ています。
      </p>
    </section>
  );
}
