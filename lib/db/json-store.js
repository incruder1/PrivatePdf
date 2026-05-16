/**
 * JSON-file-backed development store.
 *
 * Mirrors the shape of lib/db/schema.sql. Good enough for local dev, demos,
 * and the Phase 1 deploy on a single ephemeral server. Swap to the Postgres
 * adapter (lib/db/postgres-store.js) by setting DATABASE_URL — see lib/db/index.js.
 *
 * The store is intentionally tiny: no migrations, no transactions, just a
 * single JSON object held under data/db.json. We hold an in-memory mirror so
 * concurrent reads in the same process don't keep hitting disk.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

const FILE = path.join(process.cwd(), "data", "db.json");

const EMPTY = {
  users: [],
  magic_tokens: [],
  sessions: [],
  projects: [],
  jobs: [],
  usage_events: [],
  subscriptions: [],
};

let cache = null;
let writePromise = Promise.resolve();

async function load() {
  if (cache) return cache;
  try {
    const raw = await fs.readFile(FILE, "utf8");
    cache = { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    cache = JSON.parse(JSON.stringify(EMPTY));
  }
  return cache;
}

async function persist() {
  // Vercel and other read-only filesystems just won't have this work — that's
  // fine, the in-memory cache keeps the request alive. The Postgres adapter
  // is the answer for prod persistence.
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(cache, null, 2));
}

function queueWrite() {
  writePromise = writePromise
    .catch(() => {})
    .then(() => persist())
    .catch(() => {
      /* best-effort */
    });
  return writePromise;
}

export async function getStore() {
  return load();
}

export async function flush() {
  await load();
  await queueWrite();
}

export async function findUserByEmail(email) {
  const db = await load();
  return db.users.find((u) => u.email === email) || null;
}

export async function findUserById(id) {
  const db = await load();
  return db.users.find((u) => u.id === id) || null;
}

export async function upsertUserByEmail(email, patch = {}) {
  const db = await load();
  const existing = db.users.find((u) => u.email === email);
  const now = new Date().toISOString();
  if (existing) {
    Object.assign(existing, patch, { updated_at: now });
    queueWrite();
    return existing;
  }
  const user = {
    id: cryptoId("usr"),
    email,
    name: null,
    plan: "free",
    stripe_customer_id: null,
    created_at: now,
    updated_at: now,
    ...patch,
  };
  db.users.push(user);
  queueWrite();
  return user;
}

export async function updateUser(id, patch) {
  const db = await load();
  const u = db.users.find((x) => x.id === id);
  if (!u) return null;
  Object.assign(u, patch, { updated_at: new Date().toISOString() });
  queueWrite();
  return u;
}

export async function createMagicToken({ email, tokenHash, ttlMs }) {
  const db = await load();
  const token = {
    id: cryptoId("mtk"),
    email,
    token_hash: tokenHash,
    expires_at: new Date(Date.now() + ttlMs).toISOString(),
    consumed_at: null,
    created_at: new Date().toISOString(),
  };
  db.magic_tokens.push(token);
  queueWrite();
  return token;
}

export async function consumeMagicToken({ id, tokenHash }) {
  const db = await load();
  const t = db.magic_tokens.find((x) => x.id === id);
  if (!t) return null;
  if (t.consumed_at) return null;
  if (t.token_hash !== tokenHash) return null;
  if (new Date(t.expires_at).getTime() < Date.now()) return null;
  t.consumed_at = new Date().toISOString();
  queueWrite();
  return t;
}

export async function createSession({ userId, ttlMs, userAgent, ip }) {
  const db = await load();
  const sess = {
    id: cryptoId("ses"),
    user_id: userId,
    expires_at: new Date(Date.now() + ttlMs).toISOString(),
    created_at: new Date().toISOString(),
    user_agent: userAgent || null,
    ip: ip || null,
  };
  db.sessions.push(sess);
  queueWrite();
  return sess;
}

