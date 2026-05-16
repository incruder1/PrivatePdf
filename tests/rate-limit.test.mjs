import test from "node:test";
import assert from "node:assert/strict";
import { rateLimit } from "../lib/rate-limit.js";

test("rateLimit allows up to max then blocks", () => {
  const key = `rl-test-${Math.random()}`;
  for (let i = 0; i < 3; i++) {
    assert.equal(rateLimit({ key, max: 3, windowMs: 1000 }).ok, true);
  }
  assert.equal(rateLimit({ key, max: 3, windowMs: 1000 }).ok, false);
});
