import { NextResponse } from "next/server";
import { recordJob, recordUsageEvent } from "../../../lib/db/index.js";
import { getCurrentUser } from "../../../lib/auth/server.js";
import { clientKey, rateLimit } from "../../../lib/rate-limit.js";
import { captureException } from "../../../lib/observability/error.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_EVENTS = new Set([
  "tool_run",
  "tool_download",
  "tool_view",
  "client_error",
  "page_view",
]);

const ALLOWED_TOOLS = new Set([
  "compress",
  "merge",
  "split",
  "rotate",
  "protect",
  "unlock",
  "watermark",
  "images-to-pdf",
  "pdf-to-images",
]);

export async function POST(request) {
  const ip = clientKey(request);
  const rl = rateLimit({ key: `usage:${ip}`, windowMs: 60_000, max: 120 });
  if (!rl.ok) {
    return NextResponse.json({ ok: false, error: "rate-limited" }, { status: 429 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad-json" }, { status: 400 });
  }

  const event = String(body.event || "");
  if (!ALLOWED_EVENTS.has(event)) {
    return NextResponse.json({ ok: false, error: "bad-event" }, { status: 400 });
  }

  const tool = body.tool ? String(body.tool) : null;
  if (tool && !ALLOWED_TOOLS.has(tool)) {
    return NextResponse.json({ ok: false, error: "bad-tool" }, { status: 400 });
  }

  const anonId =
    typeof body.anonId === "string" ? body.anonId.slice(0, 64) : null;
  const bytesIn = numberOrNull(body.bytesIn);
  const bytesOut = numberOrNull(body.bytesOut);
  const durationMs = numberOrNull(body.durationMs);

  try {
    const user = await getCurrentUser();
    await recordUsageEvent({
      event,
      tool,
      userId: user?.id || null,
      anonId,
      bytesIn,
      bytesOut,
      durationMs,
      meta: body.meta || null,
    });
    if (event === "tool_run" && tool) {
      await recordJob({
        userId: user?.id || null,
        tool,
        status: "completed",
        bytesIn,
        bytesOut,
        durationMs,
      });
    }
  } catch (err) {
    captureException(err, { route: "usage" });
  }

  return NextResponse.json({ ok: true });
}

function numberOrNull(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
