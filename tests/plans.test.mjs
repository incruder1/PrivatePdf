import test from "node:test";
import assert from "node:assert/strict";
import { PLANS, PLAN_ORDER, getPlan } from "../lib/billing/plans.js";

test("plan catalogue is well-formed", () => {
  for (const id of PLAN_ORDER) {
    const p = PLANS[id];
    assert.ok(p, `plan ${id} exists`);
    assert.equal(p.id, id);
    assert.ok(p.name);
    assert.ok(Array.isArray(p.features));
    assert.ok(p.limits);
    assert.equal(typeof p.limits.maxFileBytes, "number");
  }
});

test("free plan caps are smaller than pro", () => {
  assert.ok(PLANS.free.limits.maxFileBytes < PLANS.pro.limits.maxFileBytes);
  assert.ok(PLANS.free.limits.batchSize < PLANS.pro.limits.batchSize);
});

test("getPlan falls back to free for unknown ids", () => {
  assert.equal(getPlan("unknown").id, "free");
});
