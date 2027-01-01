# PERFORMANCE_BASELINE.md — Grandeza

**Date:** 2027-01-01 · `grandeza-redesign` @ `320c0b8`
**Tool:** Lighthouse 12 via `npx`, headless Chrome, default mobile throttling.
**Raw JSON:** `/private/tmp/.../lh-prod.json`, `lh-home.json` (scratch — re-run to reproduce).

---

## Headline: the site already meets the brief's Phase 9 targets

| Category | Measured (production) | Phase 9 target | Status |
|---|---|---|---|
| Performance | **98** | 95+ | ✅ |
| Accessibility | **100** | 95+ automated | ✅ |
| Best Practices | **100** | — | ✅ |
| SEO | 69 | — | ⚠️ preview artifact |

| Core Web Vital | Measured | Target | Status |
|---|---|---|---|
| LCP | **2.3 s** | ≤ 2.5 s | ✅ |
| TBT | **40 ms** | proxy for INP ≤ 200 ms | ✅ |
| CLS | **0** | ≤ 0.1 | ✅ |
| FCP | 1.2 s | — | — |
| Speed Index | 1.3 s | — | — |
| Time to Interactive | 2.3 s | — | — |

URL measured: `https://grandeza-redesign.grandeza.pages.dev/`

**Implication for the redesign: performance is not a problem to be solved here,
it is an asset to be protected.** The risk in this engagement is regression, not
deficiency. Any motion library, 3D asset or component framework added in later
phases must be justified against these numbers and re-measured after.

---

## The SEO 69 is not a defect

Lighthouse's `is-crawlable` audit scores 0 because Cloudflare Pages injects
`x-robots-tag: noindex` on **every preview deployment**. Verified:

```
$ curl -sI https://grandeza-redesign.grandeza.pages.dev/
x-robots-tag: noindex
```

The repository's `robots.txt` says `User-agent: * / Allow: /`, and the identical
code measured against a local server scored **SEO 100**. Re-measure on
grandeza.io to confirm production SEO.

---

## Warning: local Lighthouse runs are misleading for this repo

| Run | Performance | TBT | LCP |
|---|---|---|---|
| Local static shim | **74** | **960 ms** | 2.6 s |
| Production Pages | **98** | **40 ms** | 2.3 s |

The local figures are artifacts of serving uncompressed over HTTP/1.1.
Lighthouse reported `uses-text-compression — est. savings 43 KiB` locally and
not at all in production, because Pages compresses automatically.

**Never quote a local Lighthouse score for this site.** Measure against a
deployed preview.

---

## The only real opportunity

`uses-responsive-images` — **est. savings 54 KiB**, the sole Lighthouse
opportunity above 100 bytes on production.

`img/maya-1200.webp` (100.3 KB) is the LCP element:

```html
<img class="face" src="/img/maya-1200.webp" width="1200" height="1200" alt="Maya, the AI front desk, smiling…">
```

`maya-760.webp` (43.2 KB) already exists. A `srcset`/`sizes` pair would serve
the smaller file on phones and reclaim most of that 54 KiB on the exact device
class where it matters most.

**This is a small, safe, measurable win** and a sensible first commit — it
improves the LCP element on mobile without touching layout, and `CLAUDE.md`'s
cache rule applies: `/img/*` is cached for a year, so bump the `?v=` on every
page that loads it.

---

## Asset inventory

Total front-end payload is already lean. No bloat to remove.

| File | Size |
|---|---|
| `assets/maya.js` | 27.1 KB |
| `assets/site.css` | 14.8 KB |
| `assets/motion.css` | 8.3 KB |
| `assets/motion.js` | 7.2 KB |
| `assets/consent.js` | 7.1 KB |
| `assets/site.js` | 2.0 KB |
| `img/maya-1200.webp` | 100.3 KB |
| `img/maya-760.webp` | 43.2 KB |
| `img/maya-face-128.webp` | 4.7 KB |
| `img/og-maya.jpg` | 101.1 KB |

No `package.json`, no `node_modules`, no third-party runtime JavaScript beyond
GA4 (consent-gated) and Cloudflare Insights.

Minor: `unminified-javascript` reported 11 KiB locally. Given TBT is 40 ms in
production, minification is not worth a build step — and `CLAUDE.md` forbids
one.

---

## Not measured

- **Only `/` was measured.** The other 17 routes have no baseline. The 8 pages
  carrying CloudFront images (`SECURITY_GAPS.md`, SEC-2) are the most likely to
  differ, since their imagery comes from a third-party host on the critical path.
- **No field data.** These are lab numbers under synthetic throttling. No CrUX
  or RUM data was consulted.
- **INP not directly measured.** TBT is the lab proxy; real INP needs field data.
- **`/scan/start` not measured** — it carries protected inline scripts.
- **Maya's chat latency not measured** — `functions/` will not run locally.
