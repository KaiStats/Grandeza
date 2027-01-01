# Redesign brief: the whole Grandeza site

For Claude Code, working in this folder on the branch `grandeza-redesign`. Kai asked for this on January 1, 2027.

**Goal:** a local business owner lands on any page, understands what Maya does for them, and talks to her or buys her at $99.99 a month.

This branch already contains the Maya rebrand (new homepage, pricing and chat), which went live on January 1, 2027. That is the content to start from. The look is open: keep it, push it or replace it. Maya's face and her working chat stay on the first screen of the homepage.

## Step 0: check the tools, then stop if one is missing

| Tool | What it is | Its job here |
|---|---|---|
| Hallmark (`Nutlope/hallmark`) | Skill | **Leads.** Sets the direction, locks `design.md`, builds and sweeps every page |
| 21st (`21st-dev/magic-mcp`, now the 21st MCP) | MCP server | Finds real examples of a section before you build it: pricing, navigation, questions, footer |
| Astryx (`facebook/astryx`) | React 19 component system, with an MCP server | Reference for how a control should behave: states, keyboard, labels, spacing |
| Hairline (`lucasmarkes/hairline`) | Library of interactive line drawings. Not an MCP. Works without React | At most two drawings, on pages that have no photograph |
| Unslop (`heydamir/unslop`) | Claude Code plugin | **Last.** Audits the finished pages |

Run `claude mcp list` and `claude plugin list`, and check your skills. Report what is there. If one is missing, tell Kai which, and do not swap in something with a similar name: there are several different tools called Unslop.

**When they disagree:** the hard rules in `CLAUDE.md` win, then `design.md`, then Hallmark, then the rest. Unslop proposes its own direction; ignore that part and take only its findings.

**Stay in plain HTML.** Kai confirmed this. 21st and Astryx hand back React. Use them as references and rebuild the idea in HTML and CSS. Do not add React, Tailwind or a build step. Only Kai can change this.

**Hairline:** the full file is about 214 KB. Bundle only the drawings you use into one file in `public/assets/`, keep its MIT licence beside it, set its six colour properties from our tokens, and load it after the page. Never put one next to Maya's portrait.

## Step 1: plan, and show Kai before building

1. Run `/hallmark redesign public/` at full depth, up to its plan. Give it this brief as the answers to its questions.
2. Show Kai the plan and the homepage first screen, at 1440 and 390 wide.
3. Wait for his yes before the other pages. Lock `design.md` at the repo root after it.

Answers to Hallmark's questions:
- **Material:** Maya's portrait (`public/img/maya-1200.webp`, `maya-760.webp`, `maya-face-128.webp`), her live chat, the `#can` list, the four overnight examples (made up, and labelled as made up), the 23 kinds of business, the free scan. There are no customer quotes, logos or results yet.
- **Audience:** owners of small local businesses who miss customers while they work. Busy, on a phone, not technical.
- **The one action:** talk to Maya.
- **Feeling:** warm, capable, awake at night. A person you would trust with your front desk.

`docs/brand-system.md` and `docs/design-system.md` describe the old compliance brand. Use them for history only.

## Step 2: the pages, in this order

1. `/`, then `/pricing`
2. `/about`: it still opens on compliance. Retell it: who made Maya, and why a compliance company did
3. `/product/protected-intake`, `/product/hardening`, `/product/guardian`: keep the offers and prices, match the new system, say how each relates to Maya
4. `/scan`, then `/scan/start`: new look only. The questions, 18 controls, weights and scoring stay exactly as they are
5. The seven guides, `/security`, `/privacy`, `/terms`: new look only. Do not reword legal text or legal claims. Privacy and terms still contain template placeholders; list them for Kai
6. `/demo/law-intake` and `/demo/one-pager`: keep the law firm's own look and the "made-up firm" label

**`/landing` is on hold.** It has five-star quotes from "Marcus R.", "Dana L." and "Tomás W.", a "Trusted by" line and "Q3 2026 — limited to 8 new shops". Kai said on January 1, 2027 that the reviews are real, but this repo's own notes call them "illustrative placeholders" (`docs/website-copy.md`, `docs/cro-landing.md`, `docs/golive-runbook.md`). Until Kai settles that, copy none of it to another page. This overrides Hallmark's rule about carrying quotes over.

## What must survive

- Maya: `<div data-maya-inline>` on the homepage, every `data-maya-open`, `data-maya-persona="law"` on the demo, `/assets/maya.js`. Her panel's styles live inside that file.
- `functions/` is out of scope.
- Every URL, page title, description, canonical link, structured data block and `sitemap.xml` entry, unless its text is now wrong.
- Google Analytics `G-F4KBCCR6WT`, loaded only after consent through `/assets/consent.js`.
- Every inline script in `/scan/start`.
- Skip links, visible focus, reduced motion, light and dark.

Keep `.hallmark/` and `design.md` at the repo root, never inside `public/`, which is published.

## Step 3: check, then hand over

1. Hallmark's sweep, with the before and after comparison.
2. Unslop's audit of `/`, `/pricing`, `/scan` and one guide. Fix what is real.
3. In a browser at 390, 768, 1440 and 1920 wide: no sideways scroll, no console errors, every link works, the chat opens from every button.
4. Take the scan once before and once after with the same answers. The score must match.
5. `node --test tests/maya-policy.test.mjs`: all 16 pass.
6. Commit in small steps, push this branch, and give Kai https://grandeza-redesign.grandeza.pages.dev. Maya will answer "isn't configured yet" there because previews have no key. That is expected; do not ask for a key.
7. Do not merge. Kai decides.
