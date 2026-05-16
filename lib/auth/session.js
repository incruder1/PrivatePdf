/**
 * Session machinery.
 *
 * The cookie carries `<sessionId>.<hmac>` where the HMAC is taken over the
 * session id with AUTH_SECRET. Verifying the HMAC means we don't need to
 * round-trip to the DB for the common "is this cookie even ours?" check, and
 * a successful verification still requires the DB row to exist.
 *
 * Node-runtime helpers live in lib/auth/session.server.js — this file is the
 * pure, edge-safe core (it's imported from proxy.js too).
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "doczip_session";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

function getSecret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) {
    if (process.env.NODE_ENV === "production") {
      // Fail loud in prod — silently signing with a weak secret is the worst
      // outcome.
      throw new Error(
        "AUTH_SECRET must be set to a 32+ char random string in production"
      );
    }
    // Dev fallback so the app can boot without env setup. Documented in .env.example.
    return "dev-only-insecure-doczip-auth-secret-change-me";
  }
  return s;
}

function b64url(buf) {
  return Buffer.from(buf)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function signSessionToken(sessionId) {
  const sig = createHmac("sha256", getSecret()).update(sessionId).digest();
  return `${sessionId}.${b64url(sig)}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const dot = token.lastIndexOf(".");
  if (dot < 1) return null;
  const sessionId = token.slice(0, dot);
  const provided = token.slice(dot + 1);
  let providedBuf;
  try {
    providedBuf = Buffer.from(
      provided.replace(/-/g, "+").replace(/_/g, "/"),
      "base64"
    );
  } catch {
    return null;
  }
  const expected = createHmac("sha256", getSecret())
    .update(sessionId)
    .digest();
  if (providedBuf.length !== expected.length) return null;
  if (!timingSafeEqual(providedBuf, expected)) return null;
  return sessionId;
}

export function generateMagicToken() {
  const raw = randomBytes(32);
  const token = b64url(raw);
  const hash = createHmac("sha256", getSecret()).update(token).digest("hex");
  return { token, hash };
}

export function hashMagicToken(token) {
  return createHmac("sha256", getSecret()).update(token).digest("hex");
}

export function sessionCookieOptions() {
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
