# Architecture

Updated: 2026-08-16

## Principles

SpeedCheckAI distinguishes measured facts from unknown values and possible
causes. A browser measurement can describe symptoms but cannot identify which
device, Wi-Fi link, router, access line, ISP, route, or test provider caused
them. Diagnosis therefore stays deterministic, pure, versioned, and separate
from both copy rendering and affiliate selection.

## Module boundaries

| Area | Responsibility |
| --- | --- |
| `src/domain` | Versioned schemas, normalization, repeatability, diagnosis, comparison, view model |
| `src/config` | Measurement modes, diagnostic thresholds, status vocabulary, optional offers |
| `src/lib/measurement` | Engine interface, session coordination, Cloudflare and mock adapters |
| `src/lib/storage` | Safe localStorage access, validation, retention and memory fallback |
| `src/lib/analytics` | Typed events and disabled-by-default provider boundary |
| `src/components` | Accessible UI that consumes domain outputs without new diagnosis rules |
| `src/app` | Routes, server-rendered content, metadata and JSON-LD |

## Measurement lifecycle

The browser dynamically imports the production adapter only after the user has
reviewed the context, mode, time estimate, payload estimate, external provider
and cancellation notice. The adapter uses an explicit measurement list and
never relies on Cloudflare's auto-start or default measurement/logging config.

Progress is ephemeral. Only a terminal `complete` or meaningful `partial`
outcome is normalized, diagnosed, snapshotted and persisted. `failed`,
`cancelled` and `interrupted` outcomes are not added to result history.

The session coordinator owns a unique token. It invalidates that token before
cancellation or disposal, rejects stale callbacks, observes supported offline,
visibility and connection-change signals, and creates a fresh adapter for every
retest.

## Persistence and privacy

`PersistedResultV1` stores the record and immutable diagnosis snapshot under a
namespaced localStorage key. Retention is the shorter of 20 results or 90 days.
Data is validated before write and after read. Malformed or unsupported data is
ignored without blanking or crashing the UI. Storage failures keep the current
result in memory and present a clear history-unavailable notice.

No IP address, precise location, SSID, ISP, free text, full user agent or device
identifier is stored by the app. Measurement requests still go directly from
the browser to the selected provider, which may process connection metadata
under its own terms.

## Rendering and search

Static informational routes are server components by default. Only measurement,
local history, sharing and other browser APIs require client components.
Results and history emit `noindex, follow` metadata and stay outside the
sitemap. Public pages use one production site URL source for canonicals, OGP and
structured data.

## Optional systems

Packet loss remains `null` until a properly configured, cancellable, short-lived
TURN credential flow exists. Analytics defaults to no-op. Affiliate cards are
selected by a separate pure function only when verified configuration and
diagnostic evidence exist; disabling that function cannot change diagnosis.