export async function findSession(id) {
  const db = await load();
  const s = db.sessions.find((x) => x.id === id);
  if (!s) return null;
  if (new Date(s.expires_at).getTime() < Date.now()) return null;
  return s;
}

export async function deleteSession(id) {
  const db = await load();
  const idx = db.sessions.findIndex((x) => x.id === id);
  if (idx >= 0) {
    db.sessions.splice(idx, 1);
    queueWrite();
  }
}

export async function recordJob(job) {
  const db = await load();
  const row = {
    id: cryptoId("job"),
    user_id: job.userId || null,
    project_id: job.projectId || null,
    tool: job.tool,
    status: job.status || "completed",
    bytes_in: job.bytesIn ?? null,
    bytes_out: job.bytesOut ?? null,
    duration_ms: job.durationMs ?? null,
    error: job.error || null,
    created_at: new Date().toISOString(),
  };
  db.jobs.push(row);
  // Cap the in-memory log so dev sessions don't grow forever.
  if (db.jobs.length > 5000) db.jobs.splice(0, db.jobs.length - 5000);
  queueWrite();
  return row;
}

export async function recentJobs(userId, limit = 25) {
  const db = await load();
  return db.jobs
    .filter((j) => j.user_id === userId)
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .slice(0, limit);
}

export async function recordUsageEvent(evt) {
  const db = await load();
  db.usage_events.push({
    id: db.usage_events.length + 1,
    user_id: evt.userId || null,
    anon_id: evt.anonId || null,
    tool: evt.tool || null,
    event: evt.event,
    bytes_in: evt.bytesIn ?? null,
    bytes_out: evt.bytesOut ?? null,
    duration_ms: evt.durationMs ?? null,
    meta: evt.meta || null,
    created_at: new Date().toISOString(),
  });
  if (db.usage_events.length > 10000) {
    db.usage_events.splice(0, db.usage_events.length - 10000);
  }
  queueWrite();
}

export async function jobsTodayForUser(userId) {
  const db = await load();
  const since = Date.now() - 24 * 60 * 60 * 1000;
  return db.jobs.filter(
    (j) => j.user_id === userId && new Date(j.created_at).getTime() >= since
  ).length;
}

export async function jobsTodayForAnon(anonId) {
  const db = await load();
  const since = Date.now() - 24 * 60 * 60 * 1000;
  return db.usage_events.filter(
    (e) =>
      e.event === "tool_run" &&
      e.anon_id === anonId &&
      new Date(e.created_at).getTime() >= since
  ).length;
}

export async function upsertSubscription(sub) {
  const db = await load();
  const idx = db.subscriptions.findIndex(
    (s) => s.stripe_subscription_id === sub.stripe_subscription_id
  );
  const row = {
    id: sub.id || cryptoId("sub"),
    user_id: sub.user_id,
    stripe_subscription_id: sub.stripe_subscription_id,
    status: sub.status,
    plan: sub.plan,
    current_period_end: sub.current_period_end || null,
    cancel_at_period_end: !!sub.cancel_at_period_end,
    updated_at: new Date().toISOString(),
  };
  if (idx >= 0) {
    db.subscriptions[idx] = row;
  } else {
    db.subscriptions.push(row);
  }
  queueWrite();
  return row;
}

function cryptoId(prefix) {
  // Avoid pulling crypto at import-time to keep this file edge-runtime safe
  // when imported only for types. Fall back to a math-random id if needed.
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const c = globalThis.crypto || require("node:crypto");
    const bytes = new Uint8Array(12);
    if (c.getRandomValues) c.getRandomValues(bytes);
    else c.randomFillSync(bytes);
    return `${prefix}_${Buffer.from(bytes)
      .toString("base64")
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 16)}`;
  } catch {
    return `${prefix}_${Math.random().toString(36).slice(2, 14)}`;
  }
}

export const _internal = { cryptoId };
