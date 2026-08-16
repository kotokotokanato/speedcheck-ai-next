# SEO migration map

Checked: 2026-08-16. No redirects or production changes were made.

The current public sitemap contained 37 URLs: the root, `/about`, `/articles`,
`/faq`, `/privacy`, and 32 article URLs. `/results` was outside the sitemap and
already noindex; `/history` and `/terms` returned 404 at the time of checking.

## Safe path decisions

| Old URL | New URL | Action | Note |
| --- | --- | --- | --- |
| `/` | `/` | keep | Main product route |
| `/about` | `/about` | keep | New content must be reviewed before cutover |
| `/faq` | `/faq` | keep | Visible FAQ and schema match |
| `/privacy` | `/privacy` | keep | Update operator/contact details before release |
| `/results` | `/results` | keep | noindex, follow; never sitemap |
| `/history` | `/history` | new | noindex, follow; never sitemap |
| `/terms` | `/terms` | new | Indexable after legal/operator review |
| `/articles` | `/guides` | proposed 301 | Human content-match approval required |
| `/articles/net-speed-meyasu` | `/guides/internet-speed-guide` | proposed 301 | Strong topical match; human approval required |
| `/articles/wifi-osoi-kaizen` | `/guides/wifi-slow` | proposed 301 | Strong topical match; human approval required |
| `/articles/jitter-takai` | `/guides/ping-jitter-loaded-latency` | proposed 301 | Strong topical match; human approval required |
| `/articles/zoom-tsuwa-togireru` | `/guides/video-call-speed` | proposed 301 | Strong topical match; human approval required |
| `/articles/ping-takai` | `/guides/online-game-latency` | proposed 301 | Strong topical match; human approval required |

## Release blocker: 27 unmatched article URLs

The other existing article URLs must not be redirected broadly to the home page
or an only loosely related guide. Before replacing the current production site,
export the full existing sitemap and Search Console page/link reports, audit each
article, then either keep a genuinely corresponding page or create a reviewed
one-to-one permanent redirect. Google recommends retaining redirects for at
least one year; user-facing redirects should generally remain indefinitely.

The unmatched list is the current sitemap minus the five mapped article URLs:

`net-osoi-genin`, `yoru-net-osoi`, `manshon-net-osoi`,
`softbank-hikari-osoi`, `hikkoshi-net-tetsuduki`, `upload-osoi`,
`hikari-kaisen-osoi`, `site-speed-osoi`, `download-osoi`, `packet-loss`,
`dns-osoi`, `ipv6-wakariyasuku`, `wifi-24ghz-5ghz`,
`wifi-connected-no-internet`, `home-router-osoi`, `router-restart`,
`douga-haishin-tomaru-router`, `net-yoru-osoi-ipv6`,
`softbank-hikari-yoru-osoi`, `softbank-hikari-ipv6`, `pc-download-osoi`,
`steam-download-osoi`, `speedtest-result-difference`, `wifi-5ghz-osoi`,
`wifi-24ghz-osoi`, `speedcheck-howto`, `net-speed-time-comparison`.

Reference: [Google site moves with URL changes](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes).
