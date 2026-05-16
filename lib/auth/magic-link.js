/**
 * Magic-link issuance + verification.
 *
 * No SMTP dependency at this stage: in dev / when no transport is configured,
 * the link is logged to the server console (and returned in the API response
 * so the dev sign-in page can show it). Wire SMTP / Resend / Postmark in
 * Phase 2 by implementing `sendMagicEmail`.
 */
import {
  consumeMagicToken,
  createMagicToken,
  upsertUserByEmail,
} from "../db/index.js";
import { generateMagicToken, hashMagicToken } from "./session.js";

const TTL_MS = 1000 * 60 * 15; // 15 minutes

export async function issueMagicLink({ email, baseUrl }) {
  const { token, hash } = generateMagicToken();
  const row = await createMagicToken({
    email,
    tokenHash: hash,
    ttlMs: TTL_MS,
  });
  const link = `${baseUrl.replace(/\/$/, "")}/signin/verify?id=${encodeURIComponent(
    row.id
  )}&t=${encodeURIComponent(token)}`;
  await sendMagicEmail({ email, link });
  return { link, ttlMs: TTL_MS, devOnly: !hasMailTransport() };
}

export async function consumeMagicLink({ id, token }) {
  const hash = hashMagicToken(token);
  const row = await consumeMagicToken({ id, tokenHash: hash });
  if (!row) return null;
  const user = await upsertUserByEmail(row.email);
  return user;
}

function hasMailTransport() {
  // Hook for Phase 2 SMTP integration. Empty for now.
  return false;
}

async function sendMagicEmail({ email, link }) {
  if (!hasMailTransport()) {
    // eslint-disable-next-line no-console
    console.log(`[auth] magic link for ${email}: ${link}`);
    return;
  }
  // Placeholder: integrate Resend / SES / Postmark here.
}
