# Privacy data map

Updated: 2026-08-17

| Data | Source | Purpose | Device/external | Retention | Deletion | External processor |
| --- | --- | --- | --- | --- | --- | --- |
| Versioned measurement metrics, mode, optional context, timestamps, quality flags, diagnosis snapshot | Browser measurement and optional selectors | Show result, history and comparison | Device localStorage only | Shorter of 20 records or 90 days | Individual/all delete in `/history`; browser site-data controls | None for stored record |
| Current result when localStorage is unavailable | Browser memory | Keep the just-completed result usable | Device memory | Current tab/process | Close/reload the app | None |
| Download/upload/latency measurement HTTP requests | Browser after explicit start | Measure connection symptoms | Direct external request | Governed by provider; app does not store request bodies | Not controlled by app | Cloudflare |
| Connection IP and provider-side request metadata | Network/provider | Route and serve measurement request, security/operations | External provider | Provider policy and actual deployment settings | Provider mechanisms | Cloudflare |
| Hosting request logs | Browser request to hosted app | Hosting, security, operations | External infrastructure | Must be confirmed before release | Provider mechanisms | Expected Vercel, not yet deployed |
| Typed analytics event payloads | App interactions | Product funnel, only if a provider is approved | No-op in initial release | None in initial release | Not applicable | None in initial release |
| Affiliate impression/click | App interaction | Measure offer relevance, only if approved | No-op in initial release | None in initial release | Not applicable | None in initial release |

The app does not store IP address, precise location, SSID, ISP, email, free text,
full user agent or a persistent device identifier. Analytics schema rejects keys
for those values, raw metrics, result IDs, queries and exception text.

## Release gates

- Confirm the actual Vercel log/analytics configuration, fields, processors and
  retention; update this map and `/privacy`.
- If analytics adds cookies, persistent identifiers or external transmission,
  confirm consent/opt-out requirements before enabling it.
- If TURN packet-loss measurement is added, document the short-lived credential
  endpoint, TURN processor, transmitted fields, cost and retention.
- Never enable Cloudflare final-result logging without updating the pre-test
  disclosure and this map.
