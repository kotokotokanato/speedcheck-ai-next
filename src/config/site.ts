const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://speedcheck-ai.com";

function validateSiteUrl(value: string): string {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be an HTTPS origin without a path, query, or hash.");
  }
  if (process.env.NODE_ENV === "production" && ["localhost", "127.0.0.1"].includes(url.hostname)) {
    throw new Error("A localhost SITE_URL must not be used in a production build.");
  }
  return url.origin;
}

export const SITE_URL = validateSiteUrl(configuredSiteUrl);
export const CONTENT_UPDATED_AT = "2026-08-17";
