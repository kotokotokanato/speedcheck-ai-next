# SpeedCheckAI contributor instructions

## Product priorities

Preserve this order in every decision:

1. measured facts;
2. explicit unknowns;
3. evidence-backed possibilities;
4. usability and return visits;
5. monetization.

Never turn missing measurements into zero, infer a failing component from one
browser test, or let affiliate configuration affect diagnosis.

## Architecture boundaries

- Keep the data flow linear: engine -> normalize -> `SpeedTestRecordV1` ->
  repeatability -> diagnose -> view model -> UI.
- Diagnostic rules belong in `src/config/diagnosis-rules.ts`, not components.
- Persist complete or meaningful partial records only, together with their
  diagnosis snapshot.
- Use UTC ISO strings for storage and perform a single local-time conversion in
  the UI.
- Treat the real Cloudflare adapter as a lazy browser-only dependency. Tests use
  the deterministic mock adapter and must not consume measurement traffic.
- Do not add a database, authentication, AI provider, analytics provider, TURN
  service, or affiliate offer without explicit approved configuration.

## Quality gates

- Core gate must pass before growth work: lint, typecheck, unit/component tests,
  core Playwright tests, production build, and key browser flows.
- Do not skip tests, weaken strict TypeScript, add `any`, or disable lint rules to
  hide defects.
- Keep results/history `noindex, follow` and out of the sitemap.
- Validate keyboard operation and 390x844 and 1440x900 layouts.
- Never deploy, push, commit, modify DNS, or create external services from this
  workspace.

## Working safely

- Preserve unrelated user files and never use destructive Git commands.
- Keep secrets out of source, public environment variables, logs, fixtures, and
  analytics payloads.
- Prefer small pure modules and React primitives over new libraries.
- Update documentation when measurement, diagnosis, privacy, environment, or
  release-check behavior changes.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
