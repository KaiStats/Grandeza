# /public/img — site images

**Every image the site references is in this folder.** Nothing loads from an external
CDN any more. As of 1 January 2027 the last three Higgsfield `cloudfront.net` URLs were
downloaded, resized to 1200×630 and brought here; they were the only remaining outside
dependency, and an `og:image` has no fallback, so a CDN that went away would have broken
social previews and Google's article images silently.

| File | Size | Used by |
|---|---|---|
| `og-default.jpg` | 1200×630 | `og:image` and `twitter:image` on every page but `/` and `/scan`; the `Article` schema `image` on the five guides |
| `og-maya.jpg` | 1200×630 | `og:image` on `/` |
| `og-scan.jpg` | 1200×630 | `og:image` and `twitter:image` on `/scan` |
| `logo-publisher.jpg` | 1200×630 | `publisher.logo.url` in the `Article` schema on `/tcpa-compliance-hvac-plumbing` |
| `maya-1200.webp`, `maya-760.webp` | — | Maya's portrait, on `/pricing` |
| `maya-about-1200.webp` | 1200×1200 | Maya's portrait, on `/about` |
| `maya-intake-1200.webp` | 1200×1200 | Maya's portrait, on `/product/protected-intake` |
| `maya-landing-760.webp` | 760×760 | Maya's portrait, on `/landing` |
| `maya-face-128.webp` | 128×128 | Maya's face, in her chat and on the homepage tour |

`/img/*` is cached a year, so **replacing a file means bumping `?v=` on every page that
loads it**, or the change will not reach anyone who has already visited.

## One thing worth fixing

`logo-publisher.jpg` is a heraldic crest, not the Grandeza seal the site actually uses.
Google reads `publisher.logo` as the organisation's logo, so the mark it has on file for
Grandeza is currently a different mark from the one in the header, the favicon and
everywhere else. Replacing it with the real seal on a light plate is Kai's call, not a
bug to fix quietly.
