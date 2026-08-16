const ASIN_PATTERN = /^[A-Z0-9]{10}$/;
const TAG_PATTERN = /^[A-Za-z0-9-]{1,100}$/;

export function buildAmazonLink(input: { asin: string; associateTag: string }): string {
  if (!ASIN_PATTERN.test(input.asin)) throw new Error("Invalid Amazon ASIN.");
  if (!TAG_PATTERN.test(input.associateTag)) throw new Error("Invalid Amazon associate tag.");
  const url = new URL(`https://www.amazon.co.jp/dp/${input.asin}`);
  url.searchParams.set("tag", input.associateTag);
  return url.toString();
}

export const AMAZON_LINK_REL = "sponsored nofollow noopener noreferrer";
