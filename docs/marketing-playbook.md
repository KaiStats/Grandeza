# Maya playbook from Marketing 2027

Kai Cogmon, 1 January 2027. Strategy, not page copy. Nothing here goes on a page until the
line below it says it may.

## The big find

Raoul Plickat's "Marketing in 2027" says on page 6 that it is not for local businesses. He is
chasing bigger companies and leaving the little shops alone. Those shops are exactly who Maya
serves, so this is open space.

## What Maya should do

1. **Text the owner, not Slack.** A plumber lives in his text messages. Maya texts him, he
   replies Y or N. Viktor cannot easily reach that owner.
2. **Bring decisions, not noise.** Text him only when something needs him: a refund, a strange
   request, an upset customer. The rest goes in the weekly summary.
3. **Training wheels that come off.** Start with the owner approving every reply; he turns
   approvals off one topic at a time. Money, reputation and safety always stay with him.
4. **Rough in the back, perfect in the front.** Anything a customer sees must be right and
   checked. Backs up the "only owner-approved facts" promise.
5. **Save the customers' exact words.** A monthly "what your customers are saying" list for
   the owner's site and ads, names removed.
6. **Get ready for robot customers.** Sites AI can read (hours, services, prices, booking
   link); let other AIs book through Maya.
7. **Don't flood people.** Quiet hours and STOP handling are selling points. Cap follow-ups.
8. **Fix it, don't just report it.** Keep the weekly summary short: jobs booked, money
   collected, what Maya already fixed.

## Why Maya is hard to copy

- **The recipe matters more than the oven.** Knowledge, then skills, then skills chained.
  Each niche pack is a full chain: answered, booked, reminded, shows up, pays, reviews, returns.
- **She gets smarter every week.** Learn patterns across shops without sharing private details,
  so a new plumber gets the best plumber setup on day one.
- **Move fast.** AI receptionists will be copied. Lock in early customers and add something
  new each week.

## How to sell Maya

- **People want it; they just don't believe it yet.** Set Maya up on the owner's real business
  while he watches (the Kite Beach story).
- **Find the clog first.** The 18-point scan is the clog-finder. For most shops the clog is
  missed calls.
- **Give it a name.** Name the old way, name your way in one sentence, show the before and
  after, repeat it everywhere. The old way is voicemail and missed calls. The new way: **the front desk that never sleeps** (Kai, 1 Jan 2027).
- **One message, everywhere.** One Maya, but each niche gets a page in that niche's words.
- **Sell results, not hours.** Brands paying agencies by the hour fell from 54% in 2011 to 19%.
- **Copy his funnel.** Free guide, free gift, paid offer, with a "get your gift" box after
  every section.
- **Web designers are scared, so give them Maya.** Reseller pitch: monthly income ChatGPT
  cannot replace. A referral code each.
- **Proof people can check.** Name people, dates and numbers; admit when figures are not
  audited.

## What the report reveals about Viktor

Built for teams in Slack or Microsoft Teams, not shop owners on phones. Grows by affiliates
(up to $100 credits plus $100 off with a partner code). Claims 2 people manage 11,000
partnerships. SOC 2 Type I, ISO 27001 in progress — Grandeza must not claim certifications it
lacks; publish a plain-English data promise instead.

## What to skip

- "Keep the risky line AI wants to delete." Against Maya's owner-approved-facts promise.
- Gartner and Omnicom figures. They describe large enterprises, not a plumber.
- His revenue claims. The report itself says some are unaudited.
- "You don't need AI until $50K a month." For a local shop a missed call is lost money on day one.

## Do these 5 first

- [ ] Owner approvals by text (reply Y or N), training wheels off one matter type at a time
- [ ] Monthly "what your customers are saying" list, names removed
- [ ] A category name and one message used on every page
- [ ] Reseller program for web designers with referral codes
- [ ] The Spoiled Boutique as the first true story, with real numbers and her permission

## Status on the site, 1 January 2027

Checked against `functions/api/maya/chat.js` and `public/` on branch `grandeza-redesign`.

| Item | Shipped? | May it go on a page? |
| --- | --- | --- |
| `llms.txt` | yes, `public/llms.txt` | **yes** |
| Decision routing | **built** — `functions/api/maya/policy.js`, owner-now / owner-review / digest, money, reputation and safety fixed in code | not until it is on grandeza.io |
| Training wheels | **built** — `MAYA_TRAINING_WHEELS`, on by default, off one matter type at a time | not until it is on grandeza.io |
| Customer words, scrubbed | **built** — `scrubCustomerWords()`, 16/16 policy tests pass | not until it is on grandeza.io |
| Texting the owner | not done — the Zap is not updated | no |
| Category name | **chosen: "the front desk that never sleeps"** (Kai, 1 Jan 2027) | **yes** |
| Reseller programme | terms undecided | no |
| The Spoiled Boutique story | no permission, no numbers | no |
| Guarantee / results pricing | conflicts with the one-price rule | no |
| "Founding price" framing | scarcity; `CLAUDE.md` forbids deadlines and seat counts | no |
| Third-party figures (Harris 43%, Gartner, Omnicom, 11,000 partnerships) | not Grandeza's numbers | no |

What the playbook *may* shape now, because it adds no claim: one message on every page; naming
the old way (voicemail and missed calls) against Maya; making the free scan the second action
rather than a buried link; keeping hours, services, prices and the booking link machine-readable.
