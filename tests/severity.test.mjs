import assert from "node:assert/strict";
import test from "node:test";
import { ladderStep, severityForType, formatNaira } from "../src/lib/fines.ts";

test("severityForType classifies all violation types", () => {
  assert.equal(severityForType("late_completion"), "low");
  assert.equal(severityForType("late_night_activity"), "high");
  assert.equal(severityForType("ignored_nags"), "high");
  assert.equal(severityForType("false_complete"), "standard");
  assert.equal(severityForType("unbudgeted_rest"), "standard");
  assert.equal(severityForType("task_overdue"), "standard");
  assert.equal(severityForType("missed_log"), "standard");
  assert.equal(severityForType("repeat_excuse"), "standard");
});

test("late_completion has its own flat ladder capped at 1000", () => {
  assert.equal(ladderStep("late_completion", 1).amount, 500);
  assert.equal(ladderStep("late_completion", 2).amount, 1000);
  assert.equal(ladderStep("late_completion", 50).amount, 1000);
});

test("fast escalation types skip rungs", () => {
  const steps = [1, 2, 3].map(n => ladderStep("ignored_nags", n));
  assert.deepEqual(steps.map(s => s.rung), [1, 3, 5]);
  assert.deepEqual(steps.map(s => s.amount), [10000, 50000, 150000]);
});

test("standard types climb one rung at a time", () => {
  const steps = [1, 2, 3, 4, 5].map(n => ladderStep("task_overdue", n));
  assert.deepEqual(steps.map(s => s.rung), [1, 2, 3, 4, 5]);
  assert.deepEqual(steps.map(s => s.amount), [10000, 25000, 50000, 100000, 150000]);
});

test("ceiling is never exceeded regardless of occurrence count", () => {
  assert.equal(ladderStep("task_overdue", 100).amount, 150000);
  assert.equal(ladderStep("ignored_nags", 100).amount, 150000);
});

test("occurrence count below 1 is clamped to 1", () => {
  assert.equal(ladderStep("task_overdue", 0).amount, 10000);
  assert.equal(ladderStep("task_overdue", -5).amount, 10000);
});

test("formatNaira produces readable currency string", () => {
  assert.ok(formatNaira(10000).startsWith("₦"));
  assert.ok(formatNaira(150000).includes("150"));
});
