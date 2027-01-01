// Run: node --test tests/maya-policy.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { route, parseNeedsOwner, scrubCustomerWords, settings } from "../functions/api/maya/policy.js";
import { onRequestPost } from "../functions/api/maya/intake.js";
import { apiKey } from "../functions/api/maya/chat.js";

const base = { matter: "Estate planning — will", urgency: "Standard", name: "Dana Ruiz", contact: "dana@example.com", summary: "Wants a simple will.", needsOwner: "No", customerWords: "" };

test("routine intake goes to owner review while training wheels are on", () => {
  assert.equal(route(base, {}).route, "owner-review");
});

test("training wheels off sends routine intakes to the digest", () => {
  assert.equal(route(base, { MAYA_TRAINING_WHEELS: "off" }).route, "digest");
});

test("autopilot matter skips review one matter type at a time", () => {
  const env = { MAYA_AUTOPILOT_MATTERS: "estate planning, family law" };
  assert.equal(route(base, env).route, "digest");
  assert.equal(route({ ...base, matter: "Criminal defense — DUI" }, env).route, "owner-review");
});

test("urgent always goes to the owner now, even on autopilot", () => {
  const r = route({ ...base, urgency: "Urgent" }, { MAYA_TRAINING_WHEELS: "off", MAYA_AUTOPILOT_MATTERS: "estate" });
  assert.equal(r.route, "owner-now");
  assert.deepEqual(r.topics, ["urgent"]);
});

test("Maya's Needs owner line routes with its topic and reason", () => {
  const r = route({ ...base, needsOwner: "Yes — money: asked to lower the fee" }, { MAYA_TRAINING_WHEELS: "off" });
  assert.equal(r.route, "owner-now");
  assert.deepEqual(r.topics, ["money"]);
  assert.match(r.reasons[0], /lower the fee/);
});

test("a Yes with no known topic still reaches the owner", () => {
  assert.equal(route({ ...base, needsOwner: "Yes, something odd" }, { MAYA_TRAINING_WHEELS: "off" }).route, "owner-now");
});

test("backstop catches a refund or complaint the model missed", () => {
  const off = { MAYA_TRAINING_WHEELS: "off" };
  assert.deepEqual(route({ ...base, summary: "Wants a refund for last month." }, off).topics, ["money"]);
  assert.deepEqual(route({ ...base, customerWords: "I will leave a bad review" }, off).topics, ["reputation"]);
});

test("a legal complaint is routine, not a complaint about the firm", () => {
  const off = { MAYA_TRAINING_WHEELS: "off" };
  for (const summary of [
    "Was served with a complaint and summons.",
    "Wants to file a complaint against her landlord.",
    "Needs help answering a complaint filed by a former business partner.",
    "Filed a complaint with the EEOC about her employer.",
  ]) assert.equal(route({ ...base, summary }, off).route, "digest", summary);
});

test("a complaint about the firm still goes to the owner now", () => {
  const off = { MAYA_TRAINING_WHEELS: "off" };
  for (const customerWords of [
    "I want to file a complaint about your firm",
    "I'm going to complain about you",
    "I have a complaint against the firm",
    "I already complained twice to your office",
    "This is a complaint about one of your lawyers",
  ]) {
    const r = route({ ...base, customerWords }, off);
    assert.equal(r.route, "owner-now", customerWords);
    assert.deepEqual(r.topics, ["reputation"], customerWords);
  }
});

test("routine personal injury is not flagged as safety by keyword", () => {
  const r = route({ ...base, matter: "Personal injury — car accident", summary: "Injured in a rear-end crash." }, { MAYA_TRAINING_WHEELS: "off" });
  assert.equal(r.route, "digest");
});

test("parseNeedsOwner reads No and multi-topic Yes", () => {
  assert.equal(parseNeedsOwner("No").yes, false);
  assert.deepEqual(parseNeedsOwner("Yes — money and reputation: angry about the bill").topics, ["money", "reputation"]);
});

test("settings default to the safe side", () => {
  assert.deepEqual(settings({}), { trainingWheels: true, autopilotMatters: [] });
  assert.equal(settings({ MAYA_TRAINING_WHEELS: "maybe" }).trainingWheels, true);
});

test("customer words lose names, emails and phone numbers", () => {
  const s = scrubCustomerWords('"Dana here, my landlord won\'t fix the heat, call 702-555-0142 or dana@example.com"', "Dana Ruiz");
  assert.equal(s, "[name] here, my landlord won't fix the heat, call [phone] or [email]");
  assert.equal(scrubCustomerWords("Not given", "Dana"), "");
  assert.equal(scrubCustomerWords("Danaher tools broke", "Dana"), "Danaher tools broke");
});

test("intake endpoint returns the route and forwards it to the webhook", async () => {
  let sent;
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => { sent = JSON.parse(init.body); return new Response("ok"); };
  try {
    const request = new Request("https://grandeza.io/api/maya/intake", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://grandeza.io", "cf-connecting-ip": "1.2.3.4" },
      body: JSON.stringify({ intake: { ...base, needsOwner: "Yes — reputation: says she will post a complaint", customerWords: "Dana: nobody called me back" } }),
    });
    const res = await onRequestPost({ request, env: { INTAKE_WEBHOOK_URL: "https://hooks.example/x" } });
    const j = await res.json();
    assert.equal(j.forwarded, true);
    assert.equal(j.route, "owner-now");
    assert.equal(sent.route, "owner-now");
    assert.equal(sent.ownerTopics, "reputation");
    assert.equal(sent.customerWords, "[name]: nobody called me back");
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("the API key falls back to ANTHROPIC_API_KEY_2, and the main name wins", () => {
  assert.equal(apiKey({ ANTHROPIC_API_KEY_2: "sk-ant-b\n" }), "sk-ant-b");
  assert.equal(apiKey({ ANTHROPIC_API_KEY: "sk-ant-a", ANTHROPIC_API_KEY_2: "sk-ant-b" }), "sk-ant-a");
  assert.equal(apiKey({}), "");
});

test("a lead from grandeza.io always alerts the owner; the law demo still follows the rules", async () => {
  const sent = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => { sent.push(JSON.parse(init.body)); return new Response("ok"); };
  const post = (persona) => onRequestPost({
    request: new Request("https://grandeza.io/api/maya/intake", { method: "POST", body: JSON.stringify({ intake: base, persona }) }),
    env: { INTAKE_WEBHOOK_URL: "https://hooks.example.com/x", MAYA_TRAINING_WHEELS: "off" },
  });
  try { await post("grandeza"); await post("law"); await post(undefined); } finally { globalThis.fetch = realFetch; }
  assert.deepEqual(sent.map((s) => s.route), ["owner-now", "digest", "digest"]);
  assert.equal(sent[0].ownerTopics, "sales");
  assert.match(sent[0].source, /grandeza\.io lead/);
  assert.match(sent[1].source, /demo/);
});
