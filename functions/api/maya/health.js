/**
 * GRANDEZA — Maya health check (Cloudflare Pages Function)
 * Route: GET /api/maya/health
 *
 * Open it in a browser to see why Maya can't answer: whether the API key is
 * set, and what Anthropic says to a tiny (1-token) test call with the same
 * model chat.js uses. Never echoes the key.
 *
 * Optional secret:
 *   MAYA_HEALTH_TOKEN — send it as the x-maya-health header (or ?token=) to
 *   get the full diagnostics. Without it every caller gets {ok} and nothing
 *   else, so the endpoint stays useful for uptime checks while it is closed.
 */

import { MODEL, apiKey, anthropicHeaders } from "./chat.js";
import { settings } from "./policy.js";

const memBucket = new Map();
function rateLimited(ip) {
  const id = `${ip}:${Math.floor(Date.now() / 3600000)}`;
  const n = (memBucket.get(id) || 0) + 1;
  memBucket.set(id, n);
  if (memBucket.size > 5000) memBucket.clear();
  return n > 20;
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj, null, 2), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

/* The full report names which secrets exist and quotes Anthropic's errors, so a
   caller has to prove it is ours. Compared in constant time: a length-safe loop
   stops a timing oracle from recovering the token a character at a time. */
export function authorized(request, env) {
  const want = String(env.MAYA_HEALTH_TOKEN || "");
  if (!want) return false;
  const got = String(
    request.headers.get("x-maya-health") || new URL(request.url).searchParams.get("token") || ""
  );
  if (got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= got.charCodeAt(i) ^ want.charCodeAt(i);
  return diff === 0;
}

export async function onRequestGet({ request, env }) {
  /* Redact at the single exit instead of at each return, so a diagnostic added
     later cannot leak by forgetting to. */
  const full = authorized(request, env);
  const reply = (obj, status = 200) => json(full ? obj : { ok: obj.ok }, status);

  const key = apiKey(env);
  const out = { model: MODEL, apiKeySet: !!key, keyHadStrayCharacters: !!env.ANTHROPIC_API_KEY && key !== env.ANTHROPIC_API_KEY, workspaceIdSet: !!env.ANTHROPIC_WORKSPACE_ID, kvBound: !!env.MAYA_KV, webhookSet: !!env.INTAKE_WEBHOOK_URL, routing: settings(env) };
  if (!out.apiKeySet) return reply({ ...out, ok: false, problem: "ANTHROPIC_API_KEY secret is missing in Cloudflare Pages settings." });
  if (rateLimited(request.headers.get("cf-connecting-ip") || "anon")) return reply({ ...out, ok: false, problem: "Health check rate limit — try again later." }, 429);

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: anthropicHeaders(env),
      body: JSON.stringify({ model: MODEL, max_tokens: 1, messages: [{ role: "user", content: "ping" }] }),
    });
    out.anthropicStatus = res.status;
    if (res.ok) return reply({ ...out, ok: true });
    let detail = "";
    try { detail = (await res.text()).slice(0, 400); } catch {}
    return reply({ ...out, ok: false, anthropicError: detail });
  } catch (err) {
    return reply({ ...out, ok: false, problem: "Could not reach api.anthropic.com: " + String(err && err.message) });
  }
}
