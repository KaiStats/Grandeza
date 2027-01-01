# WEBSITE_AUDIT.md — Grandeza, baseline

**Date:** 2027-01-01 · **Branch:** `grandeza-redesign` @ `320c0b8` · **Phase 1 of the 2027 transformation brief.**
Nothing in the site has been modified. Every figure below was measured, not estimated.

---

## 1. What exists today

Plain HTML, CSS and JS. No build step, no framework, no package manifest.
`public/` is the site; `functions/` is Maya's Cloudflare Pages Functions backend.
Cloudflare Pages deploys `main` → grandeza.io and every other branch → `<branch>.grandeza.pages.dev`.

### Routes (18 in `sitemap.xml`)

| Group | Routes |
|---|---|
| Core | `/`, `/pricing`, `/about`, `/landing` |
| Scan | `/scan`, `/scan/start` |
| Product | `/product/hardening`, `/product/protected-intake`, `/product/guardian` |
| Guides (7) | `/tcpa-compliance-hvac-plumbing`, `/tcpa-penalties`, `/steidinger-tcpa-ruling-texting`, `/tcpa-sms-consent`, `/a2p-10dlc-registration`, `/dnc-compliance-contractors`, `/appointment-reminder-compliance` |
| Legal | `/security`, `/privacy`, `/terms` |
| Demos (unlisted) | `/demo/law-intake`, `/demo/one-pager` |

### Backend

`functions/api/maya/` — `chat.js`, `intake.js`, `health.js`, `policy.js`.
Anthropic is the only AI provider. No OpenAI dependency exists; the brief's
non-negotiable on this is already satisfied.

### Front-end assets (all self-hosted, all lean)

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

Total front-end payload is well under 200 KB. There is no bloat to remove.

---

## 2. Test baseline

`node --test tests/maya-policy.test.mjs` → **16 passed, 0 failed** (310 ms).
This suite guards Maya's policy behaviour: safety keyword handling, owner
notification, PII scrubbing from customer words, API key fallback, and the
law-demo rules. It is the only automated test in the repository.

---

## 3. Measured quality — production preview

Lighthouse 12, headless Chrome, against
`https://grandeza-redesign.grandeza.pages.dev/`:

| Category | Score | Brief target | Status |
|---|---|---|---|
| Performance | **98** | 95+ | ✅ already met |
| Accessibility | **100** | 95+ automated | ✅ already met |
| Best Practices | **100** | — | ✅ |
| SEO | **69** | — | ⚠️ artifact, see below |

| Metric | Measured | Target | Status |
|---|---|---|---|
| LCP | 2.3 s | ≤ 2.5 s | ✅ |
| TBT | 40 ms | (INP ≤ 200 ms) | ✅ |
| CLS | 0 | ≤ 0.1 | ✅ |
| FCP | 1.2 s | — | ✅ |
| Speed Index | 1.3 s | — | ✅ |

**The SEO 69 is not a defect.** Cloudflare Pages injects
`x-robots-tag: noindex` on every preview deployment; Lighthouse's
`is-crawlable` audit therefore scores 0. The repository's own `robots.txt`
says `User-agent: * / Allow: /`. A run against the same code on a local
server scored **SEO 100**. Re-measure on grandeza.io to confirm.

**Do not trust local Lighthouse runs for this repo.** A run against a local
static server scored Performance **74** with TBT **960 ms** — both artifacts of
an uncompressed local shim. Production applies compression and HTTP/2 and
scores 98/40 ms. Any future performance claim must be measured against a real
Pages deployment.

### The single real performance opportunity

`uses-responsive-images` — **54 KiB**. `img/maya-1200.webp` is served at sizes
where `maya-760.webp` would do. This is the only opportunity Lighthouse reports
above 100 bytes on production.

---

## 4. Defects found

