import { NextResponse } from "next/server";
import { consumeMagicLink } from "../../../../lib/auth/magic-link.js";
import {
  SESSION_TTL_MS,
  sessionCookieOptions,
  signSessionToken,
  SESSION_COOKIE,
} from "../../../../lib/auth/session.js";
import { createSession } from "../../../../lib/db/index.js";
import { clientKey } from "../../../../lib/rate-limit.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const token = url.searchParams.get("t");
  const next = url.searchParams.get("next") || "/app/dashboard";

  if (!id || !token) {
    return NextResponse.redirect(new URL("/signin?err=invalid", request.url));
  }

  const user = await consumeMagicLink({ id, token });
  if (!user) {
    return NextResponse.redirect(new URL("/signin?err=expired", request.url));
  }

  const session = await createSession({
    userId: user.id,
    ttlMs: SESSION_TTL_MS,
    userAgent: request.headers.get("user-agent") || null,
    ip: clientKey(request),
  });

  const safeNext = next.startsWith("/") ? next : "/app/dashboard";
  const res = NextResponse.redirect(new URL(safeNext, request.url));
  res.cookies.set(
    SESSION_COOKIE,
    signSessionToken(session.id),
    sessionCookieOptions()
  );
  return res;
}
