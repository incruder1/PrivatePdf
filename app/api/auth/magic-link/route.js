import { NextResponse } from "next/server";
import { issueMagicLink } from "../../../../lib/auth/magic-link.js";
import { clientKey, rateLimit } from "../../../../lib/rate-limit.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request) {
  const ip = clientKey(request);
  const rl = rateLimit({ key: `magic:${ip}`, windowMs: 60_000, max: 8 });
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: "Too many requests — try again in a minute." },
      { status: 429 }
    );
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON." },
      { status: 400 }
    );
  }

  const email = String(body.email || "").trim().toLowerCase();
  if (!email || !EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json(
      { ok: false, error: "Enter a valid email." },
      { status: 400 }
    );
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    new URL(request.url).origin;

  const { link, ttlMs, devOnly } = await issueMagicLink({ email, baseUrl });

  // In dev (no mail transport configured) we surface the link in the
  // response so the sign-in page can show it. In production this branch is
  // gated by NODE_ENV so we never leak tokens to the client.
  return NextResponse.json({
    ok: true,
    devLink: process.env.NODE_ENV !== "production" && devOnly ? link : null,
    devMode: devOnly,
    expiresInMs: ttlMs,
  });
}