| # | Severity | Finding |
|---|---|---|
| 1 | **High** | **No Content-Security-Policy.** The header is written but fully commented out in `public/_headers`, and `curl -I` on the live preview confirms no CSP is sent. Kai's own standing security mandate requires strict CSP. See `SECURITY_GAPS.md`. |
| 2 | **High** | **8 pages depend on a personal third-party CDN.** 26 image URLs point at `d8j0ntlcm91z4.cloudfront.net/user_3F5ssCqR5J7p1iLhp9GPzJjUxk5/…` — a Higgsfield account path. If that account lapses or rotates, those pages lose their imagery. It also publishes an account identifier. Affected: `/landing`, `/scan`, `/product/hardening`, and 5 of the 7 guides. **`/` is clean** — Maya's portrait is self-hosted. |
| 3 | **Medium** | **No CI.** No `.github/` directory exists. Phase 8 requires automated security checks in CI; there is nothing to add them to. The 16 Maya policy tests run only when someone remembers. |
| 4 | **Medium** | **`functions/` cannot be run locally.** `wrangler pages dev` fails: *"This Worker requires compatibility date 2027-01-01, but the newest date supported by this server binary is 2026-07-02."* Installed wrangler is 4.177.0. Maya's backend is therefore untestable locally — every change ships unverified or must be tested on a preview deploy. |
| 5 | **Low** | **No favicon.** No `favicon.ico` in `public/`, no `<link rel="icon">` in any page. Every visit logs a 404 and the browser tab shows a blank page icon. |

---

## 5. Constraints that bind any redesign

From `CLAUDE.md` in this repository — these are hard rules, not preferences:

1. **Maya's price is $99.99 a month. No other price may be published for her.**
   Enforced twice: in `CLAUDE.md`, and in `functions/api/maya/chat.js` as a
   "PRICING — hard rule" section instructing Maya never to offer a discount,
   special price, or confirm any other number.
2. **"Ready now" and "Coming next" must stay apart**, and the list in
   `public/index.html` (`#can`) must match the list in `chat.js`. An item moves
   only when Kai says it works.
3. **Maya does not answer phone calls.** `chat.js`: *"Not available: answering
   phone calls. Never promise it."*
4. **Never invent a customer, quote, star rating, number, logo or date.**
5. **Plain HTML, CSS and JS. No build step.** `docs/redesign-brief.md` adds:
   *"Do not add React, Tailwind or a build step. Only Kai can change this."*
6. **Nothing merges to `main` until Kai says so.**
7. `node --test tests/maya-policy.test.mjs` before every commit. Never edit a
   test to make it pass.

### Current capability split (verbatim from the code)

**Ready now:** chats on the website day and night; English and Spanish; answers
only from approved sources; spots emergencies and says who to call first; books
real openings; lets customers move or cancel their own visits; owner dashboard;
hands refunds/discounts/complaints to the owner; passes leads to CRM via Zapier.

**Coming next (built, not switched on, never give a date):** everything by text
(missed-call text-back, reminders, waitlist, quote follow-ups, review requests,
morning brief, owner orders by text) pending carrier approval; money via the
owner's Stripe and QuickBooks; Google/Outlook calendars; drafted Google review
replies.

**Not available:** answering phone calls.

---

## 6. Tools actually used for this audit

Honest accounting, as the brief requires.

| Tool | Used | Note |
|---|---|---|
| Lighthouse 12 | ✅ | via `npx`, against production preview and local |
| Chrome headless | ✅ | 24 screenshots, 8 routes × 1440/768/390 |
| `rea` MCP | ✅ | DOM, console and network capture |
| `node --test` | ✅ | 16/16 pass |
| `curl` | ✅ | production header verification |
| Figma | ❌ | no Figma MCP or plugin is connected |
| Playwright | ❌ | not installed; Chrome headless + `rea` used instead |
| Context7 | ❌ | not connected |
| Sentry | ❌ | not configured for this project |
| Higgsfield | ❌ | skill exists; **not run** — it incurs paid generation |
| GitHub MCP | ❌ | connected but auth header malformed; local `git` used |
| Cloudflare MCP | ⚠️ | docs server connected; builds/observability need auth |

No paid service was activated. No credentials were read or printed.
