# Grandeza design system (locked)

Locked 1 January 2027, after Kai approved the homepage hero. Hallmark reads this file before
every page; it outranks Hallmark's own direction and is outranked only by `CLAUDE.md`.

## Direction

- **Shape** Marquee Hero · **genre** atmospheric · **draw** b859df
- **Theme** the brand, kept. Archivo variable, brass on deep navy. Hallmark deals a theme only
  where there is no brand; Grandeza has one.
- **Hero posture** Stage on `/`. Other pages: Banner for the guides and legal, Counter for
  `/pricing` and `/scan`, Settled elsewhere. One posture per route, named in each page's stamp.
- **Signature** Maya's live chat. Not a picture of a chat.
- **Nav** masthead · **Footer** letter close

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

## Standing waivers

- `7a` on `.chat` and Maya's panel: she is a lit screen in a dark room, and `maya.js` paints
  her. Tinting her breaks the one real thing on the page.
- Atmospheric refuses light sections in a dark build. Grandeza's night-to-dawn arc is the
  page's own argument (the shop is closed, then it is morning), not a stray light section.
- `58` (the screen budget) reports as a note. The words are the owner's.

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
