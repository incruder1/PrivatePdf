# DocZip (doczip.in)

> PDF tools that never see your files. **Your files stay yours.**

This repo is now both:

1. **The validation landing page** at `/` — single marketing page + waitlist API.
2. **The SaaS app** at `/app/*` — auth, plans, billing, and a growing set of
   privacy-first PDF tools (compress, merge, split, rotate, watermark,
   images→PDF; protect/unlock/PDF→images coming next).

The original validation flow is unchanged: visitors who hit `/` see the same
landing page and `POST /api/waitlist` works exactly as before. The new
product surfaces are additive.

See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for the full env var, database,
and Stripe wire-up guide.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, JavaScript — no TypeScript)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) + JetBrains Mono
- Zero external analytics, zero trackers. Nothing is sent anywhere unless you
  ship it yourself.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start      # serve the build locally
```

## The waitlist API

`POST /api/waitlist` — `Content-Type: application/json`

```json
{
  "email": "person@example.com",
  "useCase": "compress",          // optional: compress | merge | split | convert | sign | other
  "source": "landing"             // optional: lets you A/B source pages later
}
```

Response:

```json
{ "ok": true, "stored": true }
```

Behaviour:

- Validates the email with a conservative regex + the browser's own type=email.
- Rate-limits by IP (in-memory, 5 requests/minute per IP). Fine for a
  validation page; swap for Upstash / Vercel KV when you need durable limits.
- Logs every successful signup to stdout as `[waitlist] signup {...}` —
  visible in `vercel logs` / your hosting provider's runtime logs.
- Appends to `./data/waitlist.json` locally (git-ignored) so you can grep the
  list while prototyping. Serverless hosts with read-only filesystems skip
  this silently.
- If `WAITLIST_WEBHOOK_URL` is set, every signup is `POST`-forwarded there as
  JSON. Use this to pipe into:
  - Google Sheets (via [Apps Script web app](https://developers.google.com/apps-script/guides/web))
  - [Zapier](https://zapier.com/) / [Make](https://www.make.com/) catch-hooks
  - Airtable / Notion via their "create row" webhooks
  - Your own `/webhook` endpoint when you have real infra
- Includes a honeypot `company` field to drop basic bot spam.

There is no database on purpose — at this stage you want zero infra overhead.
When signups cross ~50, move storage to Vercel KV, Postgres, or Turso.

### Environment variables

```bash
# Optional: forward every signup to an external endpoint (Zapier, GSheets, etc)
WAITLIST_WEBHOOK_URL=https://hooks.example.com/waitlist

# Optional: used for OG / canonical metadata
NEXT_PUBLIC_SITE_URL=https://doczip.in
```

## Deploy

### Vercel (recommended)

```bash
vercel
```

Or push to GitHub and import the repo at [vercel.com/new](https://vercel.com/new).
The API route runs on Vercel's Node runtime automatically.

### Any other Node host

`npm run build && npm run start` — listens on `$PORT`.

## Local signup list

```bash
cat data/waitlist.json | jq '.[].email'
```

The file is created on first signup. It's listed in `.gitignore`.

## Editing content

- Hero copy, tool list, comparison rows, use cases, footer links: all in
  `app/page.jsx` — everything is plain JSX.
- Theme (dark bg, teal accent, borders, fonts): `app/globals.css` — uses
  Tailwind v4's `@theme inline` with CSS variables.
- Waitlist form UX: `app/components/WaitlistForm.jsx`.
- Backend validation / storage / webhook: `app/api/waitlist/route.js`.

## SaaS product (post-validation)

| Surface         | Path             | Notes                                     |
| --------------- | ---------------- | ----------------------------------------- |
| Sign in         | `/signin`        | Magic-link, no password.                  |
| Workspace       | `/app/dashboard` | Plan stats, billing, recent jobs.         |
| Compress        | `/app/compress`  | Worker-based, lossless.                   |
| Merge / Split   | `/app/merge`, `/app/split` | Reorder + page-range tools.    |
| Rotate          | `/app/rotate`    | Per-range rotation.                        |
| Watermark       | `/app/watermark` | Text overlay with opacity controls.        |
| Images → PDF    | `/app/images-to-pdf` | JPG/PNG → multi-page PDF.              |
| Pricing         | `/pricing`       | Free / Pro / Team, Stripe-backed.          |
| Privacy / Terms / Security | `/privacy`, `/terms`, `/security` | Compliance pages. |

### Tests

```bash
npm test
```

Runs the Node built-in test runner over `tests/*.test.mjs`. Covers session
HMAC, magic-token hashing, plan catalogue invariants, range parsing, the
compress pipeline, and rate limiting.

### Architecture pointers

- `lib/auth/*` — magic-link issuance + signed session cookies.
- `lib/db/*` — JSON-file dev store + Postgres schema; swap drivers in
  `lib/db/index.js`.
- `lib/billing/*` — plan catalogue, Stripe lazy client, plan-gate logic.
- `lib/pdf/*` — pure operations (compress, merge, split, rotate, watermark,
  images→PDF) shared between client workers and Node tests.
- `lib/observability/*` — server + client error capture and analytics.
- `app/workers/pdf-ops.worker.js` — single shared multi-tool worker.
- `proxy.js` — protects `/app/*` (formerly `middleware.js` in older Next).

## When the validation passes

You're already here. Keep `app/api/waitlist/route.js` for the launch-day
announcement list — the `/` landing page funnels into it as before.
