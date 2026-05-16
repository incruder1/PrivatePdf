/**
 * In-process token bucket. Resets on cold start — fine for dev and small
 * deployments. Front this with Upstash / Vercel KV in Phase 2 for durable
 * cross-region limits.
 */
const BUCKETS = new Map();

export function rateLimit({ key, windowMs = 60_000, max = 30 }) {
  const now = Date.now();
  const bucket = BUCKETS.get(key) || { count: 0, reset: now + windowMs };
  if (now > bucket.reset) {
    bucket.count = 0;
    bucket.reset = now + windowMs;
  }
  bucket.count += 1;
  BUCKETS.set(key, bucket);
  return {
    ok: bucket.count <= max,
    remaining: Math.max(0, max - bucket.count),
    resetMs: bucket.reset - now,
  };
}

export function clientKey(req) {
  const fwd =
    req.headers.get("x-forwarded-for") ||
    req.headers.get("x-real-ip") ||
    "anon";
  return fwd.split(",")[0].trim();
}
