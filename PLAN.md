# SpeedCheckAI implementation plan

Updated: 2026-08-16

## Constraints and verified environment

- Build a new project in this directory. No existing SpeedCheckAI code is used.
- Target Vercel-compatible Next.js App Router; do not deploy.
- Node.js 24.19.0 and pnpm 11.19.0 are provided by the Codex runtime.
- Latest stable registry tags checked on 2026-08-16: Next.js 16.3.1, React
  19.2.8, and `@cloudflare/speedtest` 1.13.0.
- Optional TURN, affiliate, and analytics features remain disabled unless
  verified configuration exists.

## Routes

- `/`: measurement entry, concise FAQ, product explanation, guide links.
- `/results?id=...`: restored device-local result, empty/error states, retest.
- `/history`: local history, deletion, comparison.
- `/guides` and five fixed guide routes.
- `/about`, `/faq`, `/privacy`, `/terms`, plus a custom not-found page.
- Metadata routes: `/robots.txt` and `/sitemap.xml`.

## Core data flow

```text
SpeedTestEngine.run()
  -> normalize()
  -> SpeedTestRecordV1
  -> assessRepeatability()
  -> diagnose()
  -> DiagnosisResult
  -> buildResultViewModel()
  -> all result surfaces
```

Measurement states:

```text
idle -> preparing -> running -> finalizing -> completed | partial
                          \-> failed | cancelled | interrupted
```

Every run gets a session token. Cancellation invalidates the token before
asking the adapter to stop so delayed callbacks cannot save or render results.

## Phase 0 — foundation

- [x] Confirm environment and isolated write location.
- [x] Create `AGENTS.md`, `PLAN.md`, and `docs/architecture.md` first.
- [x] Scaffold strict Next.js/TypeScript/Tailwind project with pnpm lockfile.
- [x] Add Vitest, Testing Library, Playwright, and axe.
- [x] Add README, diagnosis, privacy, and SEO migration documentation.

## Phase 1 — P0 measurement and trust

- [x] Versioned Zod schemas and types.
- [x] Mode configuration and byte-budget tests (<=35/120/300 MB payload).
- [x] Injectable engine interface, production Cloudflare adapter, mock adapter.
- [x] Normalization with invalid-to-null conversion and unit conversions.
- [x] Explicit session state machine and cancellation/disposal.
- [x] Pure repeatability and diagnosis engines with shared status vocabulary.
- [x] Safe local persistence, snapshot restoration, expiry and quota/security
  handling.
- [x] Fixed fixtures and boundary/regression tests.

## Phase 2 — Core UX and return visits

- [x] Measurement entry, optional context, mode disclosure, progress and errors.
- [x] Result hierarchy: conclusion -> free fix -> retest -> evidence.
- [x] History, delete-all confirmation, comparison and text sharing.
- [x] Keyboard, focus, live-region, reduced-motion and responsive behavior.
- [x] Core integration/E2E tests and browser QA.
- [x] Run Core gate; do not start Phase 3 until green.

## Phase 3 — Growth gate

- [x] Five evidence-backed guides and supporting static pages.
- [x] Unique metadata, canonical, OGP, sitemap, robots and truthful JSON-LD.
- [x] Internal links and `docs/seo-migration-map.md`.
- [x] No-op typed analytics adapter and privacy data map.
- [x] Disabled-by-default typed affiliate configuration and selection boundary.
- [x] Re-run Core gate and all growth tests.

## Phase 4 — verification and handoff

- [x] `pnpm verify` and `pnpm test:e2e` pass.
- [x] Production build contains no mock-selection path or preview/localhost URL.
- [x] Browser QA at 390x844 and 1440x900, console clean, axe serious/critical 0.
- [x] Review diff for false certainty, null-as-zero, inconsistent statuses,
  privacy leaks, ad priority, and unrelated changes.
- [x] Record disabled optional features, release checks, and known limitations.
