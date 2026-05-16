import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/auth/server.js";
import { checkRunAllowed } from "../../../lib/billing/gates.js";
import { clientKey, rateLimit } from "../../../lib/rate-limit.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Server-side gate. Tools call this before doing local processing so we can
 * enforce daily caps and plan-level batch / size limits without seeing any
 * file bytes. Returns `{ allowed: true }` or a structured error message.
 */
export async function POST(request) {
  const ip = clientKey(request);
  const rl = rateLimit({ key: `preflight:${ip}`, windowMs: 60_000, max: 60 });
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: "Slow down — try again in a minute." },
      { status: 429 }
    );
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad-json" }, { status: 400 });
  }

  const user = await getCurrentUser();
  const result = await checkRunAllowed({
    user,
    anonId: typeof body.anonId === "string" ? body.anonId.slice(0, 64) : null,
    bytesIn: Number(body.bytesIn) || 0,
    batchSize: Number(body.batchSize) || 1,
  });

  return NextResponse.json({ ok: true, ...result });
}
