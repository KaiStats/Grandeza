// Run: node --test tests/maya-policy.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { route, parseNeedsOwner, scrubCustomerWords, settings } from "../functions/api/maya/policy.js";
import { onRequestPost } from "../functions/api/maya/intake.js";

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
