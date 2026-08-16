export type ApprovedAffiliateOffer = {
  id: string;
  provider: "amazon";
  title: string;
  asin: string;
  associateTag: string;
  lastVerifiedAt: string;
  reasonCodes: string[];
  category: "wifi_adapter" | "ethernet_adapter" | "router";
};

// Deliberately empty: no verified ASIN, tag, product availability or registered
// site information was supplied. Adding an offer requires the release checks in
// README and must not change diagnosis.
export const APPROVED_AFFILIATE_OFFERS: ApprovedAffiliateOffer[] = [];
