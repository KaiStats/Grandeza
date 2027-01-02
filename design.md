# Grandeza design system (locked)

Locked 1 January 2027, after Kai approved the homepage hero. Hallmark reads this file before
every page; it outranks Hallmark's own direction and is outranked only by `CLAUDE.md`.

**The homepage has moved on.** Kai turned down the locked hero on 1 January 2027: it did not read as a
premium site, and Maya has to walk and talk. The homepage now lives in `public/assets/home.css`, `home.js`
and `public/assets/maya/` (her footage). The other pages still follow the rules below until Kai says to
bring them over. Where this file points at the `:root` block in `index.html`, use the one in `home.css`.

## Direction

- **Shape** Marquee Hero · **genre** atmospheric · **draw** b859df
- **Theme** the brand, kept. Archivo variable, brass on deep navy. Hallmark deals a theme only
  where there is no brand; Grandeza has one.
- **Hero posture** Stage on `/`. Ledge on every page that shares `/assets/site.css`: a night
  plate running edge to edge, the headline at `--step-display` on the left, the standfirst and
  the action on a hairline at the right, both sitting on the same baseline. One posture per
  route, named in each page's stamp.
- **Signature** Maya's live chat on `/`. On the shared pages, **the record index**: every
  ledger entry carries its own number, small, tabular, under a hairline. Not a picture of a
  chat, and not a counting device standing in for a metric.
- **Nav** masthead · **Footer** letter close

## The record (the shared pages)

Revised 1 January 2027, after Kai's verdict on the first pass: *"this does not remind me of a
10k site."* He was right. The first pass brought fifteen pages to the Floor without designing
them: a text hero on a radial wash, 180px of dead air, identical bordered boxes in a grid, a
centred dark box at the end. Compliance, not composition.

Grandeza sells evidence — a score, an audit trail, a signed binder — so the shared pages are
built like one. Three rules, and breaking any of them is what produced the template:

1. **A rule, not a box.** Borders separate; they never enclose. `.card` and `.plan` are
   hairline-topped entries sitting on the page, not filled boxes floating on a tint. A box is
   allowed only where a box is the real object: `.card.boxed`.
2. **One thing per screen is large.** `--step-display` (up to 74px) and `--step-figure` exist
   because the old scale stopped at 59px, so nothing on any page was ever big. Everything that
   is not the one large thing is small and quiet.
3. **No decorative wash.** If a band has colour it is because it is night. The radial gold
   glows behind the old hero and the old close are gone and do not come back.

The page is a run of full-bleed bands, paper against night: night hero → paper record → night
close. `--night-1/2/3` are the only stops any night gradient uses, so there is one night on
the site and not five.

