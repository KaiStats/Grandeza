# IMPLEMENTATION_PLAN.md — Grandeza 2027

**Date:** 2027-01-01 · `grandeza-redesign` @ `320c0b8`
**Status:** Phase 1 complete. **Phases 2–10 are blocked pending four decisions below.**

The brief's own execution rules say: *"Begin with the repository audit. Create a
detailed implementation plan before making material architectural changes."*
That is what this is. No site code has been modified.

---

## Part A — Four decisions only Kai can make

These are not requests for reassurance. Each is a direct collision between the
2027 brief and a rule already written down in this repository, and each changes
what gets built.

### Decision 1 · "Maya Lite" collides with a hard price rule — BLOCKING

**The brief (Phase 3 §7)** asks to "Separate Maya Lite from full Maya", and
introduces `Founding Website Special — $297 setup plus $49/month`.

**The repository says, twice:**

- `CLAUDE.md`: *"Maya's price is $99.99 a month. Do not publish any other price
  for her."*
- `functions/api/maya/chat.js`, under `## PRICING — hard rule`: *"You cost
  **$99.99 a month**, one flat price. Never offer a discount or a special price.
  Never invent or confirm any other number."*

A "Maya Lite" at any other price breaks both. A website bundle at `$49/month`
that includes any Maya capability will be read by visitors — and by Maya
herself, who answers pricing questions live — as Maya costing $49.

Note the brief's **Maya Standalone $99.99/month is consistent** and needs no
decision. The conflict is only Maya Lite and the bundled monthly figure.

**Options:**
- **(a)** Drop Maya Lite. Website packages priced for the website only, with
  Maya added at her flat $99.99. No rule changes. *Recommended — it keeps the
  clearest thing about the offer clear.*
- **(b)** Keep Maya Lite. Then `CLAUDE.md` and the `chat.js` pricing block must
  both be rewritten **first**, and the 16 policy tests reviewed, before any page
  publishes a second Maya price.
- **(c)** Defer all website-division pricing to a quote, publish no figures.

### Decision 2 · A third business line does not exist in the product yet

**The brief** positions Grandeza as three divisions, with **Premium website and
application development** as division 1 and Maya as flagship.

**Reality:** the website and Maya's system prompt describe one product plus a
compliance practice. `chat.js` tells Maya what Grandeza sells; it has no notion
of a website-development division. `CLAUDE.md` requires the capability list in
`public/index.html` (`#can`) and the one in `chat.js` to **match**.

So the moment a "We build websites" division appears on the site, Maya is
out of sync — a visitor asking her "do you build websites?" gets a wrong answer
from the company's own front desk.

**This means Phase 3 cannot ship without editing `functions/`** — which
`docs/redesign-brief.md` explicitly placed out of scope. That scope change is
Kai's to make.

**Needed from Kai:** confirmation the division is real and sellable today, plus
the exact capability wording for `chat.js`, so the two lists can move together
in one commit.

### Decision 3 · Plain HTML versus "reusable production components"

**`CLAUDE.md`:** *"Plain HTML, CSS and JS… There is no build step."*
**`docs/redesign-brief.md`:** *"Do not add React, Tailwind or a build step.
Only Kai can change this."*

**The brief (Phase 2)** asks for "reusable production components rather than
isolated page-specific implementations", plus page transitions, and an
evaluation of Motion, GSAP and Three.js.

Most of Phase 2 is achievable in plain HTML and CSS — design tokens as custom
properties, a real button/form/nav system, motion principles. The site already
does this well in `assets/site.css`.

The genuine friction is **Phase 4's "consistent navigation and footer
components throughout"** across 14+ pages. Without a build step there is no
include mechanism: a nav change means editing every HTML file by hand, and
they drift. Three honest options:

- **(a)** Stay plain. Accept hand-maintained duplication; add a CI check that
  fails when nav/footer markup diverges between pages. *Recommended — it keeps
  the no-build-step rule and makes drift impossible to miss.*
- **(b)** Client-side injection of shared nav/footer from one JS file. No build
  step, but it costs a render tick and is worse for SEO and LCP — and LCP is
  currently 2.3 s with no headroom to spare.
- **(c)** Kai lifts the no-build-step rule.

### Decision 4 · Two live briefs now contradict each other

`docs/redesign-brief.md` (dated 2027-01-01, the same day) directs a **different
redesign**: compliance-first positioning, a specific page order, Maya's face and
chat staying on the homepage's first screen, and a tool chain of Hallmark, 21st,
Astryx, Hairline and Unslop. I was mid-step-0 of that brief when this one arrived.

The 2027 brief supersedes it on positioning, navigation, pricing and page
inventory — but nothing says so in writing, and both are checked in.

**Needed:** an explicit ruling. If the 2027 brief wins, `docs/redesign-brief.md`
should be marked superseded so the next session does not follow the wrong one.
Note that brief's tool chain is also partly unavailable: **21st is not logged
in**, and Hairline was never vendored.

---

