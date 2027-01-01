# CONVERSION_AUDIT.md — Grandeza, baseline

**Date:** 2027-01-01 · `grandeza-redesign` @ `320c0b8`.

---

## The funnel as it stands

One product, one price, two entry points:

1. **Talk to Maya** — the inline chat on `/`, the `Ask Maya` dock on every
   other page, and every `data-maya-open` button. Maya qualifies the visitor,
   then collects name / business / phone-or-email and hands the lead to
   Grandeza through `functions/api/maya/intake.js`.
2. **Free scan** — `/scan` → `/scan/start`, an 18-control compliance
   questionnaire producing a 0–100 Grandeza Score, used to open the
   Hardening / Guardian / Protected Intake conversation.

The primary action on the homepage is **talk to Maya**, and the page is built
around it: her portrait is the hero, and the live chat sits beside it above the
fold at 1440.

---

## What is working

- **One price, stated without hedging.** `/pricing` leads with "Maya is $99.99
  a month." No tier grid, no "contact us", no anchoring games. For a
  small-business buyer this removes the single biggest source of friction.
- **The chat is real, not a lead-capture form in disguise.** Suggested prompts
  ("What can you do?", "What do you cost?", "Do you answer the phone?", "Show
  me a demo") let a visitor self-qualify before giving up any detail. `chat.js`
  instructs Maya never to demand an email to keep talking.
- **Honest capability framing is itself a conversion asset.** Separating
  "Ready now" from "Coming next", and naming the carrier-approval dependency,
  builds the credibility this buyer needs. Competitors overclaim here.
- **A working demo exists** at `/demo/law-intake` with its own persona.
- **Analytics is consent-gated** through `assets/consent.js` (GA4
  `G-F4KBCCR6WT`), which is correct, but see CONV-3.

---

## Findings

### CONV-1 · Critical · The mobile hero hides both CTAs behind the consent banner

Verified at a true 390×844 viewport. On first load the cookie banner covers
**both** the "Get Maya" and "$99.99 a month" buttons entirely, and truncates
the value proposition mid-sentence.

Mobile is where this audience lives — owners on a phone between jobs. The
single most valuable pixel region on the site is occluded on first contact for
every new visitor.

This is the highest-leverage fix available and it is small: re-position the
banner, shrink it to a single line, or defer it until first scroll.

### CONV-2 · High · No measurement of the funnel

`assets/consent.js` loads GA4, but the audit found no event instrumentation
for the actions that matter: chat opened, first message sent, conversation
completed, lead block emitted, scan started, scan completed, pricing viewed.

Without these, nothing in this document can be confirmed or refuted by data,
and no redesign can be judged. Phase 7 of the 2027 brief specifies exactly the
right event list. **Instrument before redesigning**, otherwise the before/after
comparison the brief demands in its final deliverables cannot be produced.

### CONV-3 · Medium · Consent gating costs the top of the funnel

Because GA4 only loads after consent, every visitor who ignores or dismisses
the banner is invisible. Combined with CONV-1 — where the banner actively
blocks conversion — the current design both suppresses measurement and
suppresses the action being measured. Consider a privacy-preserving,
consent-free count of page views and CTA clicks that collects no personal data,
alongside consented GA4.

### CONV-4 · Medium · One price is clear, but leaves no ladder

$99.99 flat is a strength for clarity and a constraint for revenue: there is no
upgrade path on the site, and no way for a larger prospect to self-select into
a bigger engagement. The compliance services (Hardening, Protected Intake,
Guardian from $149/mo) are presented as a separate concern further down
`/pricing`, under a heading aimed at people who *already have a bot*.

The 2027 brief proposes a fuller ladder. That proposal collides with a hard
rule — see `IMPLEMENTATION_PLAN.md`, conflict 1. **It is not mine to resolve.**

### CONV-5 · Low · The scan's value is stated but not shown

`/scan` asks for three minutes before showing anything. A sample score, or the
shape of the output, would raise starts. No fabricated example — use a real
scan of a consenting business, or a clearly labelled demonstration.

---

## What cannot be assessed

- **No conversion data exists**, so every finding above is a reasoned judgment
  about the interface, not a measured result. Nothing here should be presented
  as a quantified uplift.
- **Maya's conversation quality was not tested** — `functions/` will not run
  locally (`WEBSITE_AUDIT.md`, defect 4). The most important conversion surface
  on the site is therefore unmeasured by this audit.
- **No A/B testing infrastructure** exists.
- **Revenue, traffic and close rates are unknown to me.** No such figure appears
  in this document, and none should be invented for the redesign.
