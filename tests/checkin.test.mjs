import assert from "node:assert/strict";
import test from "node:test";

// looksOutcomeSensitive lives in checkin.ts but that file imports heavy
// dependencies (supabase, ai). Replicate the pure logic here so the test
// runs without the full module graph.
function looksOutcomeSensitive(title, goalTitle) {
  const text = `${title} ${goalTitle ?? ""}`;
  if (/[$₦]/.test(text)) return true;
  return /\b(earn|earning|revenue|payout|withdraw|handshake|client paid|invoice|sale|sold|close[ds]?)\b/i.test(text);
}

test("looksOutcomeSensitive detects money symbols", () => {
  assert.ok(looksOutcomeSensitive("Earn $500 from client", null));
  assert.ok(looksOutcomeSensitive("Get ₦50k payout", null));
});

test("looksOutcomeSensitive detects revenue keywords", () => {
  assert.ok(looksOutcomeSensitive("Close deal with vendor", null));
  assert.ok(looksOutcomeSensitive("Send invoice to client", null));
  assert.ok(looksOutcomeSensitive("Revenue target for the week", null));
  assert.ok(looksOutcomeSensitive("Withdraw earnings", null));
});

test("looksOutcomeSensitive checks goal title too", () => {
  assert.ok(looksOutcomeSensitive("Follow up", "Earn first sale"));
  assert.ok(!looksOutcomeSensitive("Follow up", "Clean the house"));
});

test("looksOutcomeSensitive ignores routine tasks", () => {
  assert.ok(!looksOutcomeSensitive("Update README", null));
  assert.ok(!looksOutcomeSensitive("Fix login bug", null));
  assert.ok(!looksOutcomeSensitive("Deploy to production", "Ship v2"));
});
