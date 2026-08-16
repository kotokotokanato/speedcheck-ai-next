# Diagnosis rules

Updated and source-checked: 2026-08-16

The code source of truth is `src/config/diagnosis-rules.ts`. These rules are
product guidance, not a guarantee of service quality. Cloudflare HTTP latency is
not ICMP Ping and is not measured to a game or meeting server.

## Evaluation order

For each use case:

1. any known poor metric -> `poor`;
2. otherwise, any missing required metric -> `unknown`;
3. otherwise, any known unstable metric -> `unstable`;
4. only all-good required metrics -> `good`.

Packet loss is optional for status completeness. When measured it may worsen a
status; when not measured it creates a visible limitation but is never treated
as 0%.

## Threshold summary

| Use case | Required metrics and product thresholds |
| --- | --- |
| Browsing | download poor `<1`, unstable `<5` Mbps; idle latency unstable `>=150`, poor `>=300` ms |
| Video | download poor `<2.5`, unstable `<5` Mbps; download-loaded latency unstable `>=100`, poor `>=250` ms |
| Video call | download poor `<1.8`, unstable `<4`; upload poor `<1.7`, unstable `<2.6` Mbps; idle latency `100/300` ms; jitter `20/40` ms; loaded latency `100/250` ms |
| Gaming | download poor `<5`, unstable `<15`; upload poor `<1`, unstable `<3` Mbps; idle latency `40/80` ms; jitter `10/30` ms; loaded latency `100/250` ms |
| Multiple devices | download poor `<10`, unstable `<25`; upload poor `<2.6`, unstable `<5` Mbps; loaded latency `100/250` ms |

Known packet loss uses 1% as unstable and 2% as poor. Boundary comparisons are
tested immediately below, at, and above the configured values where relevant.

## Sources and product assumptions

- [YouTube recommended sustained speed](https://support.google.com/youtube/answer/3037019):
  720p 2.5 Mbps, 1080p 5 Mbps, 4K 20 Mbps.
- [Google Meet network guidance](https://knowledge.workspace.google.com/admin/meet/prepare-your-network-for-meet-meetings-and-live-streams):
  official per-stream bandwidth guidance.
- [Google Meet troubleshooting](https://knowledge.workspace.google.com/admin/support/troubleshooting/troubleshoot-meet-network-audio-and-video-issues):
  best quality below 100 ms RTT and degraded quality at 300 ms or more.
- [Zoom system requirements](https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060761):
  720p group video upload 2.6 Mbps and download 1.8 Mbps.
- [Zoom meeting statistics](https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0070504):
  latency 150 ms or less, jitter 40 ms or less and packet loss 2% or less.
- [NVIDIA GeForce NOW requirements](https://www.nvidia.com/en-gb/geforce-now/system-reqs/):
  HD 60 fps 15 Mbps, datacenter latency below 80 ms and recommended below 40
  ms. NVIDIA explicitly notes that a generic speed test is not to its
  datacenter, so SpeedCheckAI does not claim game-server suitability.
- [Cloudflare AIM](https://developers.cloudflare.com/speed/aim/): loaded-latency
  concepts and breakpoints informed the simplified 100/250 ms product bands.

Threshold mappings into `good`, `unstable` and `poor`, generic browsing,
gaming upload, multiple-device totals, and simplified loaded-latency bands are
SpeedCheckAI product assumptions. They must be reviewed when
`diagnosticVersion` changes.

## Confidence

- low: partial result, light mode, quality flags, or missing important metrics;
- medium: one complete standard/detailed measurement without quality flags;
- high: two complete standard/detailed results within 15 minutes, no quality
  flags, download/upload within 20%, idle latency within 20 ms and jitter within
  10 ms.

Finding confidence remains medium or low because a browser test cannot locate a
fault to a device, Wi-Fi link, router, access line, ISP, route, or provider.
