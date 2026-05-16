import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  verifySessionToken,
} from "./lib/auth/session.js";

// Routes that demand a valid session cookie. We do *not* re-check the DB row
// here — that's enforced by the page/route via `requireUser()`. The proxy's
// job is the cheap pre-flight gate.
const PROTECTED_PREFIXES = ["/app"];

function isProtected(pathname) {
  return PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}

export function proxy(request) {
  const { nextUrl } = request;
  if (!isProtected(nextUrl.pathname)) return NextResponse.next();

  const raw = request.cookies.get(SESSION_COOKIE)?.value;
  const sessionId = verifySessionToken(raw);
  if (sessionId) return NextResponse.next();

  const url = nextUrl.clone();
  url.pathname = "/signin";
  url.searchParams.set("next", nextUrl.pathname + nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/app/:path*"],
};
