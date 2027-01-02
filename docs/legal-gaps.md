# What is still a template in /privacy and /terms

Written 1 January 2027, during the redesign. The redesign changed how these two pages
look and **did not reword a line of their legal text**, as the brief required. This is the
list of what an attorney still has to fill in before either page can be called finished.

Both pages already carry a visible banner saying they are a development template. That
banner is the only thing standing between these pages and a claim that Grandeza published
terms it had not had reviewed. **It should not come down before the list below is closed.**

## /privacy

| Where | What is missing |
|---|---|
| § 7 Sharing | `[List sub-processors here.]` — every processor that touches client data needs naming: the hosting provider, the model provider behind Maya, analytics, email/SMS, and payment. |
| § 5 How we protect & retain data | No retention period is stated in days or months. `DEFAULT_RETENTION_DAYS` exists in the codebase; the page does not say what it is. |
| missing section | **CCPA/CPRA.** California is an active state. No notice at collection, no categories of personal information, no "do not sell or share" link, no authorised-agent route. |
| missing section | **GDPR lawful basis**, if Grandeza will ever take an EU visitor. The meta description already promises this section exists. |
| missing section | **Data Processing Agreement.** Grandeza processes *its clients' customers'* data. A controller/processor split and a DPA offer belong here, and the Price Book's own Control 11 (Vendor contracts / DPA) grades clients on exactly this. |
| § 8 Contact | No postal address, and no named privacy contact. |

## /terms

| Where | What is missing |
|---|---|
| § 5 Fees | `[Insert payment, renewal and refund terms.]` — and this is the page that has to agree with the Price Book: Maya at $49.99 a month, Guardian from $149, Hardening and Protected Intake quoted after a free scan. |
| § 6 Disclaimers | `[Insert warranty disclaimers and a limitation-of-liability clause reviewed by counsel.]` — the single highest-exposure gap on the site. |
| missing section | **Governing law and venue.** Nevada is the obvious answer given CNH Consulting Services, but it is a lawyer's call, not mine. |
| missing section | **Termination**: notice period, what happens to a client's data and audit trail when they leave. |
| missing section | **Service levels**, or an explicit statement that there are none. Guardian is sold as monitoring; a buyer will ask what happens when it misses something. |
| missing section | **The Clean-Score Guarantee.** `/pricing` promises "you reach Protected, or you don't pay the balance". That is a contractual commitment and it appears nowhere in the terms. |

## One thing to decide, not just fill in

`/pricing` and `/security` both say the scan covers **18 controls**. The Grandeza Score in
Kai's own price book is **16 controls**, with a 17th (biometric/voiceprint) held for Phase 2.
Two different numbers are in circulation. Neither page was changed, because changing a
published control count is Kai's decision and not a design one — but they cannot both be right.

---

# Claims on the site with no source

From the Unslop audit pass over `/`, `/pricing` and `/tcpa-penalties`, 1 January 2027.
Nothing below was changed: every one is a number or an assertion only Kai can stand behind,
and CLAUDE.md says never to invent one. They are listed worst first.

| Where | The claim | Why it is a problem |
|---|---|---|
| `/tcpa-penalties` | "A typical single TCPA claim runs about **$50,000** to defend and settle." | Stated as fact with no citation, on the page whose whole job is to be believed about numbers. Either cite it or cut it. |
| `/tcpa-penalties` | "a class action … **can reach seven figures**" | Same: no source. |
| `/tcpa-penalties` | "**Most** TCPA claims aren't from angry customers. They're from professional plaintiffs" | An empirical claim about a distribution, with nothing behind it. |
| `/pricing` | "**Clean-Score Guarantee**: … you reach Protected, or you don't pay the balance." | A contractual promise that appears nowhere in `/terms`. |
| `/pricing` | "missed-call text-backs (**100 a month included**)" | A quota attached to a feature the same page lists as *coming next*. You cannot include 100 a month of something not switched on. |
| `/pricing`, `/security` | "all **18 controls**" | The price book says 16, with a 17th held for Phase 2. Already noted above. |

The statutory figures on `/tcpa-penalties` — $500 a message, $1,500 when willful — are real and
checkable (47 U.S.C. § 227(b)(3)), and the worked example (200 × $500 = $100,000) is correct.
They would still read stronger with the citation on the page.

## Two smaller things, both site-wide

- **The footer tagline** says "Compliance-first hardening for the AI, SMS and **voice** intake
  HVAC & plumbing shops run every day." It is on every page of the shared template. Two problems:
  it scopes the whole company to HVAC and plumbing while the homepage sells to 23 kinds of
  business, and the word *voice* sits one reading away from the rule that Maya does not answer
  phone calls. It means the client's voice intake, but a buyer will not parse it that way.
- **One number, two formats.** `/pricing` says `$149/mo` in the plan card and `$149 a month`
  in the row below it. Pick one and use it everywhere.

## Dead files

`public/assets/motion.css` and `public/assets/motion.js` are loaded by no page and their
`.gz-reveal` class appears in no markup. They have been orphaned since the first commit, and
`motion.css` fails the Floor gate that forbids content hidden at rest. They were left in place
because deleting them was not asked for. Say the word and they go.
