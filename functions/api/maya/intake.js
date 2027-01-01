/**
 * GRANDEZA — Maya intake hand-off (Cloudflare Pages Function)
 * Route: POST /api/maya/intake      Body: { intake: { matter, urgency, ... } }
 *
 * Forwards a completed intake (a shop owner on grandeza.io, or the law demo) to an automation webhook (Zapier "Catch
 * Hook", Make, n8n) that writes the CRM/Sheet row and alerts staff on urgent leads.
 *
 * Each intake is routed (see policy.js) so the automation knows who needs it:
 *   route: "owner-now" | "owner-review" | "digest", plus ownerTopics and ownerReasons.
 * customerWords is scrubbed of names, emails and phone numbers before it leaves.
 *
 * Optional secret (Pages → Settings → Variables → Secret):
 *   INTAKE_WEBHOOK_URL — omit and the intake is accepted but not forwarded.
 */

import { route, scrubCustomerWords } from "./policy.js";

const FIELDS = ["matter", "urgency", "name", "contact", "preferredTime", "otherParties", "summary", "language", "needsOwner", "customerWords"];
const MAX_FIELD = 300;

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const memBucket = new Map();
function rateLimited(ip) {
  const id = `${ip}:${Math.floor(Date.now() / 3600000)}`;
  const n = (memBucket.get(id) || 0) + 1;
  memBucket.set(id, n);
  if (memBucket.size > 5000) memBucket.clear();
  return n > 30;
}

export async function onRequestPost({ request, env }) {
  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(request.url).origin !== origin) return json({ error: "Forbidden." }, 403);
    if (rateLimited(request.headers.get("cf-connecting-ip") || "anon")) return json({ error: "Too many." }, 429);

    let body;
    try { body = await request.json(); } catch { return json({ error: "Bad request." }, 400); }
    const raw = body && typeof body.intake === "object" ? body.intake : null;
    if (!raw) return json({ error: "Bad request." }, 400);

    // Only known fields, only strings, bounded. Trust nothing from the browser.
    const intake = {};
    for (const k of FIELDS) {
      const v = raw[k];
      intake[k] = typeof v === "string" ? v.slice(0, MAX_FIELD).trim() : "";
    }
    if (!intake.name || !intake.contact) return json({ error: "Missing name or contact." }, 400);
    intake.urgency = /urgent/i.test(intake.urgency) ? "Urgent" : "Standard";
    intake.customerWords = scrubCustomerWords(intake.customerWords, intake.name);
    // Older cached copies of maya.js send no persona; only the law demo handed off back then.
    const lead = body.persona === "grandeza";
    const decision = route(intake, env);
    if (lead) {
      decision.route = "owner-now";
      decision.topics.unshift("sales");
      decision.reasons = ["New lead from grandeza.io", ...decision.reasons.filter((r) => !/^Training wheels/.test(r))];
    }
    intake.route = decision.route;
    intake.ownerTopics = decision.topics.join(", ");
    intake.ownerReasons = decision.reasons.join("; ");
    intake.receivedAt = new Date().toISOString();
    intake.source = lead ? "grandeza.io lead (Maya)" : "Law firm demo (Maya)";

    const routed = { route: intake.route, ownerTopics: decision.topics, ownerReasons: decision.reasons };
    if (!env.INTAKE_WEBHOOK_URL) return json({ ok: true, forwarded: false, ...routed });

    const res = await fetch(env.INTAKE_WEBHOOK_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(intake),
    });
    if (!res.ok) {
      console.error("maya/intake webhook", res.status);
      return json({ ok: true, forwarded: false, ...routed }, 200);
    }
    return json({ ok: true, forwarded: true, ...routed });
  } catch (err) {
    console.error("maya/intake:", err && err.stack ? err.stack : err);
    return json({ error: "Unexpected error." }, 500);
  }
}

const notAllowed = () =>
  new Response("Method Not Allowed", { status: 405, headers: { allow: "POST", "cache-control": "no-store" } });

export const onRequestGet = notAllowed;
export const onRequestPut = notAllowed;
export const onRequestPatch = notAllowed;
export const onRequestDelete = notAllowed;
