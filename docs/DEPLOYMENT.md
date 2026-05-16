# DocZip — Deployment notes

This document covers the staging and production deploy story for the SaaS
foundation introduced in Phase 1. The marketing landing page (the original
validation site) is unaffected and continues to work as before.

## Environments at a glance

| Surface              | Path           | Auth required | Notes                                |
| -------------------- | -------------- | ------------- | ------------------------------------ |
| Marketing            | `/`            | No            | Untouched validation landing.        |
| Pricing              | `/pricing`     | No            | Public CTA → checkout.               |
| Sign in              | `/signin`      | No            | Magic-link issuance.                 |
| Verify               | `/signin/verify` | No          | Consumes token, sets session.        |
| Workspace            | `/app/*`       | Yes           | Guarded by `proxy.js` + page check.  |
| Waitlist API         | `/api/waitlist`| No            | Legacy.                              |
| Auth APIs            | `/api/auth/*`  | Mixed         | Magic link, verify, signout, me.     |
| Billing APIs         | `/api/billing/*` | Mixed       | Checkout, webhook, portal.           |
| Usage telemetry API  | `/api/usage`   | Optional      | Used by the client analytics helper. |

## Required env vars

Minimum to boot in production:

- `AUTH_SECRET` — 32+ char random. Used for session HMAC and magic-link
  hashes. Generate with `openssl rand -hex 32`.
- `NEXT_PUBLIC_SITE_URL` — Public origin (e.g. `https://doczip.in`). Used
  for OpenGraph, magic-link callback URLs, and Stripe success/cancel URLs.

Optional but recommended:

- `DATABASE_URL` — Postgres. Without it we use the file-backed store at
  `data/db.json` (fine for dev, not for multi-instance prod).
- `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` / `STRIPE_PRICE_*` — Wire
  real billing. Without keys checkout falls back to a dev-skeleton path that
  just flips the user's plan (so UI flows can still be tested end-to-end).
- `SENTRY_DSN` — Server + client errors are forwarded to Sentry via the
  legacy HTTP store endpoint. Without it errors land in your host's logs as
  structured `[observability]` lines.

See `.env.example` for the full list with comments.

## Database

The full Postgres schema lives in `lib/db/schema.sql`. To wire a real
database:

1. Provision Postgres (Neon, Supabase, RDS, etc.).
2. Set `DATABASE_URL`.
3. Run the schema file once: `psql "$DATABASE_URL" -f lib/db/schema.sql`.
4. The Postgres adapter will land in `lib/db/postgres-store.js` in Phase 2;
   `lib/db/index.js` is structured so swapping drivers is a one-line change.

## Stripe webhook setup

```
stripe listen --forward-to localhost:3000/api/billing/webhook
```

Copy the resulting `whsec_…` into `STRIPE_WEBHOOK_SECRET`. In production
register the webhook URL in the Stripe dashboard with at minimum these
events:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

## Vercel deploy

Both `data/` (waitlist + dev DB) and the magic-link console output rely on
writable filesystems / log capture. On Vercel:

- Filesystem writes silently no-op — set `DATABASE_URL` for any persistence
  beyond the request.
- Magic-link emails currently log to runtime logs. Wire SMTP/Resend in
  Phase 2 (the hook lives in `lib/auth/magic-link.js#sendMagicEmail`).

## Health checks

There's no dedicated `/api/health` yet — the simplest check is `GET
/api/auth/me`, which returns `{ ok: true, user: null }` on a healthy boot
without a session.

## Local dev quickstart

```bash
cp .env.example .env.local       # tweak as needed
npm install
npm run dev                      # http://localhost:3000
```

All flows work with zero env config: the file store seeds itself, magic
links are printed to the dev console (and shown in the UI), and Stripe
checkout uses the dev-skeleton path until you supply real keys.