Patterns, all in `/assets/site.css`: `.ledger` (numbered entries, heading against body, full
measure), `.card` inside a `.grid` (the same entry, in columns), `.slab` (one statement at
figure size over a 2px rule), `.hero-head` / `.hero-side` (the split hero), `.band-night` /
`.band-paper`, `.hero-fact` (the page's one real number, beside the headline).

Two things that look like details and are not: links on a night plate are written
`a:not(.btn)`, because `.cta-band a` outranks `.btn-primary` and turned the gold button's
label near-white on gold (1.83:1); and the index is scoped to `.grid > .card`, so a standalone
note is not numbered `01`.

## Tokens

`/assets/tokens.css` holds the scale and the palette; `/assets/base.css` holds the Floor.
Both are imported at the top of every page's stylesheet, before any rule.

**The night rule.** `--color-*` tokens swap under `prefers-color-scheme` and `[data-theme]`.
The masthead and the hero are night in *both* modes, so they take `--on-night` and
`--on-night-2`, which never swap. Using `--color-ink` on a night surface puts dark text on a
dark ground in light mode. This is the single easiest mistake to make on this site.

Never `#fff` or `#000`. The Floor rejects pure absolutes: tint toward the anchor hue.
`--on-night` is `oklch(96.4% 0.009 243)`.

## What Maya's code reads

`assets/maya.js` paints her panel from the page's own custom properties: `--font-body`,
`--font-display`, `--bg`, `--surface`, `--surface-2`, `--ink`, `--ink-soft`, `--ink-faint`,
`--line`, `--line-strong`, `--accent`. Keep every one of those names declared. They may alias
the Hallmark tokens; they may not disappear.

## Scope: documents against app screens

The ledger is for records. `/scan/start` is not a record — it is a console you work
through one question at a time — so its question panel stays a filled card with a radius,
and the hairline-ledger `.card` does not apply to it. That is deliberate, not drift. The
test: if a visitor reads it, it is a record and takes the ledger; if a visitor operates it,
it is an app screen and takes a panel.

## Two exceptions worth knowing

- `/scan/start` **inlines** the token values instead of importing `tokens.css` and
  `base.css`, against the per-page recipe below. It is also built into a standalone
  shareable artifact, where an absolute `@import` arrives as a 404 and an unstyled page.
  The consequence is real: that page does not follow a change to `tokens.css`, so any
  token edit has to be mirrored there by hand.
- Analytics is consent-gated on every page that loads it, and **nineteen of the twenty-one
  pages load it**. The two demo routes, `/demo/law-intake` and `/demo/one-pager`, reference
  `consent.js` in a comment but never load it, so they show no consent bar and are not
  counted at all. That is safe — nothing tracks there — but it means Cloudflare's pageview
  figures exclude the law-firm demo, which is the page most likely to be shown to a
  prospect. `maya.js` guards its two `gzTrack` calls with `if (window.gzTrack)`, so the
  absence throws nothing. Whether the demos should carry a consent bar is Kai's call.
  **If it is added, the cost is measured, not guessed.** Both routes were rendered with
  `consent.js` in place on 2 January 2027 and reverted: 44c and 79 both still pass and the
  URL tier stays at 0 FAIL and 0 REFLEX, so the tight fold on `/demo/law-intake` (its hero
  ends at y=899 against a 900px viewport) survives the bar. What moves is gate 58: the bar
  puts about 23 words on the first screen, taking law-intake from 82 to 105 and the
  one-pager from 82 to 103 against an 80-word budget. Both stay NOTEs under
  `redesign: full`, but law-intake goes from two words over to twenty-five.

  **In site context that is still the lightest first screen here.** Counted the same way
  across pages, in the first 900px at 1440 wide, the eight pages sampled that already carry
  the bar run 109 to 171 words: `/product/guardian` 109, `/security` 117, `/pricing` 118,
  `/scan` 138, `/tcpa-penalties` 143, `/about` 142, `/` 162, `/landing` 171. `/demo/law-intake`
  without the bar is 87, the emptiest screen on the site. So the demos were never two words
  over a budget the rest of the site meets; they were under a budget that excluded a cost
  every other page already pays. Adding the bar would put law-intake on the same footing as
  everything else and still leave it the lightest of them. (Those figures come from a
  uniform DOM walk, not from sloplint's counter, so compare them only with each other.)
  `/scan` and `/scan/start`
  carried their own ungated `gtag('config', ...)` in the head and fired a Google page_view
  before any consent; they now load `/assets/consent.js` like the other seventeen pages.
  `consent.js` defines `window.gtag` as a safe dataLayer shim and `window.gzTrack`, which
  queues events fired before consent and replays them after, so the scan's own event calls
  never throw while analytics is off. **Nothing that tracks may load before the visitor
  accepts.** `ANALYTICS.ga4Id` in `consent.js` stays empty: on 1 January 2027 Kai chose
  **Cloudflare Web Analytics** over Google Analytics. It is cookieless, and `consent.js`
  supports it through `ANALYTICS.cloudflareToken`, which Kai supplied on 1 January 2027 and
  which is live. The beacon token is public by design — it ships in the HTML of every page
  that uses it and reads nothing back — so it lives in the file, not in a secret. It loads
  from `loadAnalytics()`, so it stays behind consent like everything else: stricter than most
  regions require of a cookieless beacon, and the right posture for a company that sells
  compliance.

  **`gzTrack` currently measures nothing, and that is expected.** Cloudflare Web Analytics
  counts pageviews; it has no custom-event endpoint the beacon can post to, and Google is
  gone. Every `gzTrack` call queues (25 at most) and is dropped. The call sites stay because
  they mark the real conversion points and cost nothing, but counting conversions needs an
  events destination, not an edit to `consent.js`.

## Maya's focus ring, and the light band on /demo/law-intake

Maya's launcher is drawn by `maya.js`, not by any page's stylesheet, so no page rule can
reach it. It used to be `outline:2px solid #c6a15b` — brass, which measures about 2.2:1 on
light paper and passed gate 26a on every page only because each one happened to end its tab
order on a dark band. That is not a design, it is a coincidence, and it broke the moment a
button moved below the fold.

It now draws a two-tone ring: a dark outline with a light halo, so one of the two always
contrasts. Measured 16.98:1 on paper, 16.97:1 on night, 16.71:1 against the pill itself.
**Do not reintroduce a single-colour focus ring here.** Brass has now failed as a focus ring
three times in this redesign. `var(--color-focus, #c6a15b)` would not help: the fallback is
the same brass, and the custom property cannot reach a shadow-free fixed element painted
from script.

The consequence for `/demo/law-intake`: its practice-areas band is the **light** paper well
and should stay that way. Painting it navy was tried as a gate-26a fix and does not work —
by the time focus reaches the launcher the page has scrolled past that band — and the firm's
ledger reads better on paper than on navy. The navy footer's phone link still ends the tab
walk on a dark surface, but the ring no longer depends on it.

## Claims this site does not make

CLAUDE.md says never invent a customer, quote, star rating, number, logo or date.
These three were on the site and are gone. Do not let them back without Kai.

- **"The average first-time score."** `/scan` set 43/100 in display type and called it
  the average for contractors. Nobody measured it. The figure now reads **18 controls**,
  which is true and already stated seven times on that page. The sample audit console
  above it still sweeps to 43: that is one made-up intake and is labelled as one, in the
  copy and in its aria-label. Keep the two apart.
- **"Reviewed by TCPA counsel"** and **"Attorney-reviewed methodology."** Asked directly
  on 1 January 2027, Kai confirmed no attorney has reviewed the methodology. Removed from
  `/scan` and from the Steidinger guide's CTA. What survives is checkable: the 18 controls
  are drawn from the TCPA statute, current FCC rules and active litigation patterns. If a
  real review ever happens, the claim can come back — and only then.

Six further unsourced claims are listed in `docs/legal-gaps.md` and still need Kai. The
worst is "$50,000 to defend and settle" on `/tcpa-penalties`.

**No outside hosts.** Every image the site references lives in `public/img`. Three were
hotlinked to a Higgsfield CDN bucket until 1 January 2027; an `og:image` has no fallback,
so they would have broken silently. Do not point metadata at a host nobody here controls.

## Standing waivers

- `7a` on `.chat` and Maya's panel: she is a lit screen in a dark room, and `maya.js` paints
  her. Tinting her breaks the one real thing on the page.
- Atmospheric refuses light sections in a dark build. Grandeza's night-to-dawn arc is the
  page's own argument (the shop is closed, then it is morning), not a stray light section.
- `58` (the screen budget) reports as a note. The words are the owner's.
- `59` on the shared pages: the section rhythm is set below the 120px floor on purpose.
  Gate-compliant air is what read as the template — these sections are two to four short
  entries, and 120px of nothing on each side of one reads as emptiness, not as luxury. The
  band and the entry's own rule carry the separation instead.
- `77` on the three two-entry ledgers. The gate's cures are a 300px visual, three across, or a
  statement; there is no photograph to put beside them, and inventing a third entry or a
  figure is what `CLAUDE.md` forbids outright.
- `78` on the guides and legal: inside a document an `h2` is a subsection head.
- `19` on four page titles, **by Kai's decision on 1 January 2027**, not by oversight:
  `Survive the Audit — The Grandeza Scan`, `Grandeza — Compliant intake for HVAC &
  plumbing pros`, `Silver Mesa Law Group — Demo` and `Maya — AI Intake Demo` keep their em
  dash. The brief freezes page titles and two of them are indexed. Four FAILs stand. Do not
  "fix" these: a dash sweep once rewrote fourteen titles and eight descriptions here and had
  to be reverted byte for byte from `eba5bdb~1`.

## Copy

**The one message, on every page** (Kai, 1 January 2027):

> The old way: voicemail, missed calls, and calling people back tomorrow.
> **The new way: the front desk that never sleeps.**

Say it in the words of the page it is on. Never restate it twice on one page. It is a
description of Maya, not a trademark: set it in the page's own type, never in quotes or caps.

Never an invented customer, quote, rating, logo, number or date. No second price.
Maya does not answer phone calls.

## The per-page recipe

`public/index.html` is the reference implementation. Every other page is brought to the same
floor the same way. Nothing here is a matter of taste; all of it is a gate.

**1. The stamp.** Line 1 of the page's CSS, then the critique line, then any waiver, all inside
the first 40 lines, then `@import` of `tokens.css` and `base.css` before any rule.

**2. The token block.** Copy the `:root` block from `index.html`. Every colour on the page
resolves to one of these names; no literal past `:root` (Floor 1). The night inks are:

    --on-night  --on-night-2  --on-night-3  --on-night-4     ink on the navy
    --on-blazer-2  --on-blazer-3                             ink on the blazer band
    --on-gold  --on-gold-2                                   ink on the brass band
    --mask-ink  --screen  --shadow-night  --veil  --veil-soft
    --col-gap   one column gap for every multi-column section on the page

**3. The focus ring is never gold.** Gold measures 2:1 on a light surface. Dark `--ink` is the
base ring; the night bands override to `--on-night`:

    :focus-visible{outline:3px solid var(--ink);outline-offset:3px;border-radius:4px}
    .top :focus-visible,.hero :focus-visible,.night :focus-visible,
    .safe :focus-visible,.close :focus-visible,footer :focus-visible{outline-color:var(--on-night)}

Maya's panel and the cookie notice carry their own rings, in `maya.js` and `consent.js`. They
are fixed overlays that land on any page, so they do not inherit the page's. Already done —
do not add page rules for them.

**4. Mechanical sweep.** Spacing on the 4px scale · three weights only (400, 600, 800) ·
`minmax(0,1fr)` on any track that holds an image · `:active` and `:disabled` on every control ·
`white-space:nowrap` on chip labels · typographic apostrophes in prose · `tabular-nums` on any
figure set at display size · 120px or more between sections.

**5. The sweep itself.**

    node ~/.claude/skills/hallmark/scripts/sloplint.mjs public/<page>.html \
      --genre atmospheric --render --url http://127.0.0.1:8789/<route>
    rm -rf public/**/.hallmark          # it must never be written inside public/

**The `--url` tier is authoritative.** sloplint lints each file on its own and does not follow a
`<link rel=stylesheet>`, so read the file tier knowing what it cannot see:

- On any page, it reports gate 76 ("an image that does not load") and a font fallback, because
  it reads `/img` and `/assets` off disk where an absolute path has no root. Answer both in the
  stamp; never change the paths to suit a linter.
- On the fifteen pages whose CSS is entirely `/assets/site.css`, the file tier sees **no CSS at
  all**, so it also reports 26a (no focus ring), 34 (no `overflow-x: clip`), 44b and 44d (an
  unstyled h1 crossing the fold and text at the edge) and 26b. Every one of those is satisfied
  in `site.css`, which lints on its own at 0 FAIL. Lint `site.css` separately and trust the
  `--url` tier for those pages; do not paste duplicate CSS into fifteen files to quiet a linter. Render-tier findings (44c, 39b, 59) are
measured from screenshots and cannot be waived by a source comment: waive them in the stamp
anyway, on the record.

**6. Never touched.** Every URL, `<title>`, description, canonical, structured data and sitemap
entry · `id="main"`, `class="skip"` · `data-maya-inline` and every `data-maya-open` · the
`consent.js` tag and G-F4KBCCR6WT behind it · every inline script in `/scan/start` and the
questions, 18 controls, weights and scoring it runs · the wording of `/privacy` and `/terms`.
Bump `?v=` on any page that loads a file you changed.