## Part B — Work that is safe to start now

None of this needs a decision above. All of it is low-risk, reversible, and
makes the later phases measurable.

| # | Work | Why first | Effort |
|---|---|---|---|
| B1 | **Instrument the funnel** (Phase 7 events: chat opened, first message, conversation completed, lead emitted, scan started/completed, pricing viewed, CTA clicks) | Without this, the "before-and-after" comparison the brief demands as a final deliverable **cannot be produced**. Measure before changing. | S |
| B2 | **Fix the mobile consent banner** (`CONVERSION_AUDIT.md` CONV-1) | It hides both homepage CTAs at 390 on first load. Highest-leverage fix on the site and it is small. | S |
| B3 | **`srcset` for Maya's portrait** (`PERFORMANCE_BASELINE.md`) | The only real Lighthouse opportunity — 54 KiB on the LCP element, on mobile. Remember the `?v=` bump. | S |
| B4 | **Add a favicon** | Every page load 404s; blank tab icon in front of prospects. | XS |
| B5 | **Minimal CI** — run `node --test tests/maya-policy.test.mjs`, plus grep guards for hard-rule violations (any price other than $99.99 in `public/`, `#can`↔`chat.js` drift, "answer*s* phone calls" promises) | Phase 8 needs CI to exist. Today the hard rules are protected by memory alone. | S |
| B6 | **Upgrade wrangler** | `functions/` cannot run locally at all right now (compat date 2027-01-01 > workerd 2026-07-02). Blocks Phases 5 and 8. | XS |
| B7 | **Self-host the 8 pages' CloudFront images** | Removes a personal third-party dependency and an account identifier from page source — and unblocks B8. | M |
| B8 | **Ship the CSP** (already written, commented out in `_headers`) | Closes the highest security gap. Requires B7 plus hashing the 1 inline `<style>` and 3 inline `<script>`. | M |

**Suggested order:** B6 → B4 → B3 → B2 → B1 → B5 → B7 → B8.
Incremental commits, policy tests before each, preview deploy, no `main`.

---

## Part C — Phase-by-phase notes and dependencies

- **Phase 2 (Design system):** proceed in plain CSS custom properties, blocked
  only on Decision 3 for the shared-component question. The brief's palette
  (Obsidian `#09090B`, Graphite `#18181B`, Champagne `#C9A96E`, Ivory `#F5F3EE`,
  Silver `#A1A1AA`) is a **departure** from the current dark-navy-and-amber
  identity. Confirm before tokenising, and check contrast: champagne on obsidian
  needs verification at small sizes to hold the current Accessibility 100.
- **Phase 3 §4 (Live Maya Experience Center):** the brief correctly requires
  isolated demo tenants and no real appointments, messages or transactions. One
  persona exists today (`data-maya-persona="law"`). Eight industry demos wired
  to the live Anthropic backend is the **largest and riskiest** piece of work in
  the brief. It needs its own design, and it needs B6 first.
- **Phase 3 §5 (Portfolio):** the Horizon Star URL in the brief
  (`horizon-star-sunrise.rainmakker247.workers.dev`) is **not** the project at
  `~/Projects/horizon-star` I audited earlier today. Confirm which deployment is
  the canonical one before screenshotting.
- **Phase 3 §6 (Revenue calculator):** acceptable only with the brief's own
  guardrails — label estimates and assumptions, never present recovered revenue
  as net profit. Inputs must come from the visitor; no default that implies a
  typical result.
- **Phase 5 (Anthropic cost):** requires B6. "Verify current model availability
  and pricing" must be done against live documentation at build time — do not
  rely on any figure in this document.
- **Phase 9 (Performance):** targets are **already met** (98 / 100 / 100, LCP
  2.3 s, TBT 40 ms, CLS 0). Treat this phase as regression protection. Re-measure
  on a preview deploy after every phase, never locally.
- **Phase 10 (Acceptance):** do **not** use Chrome `--window-size` screenshots to
  judge responsive behaviour — they report false overflow below 1440. Use a real
  viewport. See `UX_AUDIT.md`.

---

## Part D — Tools: what is actually available

The brief says "Do not pretend a connector was used if it is unavailable."

| Requested | Status |
|---|---|
| Cloudflare | ⚠️ docs MCP connected; builds/observability need auth; `wrangler` installed but too old to run this project |
| GitHub | ⚠️ MCP auth header malformed; local `git`/`gh` work |
| Playwright | ❌ not installed — Chrome headless + `rea` MCP used instead |
| Figma | ❌ no Figma MCP or plugin connected |
| Context7 | ❌ not connected |
| Sentry | ❌ not configured for this project |
| Higgsfield | ⚠️ skill present, **deliberately not run** — incurs paid generation, which the brief forbids without approval |
| Lighthouse | ✅ via `npx` |

---

## What I have not done

No site file changed. No commit to `main`. No paid service used. No credential
read. Phases 2 through 10 not started. The 16 Maya policy tests pass unchanged.
