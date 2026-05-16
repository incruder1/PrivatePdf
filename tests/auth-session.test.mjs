import test from "node:test";
import assert from "node:assert/strict";

process.env.AUTH_SECRET = "test-secret-test-secret-test-secret-test-secret";

const {
  signSessionToken,
  verifySessionToken,
  generateMagicToken,
  hashMagicToken,
} = await import("../lib/auth/session.js");

test("session token round-trips", () => {
  const token = signSessionToken("ses_abc123");
  assert.equal(verifySessionToken(token), "ses_abc123");
});

test("session token rejects tampered hmac", () => {
  const token = signSessionToken("ses_abc123");
  const bad = token.slice(0, -2) + "AA";
  assert.equal(verifySessionToken(bad), null);
});

test("session token rejects garbage", () => {
  assert.equal(verifySessionToken(""), null);
  assert.equal(verifySessionToken("nothing.here"), null);
  assert.equal(verifySessionToken(null), null);
});

test("magic token hashes are deterministic", () => {
  const { token, hash } = generateMagicToken();
  assert.equal(hashMagicToken(token), hash);
});
