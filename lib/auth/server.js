/**
 * Server-only auth helpers — read the current request's session and resolve a
 * user object. Always import this from server components, server actions, or
 * route handlers (never from `proxy.js`, which gets the cookie via the
 * NextRequest).
 */
import { cookies } from "next/headers";
import {
  SESSION_COOKIE,
  SESSION_TTL_MS,
  sessionCookieOptions,
  signSessionToken,
  verifySessionToken,
} from "./session.js";
import {
  createSession,
  deleteSession,
  findSession,
  findUserById,
  findUserByEmail,
  upsertUserByEmail,
} from "../db/index.js";

export async function getCurrentSession() {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  const sessionId = verifySessionToken(raw);
  if (!sessionId) return null;
  const session = await findSession(sessionId);
  if (!session) return null;
  return session;
}

export async function getCurrentUser() {
  const session = await getCurrentSession();
  if (!session) return null;
  return findUserById(session.user_id);
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    const err = new Error("UNAUTHENTICATED");
    err.code = "UNAUTHENTICATED";
    throw err;
  }
  return user;
}

export async function startSessionForEmail(email, { userAgent, ip } = {}) {
  const user = await upsertUserByEmail(email);
  const session = await createSession({
    userId: user.id,
    ttlMs: SESSION_TTL_MS,
    userAgent,
    ip,
  });
  const token = signSessionToken(session.id);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  return { user, session };
}

export async function endCurrentSession() {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  const sessionId = verifySessionToken(raw);
  if (sessionId) await deleteSession(sessionId);
  jar.delete(SESSION_COOKIE);
}

export { findUserByEmail };
