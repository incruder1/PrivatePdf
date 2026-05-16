-- DocZip Postgres schema.
-- The dev/local store mirrors this shape via a JSON file (see lib/db/json-store.js).
-- When wiring a real Postgres instance, set DATABASE_URL and run this file with psql.

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  name          TEXT,
  plan          TEXT NOT NULL DEFAULT 'free',
  stripe_customer_id TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS users_email_idx ON users (email);

-- Magic-link tokens. Single-use, short TTL.
CREATE TABLE IF NOT EXISTS magic_tokens (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL,
  token_hash    TEXT NOT NULL,
  expires_at    TIMESTAMPTZ NOT NULL,
  consumed_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS magic_tokens_email_idx ON magic_tokens (email);

-- Sessions. Stored server-side so we can revoke. The client only carries a
-- signed session id in an httpOnly cookie.
CREATE TABLE IF NOT EXISTS sessions (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at    TIMESTAMPTZ NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_agent    TEXT,
  ip            TEXT
);

CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id);

-- Logical "projects" (named workspaces a user can save jobs into).
CREATE TABLE IF NOT EXISTS projects (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- A single processing run (compress, merge, etc). We never persist file bytes
-- by default — only metadata. Cloud history is opt-in (Phase 2).
CREATE TABLE IF NOT EXISTS jobs (
  id            TEXT PRIMARY KEY,
  user_id       TEXT REFERENCES users(id) ON DELETE SET NULL,
  project_id    TEXT REFERENCES projects(id) ON DELETE SET NULL,
  tool          TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'completed',
  bytes_in      BIGINT,
  bytes_out     BIGINT,
  duration_ms   INTEGER,
  error         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS jobs_user_idx ON jobs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS jobs_tool_idx ON jobs (tool);

-- Lightweight usage event log (analytics + abuse signal). Keep PII out.
CREATE TABLE IF NOT EXISTS usage_events (
  id            BIGSERIAL PRIMARY KEY,
  user_id       TEXT,
  anon_id       TEXT,
  tool          TEXT,
  event         TEXT NOT NULL,
  bytes_in      BIGINT,
  bytes_out     BIGINT,
  duration_ms   INTEGER,
  meta          JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS usage_events_user_idx
  ON usage_events (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS usage_events_tool_idx
  ON usage_events (tool, created_at DESC);

-- Stripe subscription mirror. Source of truth lives at Stripe; this exists so
-- the app can gate features without a round trip on every request.
CREATE TABLE IF NOT EXISTS subscriptions (
  id                    TEXT PRIMARY KEY,
  user_id               TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE,
  status                TEXT NOT NULL,
  plan                  TEXT NOT NULL,
  current_period_end    TIMESTAMPTZ,
  cancel_at_period_end  BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
