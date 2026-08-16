import type { ApprovedAffiliateOffer } from "@/config/affiliate-products";
import type { DiagnosisResult, SpeedTestRecordV1 } from "@/domain/schema";
import { buildAmazonLink } from "@/lib/affiliate/amazon-link";

export type SelectedAffiliateOffer = ApprovedAffiliateOffer & { href: string; reason: string };

export function selectAffiliateOffers(input: {
  diagnosis: DiagnosisResult;
  currentRecord: SpeedTestRecordV1;
  previousRecord?: SpeedTestRecordV1 | null;
  approvedOfferConfig: readonly ApprovedAffiliateOffer[];
}): SelectedAffiliateOffer[] {
  const { diagnosis, currentRecord, previousRecord } = input;
  if (
    diagnosis.measurementConfidence !== "high" ||
    diagnosis.overall === "unknown" ||
    currentRecord.context.connectionType === "unknown" ||
    !previousRecord ||
    !currentRecord.comparison.freeFixId
  ) {
    return [];
  }
  const reasonCodes = new Set(diagnosis.findings.map(({ code }) => code));
  return input.approvedOfferConfig
    .filter((offer) => offer.reasonCodes.some((code) => reasonCodes.has(code)))
    .slice(0, 2)
    .map((offer) => ({
      ...offer,
      href: buildAmazonLink({ asin: offer.asin, associateTag: offer.associateTag }),
      reason: "無料対策後の再測定でも同じ傾向が確認されたため、追加の選択肢として表示しています。改善を保証するものではありません。",
    }));
}
