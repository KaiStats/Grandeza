# UX_AUDIT.md — Grandeza, baseline

**Date:** 2027-01-01 · Measured against `grandeza-redesign` @ `320c0b8`.

---

## Method and its limits

Captured 8 routes at 1440, 768 and 390 with headless Chrome (24 screenshots,
`docs/audit/shots/`), plus Playwright-backed captures via the `rea` MCP for
verification.

**A warning for whoever picks this up.** The bulk Chrome `--window-size`
captures are **reliable at 1440 and unreliable below it**. At 390 they render
content clipped off the right edge, implying horizontal overflow. A
Playwright-backed capture at a true 390×844 viewport shows the page wrapping
correctly with no overflow at all. The clipping is a capture artifact of
Chrome's old headless mode, not a site defect.

**Do not sign off Phase 10's "no horizontal overflow" criterion using
`--window-size` screenshots.** Use a real viewport.

---

## What works, and works well

This is a competently built site. The audit did not find the usual problems.

- **Accessibility scores 100** on automated Lighthouse, in production. No
  contrast failures, no missing labels, no heading-order faults.
- **CLS is 0.** Images carry explicit `width`/`height`; nothing reflows.
- **Reduced motion, focus states and skip links** are handled in `site.css`.
- **Dark and light themes** both ship, with a toggle in the header.
- **Responsive layout is sound** at 390 — verified with a true viewport.
- **The ready/coming split is honest and legible.** `/pricing` states "Ready
  now:" and "Coming next:" in plain language in the same paragraph block, and
  names the carrier-approval dependency for texting rather than hiding it.
- **Maya discloses she is an AI** in the hero sub-copy: *"Maya is an AI, and she
  says so. This chat is really her, so try her."*

---

## Findings

### UX-1 · High · The consent banner buries the primary CTA on mobile

At 390×844 on first load, the cookie banner occupies the lower third of the
viewport. It truncates the hero paragraph mid-sentence ("…in English and
**Spanish.**") and **completely hides both the "Get Maya" button and the
"$99.99 a month" button**, which sit directly beneath it.

A first-time mobile visitor sees Maya's face, a headline, a half-sentence and a
cookie dialog. The entire conversion path is occluded until they dismiss it.

The same banner overlaps the "Hardening" card on `/pricing` at 1440, though
less damagingly.

### UX-2 · Medium · The hero image dominates the first screen on mobile

At 390, Maya's portrait consumes roughly the top 45% of the viewport before any
words appear. The headline begins below the fold-line of a typical phone. The
portrait is the brand's strongest asset, so this is a balance question rather
than a defect — but the headline and CTA currently lose the fight.

### UX-3 · Low · No favicon

No `favicon.ico`, no `<link rel="icon">`. The browser tab shows a blank page
icon on every visit — visible to a prospect during a screen-share or when the
tab sits alongside competitors. Every page load also logs a 404.

### UX-4 · Low · Navigation does not expose the product range

Current nav: Product · Pricing · Guides · About, plus a theme toggle and a
"Free scan" button. This reads as a single-product site. The 2027 brief asks
the navigation to carry three commercial divisions, which the current
information architecture has no room for. See `IMPLEMENTATION_PLAN.md`.

---

## Coverage gaps in this audit

Stated plainly rather than implied:

- **Tablet (768) not assessed.** The bulk captures at that width share the
  narrow-viewport artifact described above and were not re-verified.
- **`/scan/start` not captured.** It carries inline scripts that `CLAUDE.md`
  protects; it needs a careful interactive pass, not a screenshot.
- **Maya's chat was not exercised.** The local shim serves `public/` only;
  `functions/` cannot run locally (see `WEBSITE_AUDIT.md`, defect 4), so no
  conversation, booking or Spanish-language flow was tested.
- **No screen-reader pass.** Lighthouse's automated 100 is not a WCAG 2.2 AA
  review, which the brief correctly asks for separately.
- **No keyboard traversal test.**
