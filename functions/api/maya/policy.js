/**
 * GRANDEZA — Maya decision routing (imported by intake.js and health.js; no route).
 *
 * Maya brings the owner decisions, not noise. Every finished intake gets one route:
 *
 *   owner-now     Money, reputation, safety or an urgent matter. Always goes to the
 *                 owner right away. No setting can switch these off.
 *   owner-review  Training wheels: while they are on, the owner reviews routine
 *                 intakes too. He takes them off one matter type at a time.
 *   digest        Routine, and the owner has stopped reviewing this matter type.
 *                 Goes to the sheet and the weekly summary only.
 *
 * Optional variables (Pages → Settings → Variables):
 *   MAYA_TRAINING_WHEELS     "off" stops review of routine intakes. Default: on.
 *   MAYA_AUTOPILOT_MATTERS   Comma list of matter types whose routine intakes skip
 *                            review while training wheels are on, e.g.
 *                            "estate planning, family law". Matched as a
 *                            case-insensitive part of the Matter line.
 */

/** Topics the owner always decides. Fixed in code on purpose: not configurable. */
export const ALWAYS_OWNER = ["money", "reputation", "safety", "urgent"];

/* A small, high-precision backstop for when the model's "Needs owner" line misses
   one. Kept narrow: a false alarm costs the owner a text, but a broad list (e.g.
   "injured") would flag every routine personal-injury intake. Safety is left to
   the model and the Urgency line, which read the context. */
const BACKSTOP = {
  money: /\b(refund|chargeback|charge ?back|discount|overcharg\w*|dispute\w* (?:a |the )?(?:bill|charge|invoice))\b/i,
  // "Complaint" alone is everyday legal vocabulary (served with a complaint, a complaint
  // against a landlord), so it only counts when it is aimed at the firm itself.
  reputation: /\b(complain\w*\b[^.;!?]{0,20}\b(?:about|against|regarding|with|to|on) (?:one of |how |the way )?(?:you|your|(?:the|this|our|your) (?:law )?(?:firm|office|staff))|bad review|(?:1|one)[- ]star|yelp|bbb|better business bureau|report (?:you|your firm|your company))\b/i,
};

const TOPIC_WORDS = {
  money: /\bmoney\b/i,
  reputation: /\breputation\b/i,
  safety: /\bsafety\b/i,
  urgent: /\burgent\b/i,
};

/** Parse the model's "Needs owner" line: "No" or "Yes — money: asked for a refund". */
export function parseNeedsOwner(line) {
  const s = String(line || "").trim();
  if (!/^yes\b/i.test(s)) return { yes: false, topics: [], reason: "" };
  const topics = Object.keys(TOPIC_WORDS).filter((t) => TOPIC_WORDS[t].test(s));
  const reason = s.replace(/^yes\b[\s—–:,-]*/i, "").slice(0, 200);
  return { yes: true, topics, reason };
}

const list = (v) =>
  String(v || "")
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);

/** Settings as the owner has them. Unknown values fall back to the safe default. */
export function settings(env = {}) {
  return {
    trainingWheels: String(env.MAYA_TRAINING_WHEELS || "on").trim().toLowerCase() !== "off",
    autopilotMatters: list(env.MAYA_AUTOPILOT_MATTERS),
  };
}

/**
 * Decide where an intake goes.
 * @param {object} intake  sanitized intake fields (strings)
 * @param {object} env     Pages env (settings above)
 * @returns {{route: string, topics: string[], reasons: string[]}}
 */
export function route(intake, env = {}) {
  const cfg = settings(env);
  const topics = new Set();
  const reasons = [];

  if (/urgent/i.test(intake.urgency || "")) {
    topics.add("urgent");
    reasons.push("Marked urgent");
  }

  const said = parseNeedsOwner(intake.needsOwner);
  if (said.yes) {
    said.topics.forEach((t) => topics.add(t));
    reasons.push(said.reason ? `Maya: ${said.reason}` : "Maya flagged it for the owner");
    // A "Yes" that names no known topic still goes to the owner: Maya saw a
    // decision that isn't hers, and guessing it away is the wrong failure.
    if (!said.topics.length) topics.add("other");
  }

  const text = [intake.summary, intake.customerWords, intake.matter].join(" ");
  for (const [t, re] of Object.entries(BACKSTOP)) {
    if (re.test(text) && !topics.has(t)) {
      topics.add(t);
      reasons.push(`Mentions ${t === "money" ? "a refund, discount or billing dispute" : "a complaint or review"}`);
    }
  }

  if (topics.size) return { route: "owner-now", topics: [...topics], reasons };

  const matter = String(intake.matter || "").toLowerCase();
  const onAutopilot = cfg.autopilotMatters.some((m) => matter.includes(m));
  if (cfg.trainingWheels && !onAutopilot) {
    return { route: "owner-review", topics: [], reasons: ["Training wheels on: owner reviews routine intakes"] };
  }
  return { route: "digest", topics: [], reasons: [] };
}

/* ── customer words ──────────────────────────────────────────────────────────
   The visitor's own words about the problem, kept for the owner's monthly
   "what your customers are saying" list. Names, emails and phone numbers are
   removed here even if the model left any in, so the list can go straight into
   website and ad copy. */

const EMAIL = /[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/gi;
const PHONE = /\+?\d(?:[\s().-]*\d){6,}/g;

export function scrubCustomerWords(words, name = "") {
  let s = String(words || "").replace(/^["'“”]+|["'“”]+$/g, "").trim();
  if (!s || /^not given$/i.test(s)) return "";
  s = s.replace(EMAIL, "[email]").replace(PHONE, "[phone]");
  for (const part of String(name).split(/\s+/)) {
    const p = part.replace(/[^\p{L}'-]/gu, "");
    if (p.length < 2) continue;
    s = s.replace(new RegExp(`(?<![\\p{L}])${p.replace(/[-']/g, "\\$&")}(?![\\p{L}])`, "giu"), "[name]");
  }
  return s.slice(0, 200);
}
