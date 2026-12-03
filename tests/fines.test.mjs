import assert from "node:assert/strict";
import test from "node:test";
import { ladderStep } from "../src/lib/fines.ts";

test("overdue offenses escalate to a fixed ceiling", () => {
  assert.deepEqual([1,2,3,4,5,6].map(n => ladderStep("task_overdue", n).amount),
    [10000,25000,50000,100000,150000,150000]);
});
test("fast escalation and same-day late completion use different schedules", () => {
  assert.deepEqual(ladderStep("ignored_nags", 2), { rung: 3, amount: 50000 });
  assert.equal(ladderStep("late_completion", 1).amount, 500);
  assert.equal(ladderStep("late_completion", 20).amount, 1000);
});
