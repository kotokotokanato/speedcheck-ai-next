import { describe, expect, it } from "vitest";
import type { ApprovedAffiliateOffer } from "@/config/affiliate-products";
import { diagnose } from "@/domain/diagnose";
import type { RepeatabilityAssessment } from "@/domain/repeatability";
import { createRecord } from "@/test/fixtures";
import { AMAZON_LINK_REL, buildAmazonLink } from "@/lib/affiliate/amazon-link";
import { selectAffiliateOffers } from "@/lib/affiliate/select-offers";

const consistent: RepeatabilityAssessment = { status: "consistent", reasons: [] };
const offer: ApprovedAffiliateOffer = {
  id: "verified-test-offer",
  provider: "amazon",
  title: "Test-only approved product",
  asin: "B000000001",
  associateTag: "verified-22",
  lastVerifiedAt: "2026-08-16",
  reasonCodes: ["download_queue_delay"],
  category: "router",
};

describe("affiliate isolation", () => {
  it("builds only a direct approved amazon.co.jp URL", () => {
    const url = new URL(buildAmazonLink({ asin: offer.asin, associateTag: offer.associateTag }));
    expect(url.hostname).toBe("www.amazon.co.jp");
    expect(url.pathname).toBe(`/dp/${offer.asin}`);
    expect(url.searchParams.get("tag")).toBe(offer.associateTag);
    expect(AMAZON_LINK_REL).toBe("sponsored nofollow noopener noreferrer");
    expect(() => buildAmazonLink({ asin: "bad", associateTag: "verified-22" })).toThrow();
  });

  it("hides offers for unknown or low-confidence results", () => {
    const current = createRecord({ mode: "light", context: { accessType: "unknown", connectionType: "unknown", purpose: "unknown" } });
    const diagnosis = diagnose({ current, repeatability: { status: "not_comparable", reasons: [] } });
    expect(selectAffiliateOffers({ diagnosis, currentRecord: current, approvedOfferConfig: [offer] })).toEqual([]);
  });

  it("does not modify diagnosis when offer configuration changes", () => {
    const previous = createRecord({ id: "previous", endedAt: "2026-08-16T12:00:00.000Z" });
    const current = createRecord({ id: "current", endedAt: "2026-08-16T12:05:00.000Z", comparison: { baseResultId: "previous", experimentId: "quiet", freeFixId: "pause_other_traffic" }, metrics: { idleLatencyMs: 20, downloadLoadedLatencyMs: 250 } });
    const diagnosis = diagnose({ current, repeatability: consistent });
    const before = structuredClone(diagnosis);
    selectAffiliateOffers({ diagnosis, currentRecord: current, previousRecord: previous, approvedOfferConfig: [offer] });
    expect(diagnosis).toEqual(before);
  });
});
