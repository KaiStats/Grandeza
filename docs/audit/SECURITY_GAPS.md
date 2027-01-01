# SECURITY_GAPS.md — Grandeza, baseline

**Date:** 2027-01-01 · `grandeza-redesign` @ `320c0b8`.
Verified against the live preview with `curl -I` and by reading `public/_headers`
and `functions/api/maya/*`.

No credentials were read, printed or committed during this audit.

---

## Headers in production — measured

Confirmed present on `https://grandeza-redesign.grandeza.pages.dev/`:

| Header | Value | Verdict |
|---|---|---|
| `strict-transport-security` | `max-age=31536000; includeSubDomains` | ✅ (no `preload`, deliberately — documented in `_headers`) |
| `x-content-type-options` | `nosniff` | ✅ |
| `referrer-policy` | `strict-origin-when-cross-origin` | ✅ |
| `x-frame-options` | `SAMEORIGIN` | ✅ |
| `permissions-policy` | `geolocation=(), microphone=(), camera=()` | ✅ |
| `content-security-policy` | **absent** | ❌ SEC-1 |

`/api/*` correctly carries `Cache-Control: no-store` and `X-Robots-Tag: noindex`.

---

## SEC-1 · High · No Content-Security-Policy

The policy is written in `public/_headers` but **entirely commented out**, and
its absence is confirmed on the live response. The file documents why:

> The pages use inline `<style>`/`<script>` and one remote image host, so a
> strict CSP would break them as-is.

Measured blockers on `/`: **1 inline `<style>`, 3 inline `<script>`**.
Plus the remote image host in SEC-2.

This contradicts Kai's standing security mandate ("CSP headers strict mode").
It is the most significant gap in this audit.

**Path to closing it:**
1. Self-host the CloudFront images (SEC-2). Removes `img-src` third parties.
2. Move inline CSS/JS into `/assets`, or add SHA-256 hashes for what must stay
   inline. Pages has no request-time nonce mechanism on static assets, so
   hashes are the practical route for a no-build-step site.
3. Ship the commented policy, keeping the `googletagmanager` /
   `google-analytics` / `cloudflareinsights` origins. The file already warns:
   omit them and GA4 is blocked silently — the page looks fine and no data
   arrives.
4. Deploy to a preview and verify with `curl -I` before `main`.

---

## SEC-2 · High · Eight pages depend on a personal third-party CDN

26 image URLs across 8 pages resolve to:

```
https://d8j0ntlcm91z4.cloudfront.net/user_3F5ssCqR5J7p1iLhp9GPzJjUxk5/hf_2026…
```

A Higgsfield generation-output path, scoped to a personal account identifier.

**Affected:** `/landing`, `/scan`, `/product/hardening`,
`/tcpa-compliance-hvac-plumbing`, `/tcpa-penalties`,
`/dnc-compliance-contractors`, `/a2p-10dlc-registration`,
`/appointment-reminder-compliance`.
**`/` is clean** — Maya's portrait is self-hosted under `/img/`.

Three distinct risks:

1. **Availability.** If the account lapses, rotates, or the provider changes
   its CDN, eight pages lose their imagery with no warning and no fallback.
2. **Disclosure.** The account identifier is published in page source.
3. **Integrity.** Images on those pages are served from a host Grandeza does
   not control.

`_headers` already anticipates the fix — the `/img/*` immutable-cache rule
carries the note *"once moved off the Higgsfield CDN"*. The work was planned
and not finished.

---

## SEC-3 · Medium · No CI, therefore no automated security gate

No `.github/` directory exists. Consequences:

- The 16 Maya policy tests run only when a human remembers.
- No dependency scanning — though note the attack surface here is unusually
  small: **no `package.json`, no `node_modules`, no third-party runtime JS**.
- Nothing enforces the `CLAUDE.md` rules mechanically. The `#can` / `chat.js`
  parity rule, the $99.99 price rule and the "never promise phone calls" rule
  are all currently protected by discipline alone.

Phase 8 of the 2027 brief requires automated security checks in CI. There is no
CI to add them to. **Recommend a minimal GitHub Actions workflow first**: run
`node --test tests/maya-policy.test.mjs`, then add checks that grep for the
hard-rule violations (a price other than $99.99 in `public/`, drift between the
`#can` list and `chat.js`).

---

## SEC-4 · Medium · Maya's backend cannot be exercised before deploy

`wrangler pages dev` refuses to start:

> This Worker requires compatibility date "2027-01-01", but the newest date
> supported by this server binary is "2026-07-02".

Installed wrangler is 4.177.0. Every change to `functions/` — the code handling
user input, prompt construction, lead forwarding and the Anthropic key — must
be tested by deploying it. That is a security-relevant gap, not just a
convenience one: prompt-injection and authorization changes cannot be
rehearsed locally.

**Fix:** upgrade wrangler before any Phase 5 or Phase 8 work.

---

## What the brief asks for that this audit could NOT verify

Listed explicitly so nobody mistakes silence for a pass. Phase 8 requires an
audit of each of these; `functions/` would not run locally, so each was read
but not exercised:

| Area | Status |
|---|---|
| Tenant isolation | **Not verified.** Demo personas exist (`data-maya-persona="law"`); isolation for the proposed 8 industry demos does not exist yet and must be designed. |
| API authentication / authorization | **Not exercised.** `functions/api/maya/` read only. |
| Webhook verification | **Not verified.** `intake.js` forwards to a webhook; signature handling unconfirmed. |
| Rate limiting | **Not verified.** No rate-limit configuration found in `_headers` or `functions/`; Cloudflare-level rules, if any, are outside the repo. |
| Prompt injection | **Not tested.** `chat.js` contains strong instruction-level guardrails (approved sources only, hard price rule, legal-advice refusal, emergency routing) but instruction-level defence is not a control that can be declared effective without adversarial testing. |
| Secret management | **Partially verified.** No secrets found in the repository. Key resolution falls back `ANTHROPIC_API_KEY` → `ANTHROPIC_API_KEY_2`, covered by the test suite. |
| Data retention | **Not verified.** |
| Payment handling | **Not applicable** — no payment flow exists on the site today. |
| Appointment integrity | **Not verified.** |
| Consent enforcement | **Partially verified.** `consent.js` gates GA4 on the front end; server-side consent enforcement not exercised. |

---

## Claims that must not be made

Per the brief and per `CLAUDE.md`:

- No independent security certification or penetration test has been performed.
  Nothing on the site may say or imply otherwise.
- No guarantee of legal compliance. `chat.js` already enforces this for Maya;
  the rule applies equally to any new page copy.
- The existing `/security` page was not line-audited in this pass. Before
  launch, every claim on it must be matched to a verified implementation or
  relabelled as a future commitment.
