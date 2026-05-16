import { redirect } from "next/navigation";
import { consumeMagicLink } from "../../../lib/auth/magic-link.js";
import {
  SESSION_COOKIE,
  SESSION_TTL_MS,
  sessionCookieOptions,
  signSessionToken,
} from "../../../lib/auth/session.js";
import { createSession } from "../../../lib/db/index.js";
import { cookies, headers } from "next/headers";

export const dynamic = "force-dynamic";

export default async function VerifyPage({ searchParams }) {
  const sp = await searchParams;
  const id = typeof sp?.id === "string" ? sp.id : null;
  const token = typeof sp?.t === "string" ? sp.t : null;
  const next = typeof sp?.next === "string" && sp.next.startsWith("/")
    ? sp.next
    : "/app/dashboard";

  if (!id || !token) redirect("/signin?err=invalid");

  const user = await consumeMagicLink({ id, token });
  if (!user) redirect("/signin?err=expired");

  const hdrs = await headers();
  const session = await createSession({
    userId: user.id,
    ttlMs: SESSION_TTL_MS,
    userAgent: hdrs.get("user-agent") || null,
    ip: (hdrs.get("x-forwarded-for") || "").split(",")[0]?.trim() || null,
  });

  const jar = await cookies();
  jar.set(
    SESSION_COOKIE,
    signSessionToken(session.id),
    sessionCookieOptions()
  );

  redirect(next);
}
