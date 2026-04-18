# DocZip (doczip.in) — validation landing page

> PDF tools that never see your files. **Your files stay yours.**

This repo is the **validation landing page** for **DocZip** at **doczip.in**. It's a single
marketing page plus a minimal waitlist API — built to answer one question:

> Do enough people want a 100% browser-only PDF tool to justify building it?

**Target:** 200 email signups in 30 days → build the full app.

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

## When the validation passes

Swap this page out for the actual app. Keep `app/api/waitlist/route.js` —
it's already your launch-day announcement list.
