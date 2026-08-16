# Release checklist

Updated: 2026-08-17. This is a human approval gate; completing the local build does not complete these items.

## Blocking before replacing the existing production site

- [ ] Audit all 37 URLs from the existing sitemap and resolve the 27 unmatched article URLs in `docs/seo-migration-map.md`.
- [ ] Export Search Console Performance and Links reports; identify high-traffic and externally linked legacy URLs.
- [ ] Approve each content-equivalent 301/308 one-to-one. Do not redirect unrelated legacy pages to the home page.
- [ ] Keep approved redirects for at least one year and preferably indefinitely; update internal links and submit the new sitemap.
- [ ] Change `www` to apex from a temporary response to an approved permanent redirect if that remains the canonical policy.

## Product, privacy and legal

- [ ] Add and verify the real operator name, contact route, jurisdiction and any legally required disclosures in privacy/terms.
- [ ] Confirm Vercel hosting logs, subprocessors, fields and retention; update the privacy page and data map.
- [ ] Review Cloudflare measurement use, privacy terms, availability, quota/rate behavior and operational fallback. Test 429/provider failure without automatic rapid retries.
- [ ] Run real-network smoke checks only after approving the external traffic; compare at least Wi-Fi and wired/mobile conditions without treating them as a benchmark guarantee.
- [ ] Confirm whether any consent or opt-out is required before enabling a future analytics/cookie/advertising provider.

## Amazon or other affiliate modules

- [ ] Keep the module off unless the public domain is registered and approved in the affiliate account.
- [ ] Verify `NEXT_PUBLIC_AMAZON_ASSOCIATE_NAME` exactly matches the registered name used in the required disclosure.
- [ ] Verify every configured ASIN is still sold, relevant, and allowed; verify the actual outbound special link with Amazon's link checker.
- [ ] Verify each offer tag matches `NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG`, the direct host is `www.amazon.co.jp`, and `rel` remains `sponsored nofollow noopener noreferrer`.
- [ ] Confirm link-adjacent advertising disclosure and the full associate disclosure are visually prominent.
- [ ] Do not add price, availability, rating, review count, Prime, logo, or product imagery without a current licensed API/material workflow and its required timestamp/disclaimer.
- [ ] For non-Amazon offers, add only approved names, targets, eligibility, evidence, update dates and required disclosure. Never reuse the diagnosis as an ad claim.

## SEO and metadata

- [ ] Set only the verified Search Console value; do not invent one.
- [ ] Confirm canonical, Open Graph, robots and sitemap all resolve to `https://speedcheck-ai.com` in the deployed HTML.
- [ ] Confirm `/results` and `/history` remain `noindex, follow`, are crawlable, and remain outside the sitemap.
- [ ] Validate visible content and JSON-LD together. FAQ rich-result display is not promised and was retired by Google in 2026.
- [ ] Set content-specific `lastModified` only when content actually changes.

## Accessibility and browser QA

- [ ] Repeat keyboard-only checks: skip link, all selects/radios, start, cancel, retry, details, history delete, share and retest.
- [ ] Check 320px width, 390×844, 1440×900, short landscape viewport, 200% and 400% zoom with no hidden focus or horizontal content loss.
- [ ] Test one representative screen-reader stack; phase changes should be announced, not each provisional sample.
- [ ] Test reduced motion and high-contrast/forced-color behavior.
- [ ] Test Web Share resolve/AbortError/API missing, Clipboard resolve/denied, and selectable manual fallback on supported browsers.
- [ ] Confirm no console errors, hydration errors, unhandled rejections, secret values, result IDs or raw metrics in logs/analytics.

## Deployment remains separate

- [ ] Run `pnpm verify` and `pnpm test:e2e` from a clean checkout with the pinned lockfile.
- [ ] Review the generated deployment diff and environment values.
- [ ] Create a preview deployment only after the checks above have an owner; do not use its hostname as canonical.
- [ ] Plan rollback and monitoring before production/DNS changes.
