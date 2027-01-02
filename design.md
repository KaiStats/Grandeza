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
