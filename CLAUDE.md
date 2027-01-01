# Grandeza website

grandeza.io sells **Maya**, an AI front desk for local businesses. Compliance is the proof behind her, not the pitch.

- Plain HTML, CSS and JS. `public/` is the site, `functions/` is Maya's server code. Cloudflare Pages deploys `main` to grandeza.io and every other branch to `<branch>.grandeza.pages.dev`. There is no build step.
- Nothing merges to `main` until Kai says so.
- Redesign in progress: read `docs/redesign-brief.md` first.

## Hard rules

- Never invent a customer, quote, star rating, number, logo or date.
- Keep "Ready now" and "Coming next" apart. The lists in `public/index.html` (`#can`) and `functions/api/maya/chat.js` must match. Move an item only when Kai says it works.
- Maya's price is $99.99 a month. Do not publish any other price for her.
- Maya does not answer phone calls. She says she is an AI.
- Never print, paste or commit a key.
- `/assets/*` and `/img/*` are cached for a year. When one changes, bump its `?v=` on every page that loads it.
- Run `node --test tests/maya-policy.test.mjs` before every commit. Never edit a test to make it pass.
