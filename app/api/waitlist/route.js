import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 2_000;

// Super-practical email regex. Rejects obvious garbage, forwards the rest
// to the browser-provided type=email check on the client side.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const VALID_USE_CASES = new Set([
  "compress",
  "merge",
  "sign",
  "split",
  "convert",
  "other",
  "",
]);

// Extremely small in-memory token bucket to soak up accidental double-clicks
// and drive-by bot spam. On Vercel this resets on every cold start, which is
// fine for a validation page.
const BUCKETS = new Map();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 5;

function clientKey(req) {
  const fwd =
    req.headers.get("x-forwarded-for") ||
    req.headers.get("x-real-ip") ||
    "anon";
  return fwd.split(",")[0].trim();
}

function rateLimit(key) {
  const now = Date.now();
  const bucket = BUCKETS.get(key) || { count: 0, reset: now + RATE_WINDOW_MS };
  if (now > bucket.reset) {
    bucket.count = 0;
    bucket.reset = now + RATE_WINDOW_MS;
  }
  bucket.count += 1;
  BUCKETS.set(key, bucket);
  return bucket.count <= RATE_MAX;
}

/**
 * People often paste the Sheet *viewer* link into WAITLIST_WEBHOOK_URL.
 * POSTing JSON there returns HTML, not { ok: true } — catch early with a clear message.
 */
function mistakeMessageIfNotAppsScriptWebhook(url) {
  if (/docs\.google\.com\/spreadsheets\/d\//i.test(url)) {
    return (
      "WAITLIST_WEBHOOK_URL must be the Apps Script Web App URL " +
      "(https://script.google.com/macros/s/…/exec), not the spreadsheet link " +
      "(https://docs.google.com/spreadsheets/d/…). In Google: open the Sheet → " +
      "Extensions → Apps Script → Deploy → New deployment → Web app → copy URL."
    );
  }
  if (/drive\.google\.com\//i.test(url)) {
    return (
      "WAITLIST_WEBHOOK_URL looks like a Google Drive URL. Use the Apps Script " +
      "Web App URL (script.google.com/.../exec) from Deploy → Web app."
    );
  }
  return null;
}

async function appendToLocalFile(entry) {
  // Only try to write locally when the CWD is writable. Vercel's read-only
  // filesystem will throw — we swallow that because logs + webhook already
  // captured the signup.
  try {
    const file = path.join(process.cwd(), "data", "waitlist.json");
    await fs.mkdir(path.dirname(file), { recursive: true });
    let list = [];
    try {
      const raw = await fs.readFile(file, "utf8");
      list = JSON.parse(raw);
      if (!Array.isArray(list)) list = [];
    } catch {
      list = [];
    }
    if (list.some((e) => e.email === entry.email)) return { stored: false };
    list.push(entry);
    await fs.writeFile(file, JSON.stringify(list, null, 2));
    return { stored: true };
  } catch {
    return { stored: false };
  }
}

async function forwardToWebhook(entry) {
  const rawUrl = process.env.WAITLIST_WEBHOOK_URL;
  const url = typeof rawUrl === "string" ? rawUrl.trim() : "";
  if (!url) {
    return {
      forwarded: false,
      status: null,
      remoteError: null,
      snippet: null,
    };
  }
  const misconfigured = mistakeMessageIfNotAppsScriptWebhook(url);
  if (misconfigured) {
    console.warn("[waitlist] webhook URL misconfigured:", misconfigured);
    return {
      forwarded: false,
      status: null,
      remoteError: misconfigured,
      snippet: null,
    };
  }
  const secret = process.env.WAITLIST_WEBHOOK_SECRET?.trim();
  try {
    const payload = secret ? { ...entry, webhookSecret: secret } : entry;
    const headers = { "content-type": "application/json" };
    if (secret) headers.Authorization = `Bearer ${secret}`;
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    const text = (await res.text()).replace(/^\uFEFF/, "");
    let data = {};
    try {
      data = JSON.parse(text);
    } catch {
      /* non-JSON body (often HTML error page) */
    }
    // Google Apps Script Web Apps often return HTTP 200 even on errors — trust JSON.ok.
    const forwarded = res.ok && data && data.ok === true;
    const remoteError =
      data && typeof data.error === "string" ? data.error : null;
    const snippet = text.slice(0, 180).replace(/\s+/g, " ");
    if (!forwarded) {
      console.warn(
        "[waitlist] webhook rejected",
        res.status,
        remoteError || snippet
      );
    }
    return { forwarded, status: res.status, remoteError, snippet };
  } catch (err) {
    console.warn("[waitlist] webhook failed", err?.message);
    return {
      forwarded: false,
      status: null,
      remoteError: err?.message || "fetch failed",
      snippet: null,
    };
  }
}

export async function POST(request) {
  const key = clientKey(request);
  if (!rateLimit(key)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests — try again in a minute." },
      { status: 429 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Payload too large." },
      { status: 413 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  // Honeypot — real users won't fill this. Silently accept, never store.
  if (typeof body.company === "string" && body.company.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const email = String(body.email || "").trim().toLowerCase();
  const useCase = String(body.useCase || "").trim().toLowerCase();
  const source = String(body.source || "").slice(0, 64);

  if (!email || email.length > 200 || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Enter a valid email." },
      { status: 400 }
    );
  }
  if (!VALID_USE_CASES.has(useCase)) {
    return NextResponse.json(
      { ok: false, error: "Invalid selection." },
      { status: 400 }
    );
  }

  const entry = {
    email,
    useCase: useCase || null,
    source: source || null,
    ip: key,
    userAgent: request.headers.get("user-agent") || null,
    referer: request.headers.get("referer") || null,
    createdAt: new Date().toISOString(),
  };

  // Log — Vercel / any host will capture this in runtime logs as a
  // fallback record, even if both file + webhook fail.
  console.log("[waitlist] signup", JSON.stringify(entry));

  const [localResult, webhookResult] = await Promise.all([
    appendToLocalFile(entry),
    forwardToWebhook(entry),
  ]);

  const webhookConfigured = Boolean(
    (process.env.WAITLIST_WEBHOOK_URL || "").trim()
  );

  return NextResponse.json({
    ok: true,
    stored: localResult.stored || webhookResult.forwarded,
    /** Helps debug Google Sheet / Apps Script without exposing secrets */
    webhook: {
      configured: webhookConfigured,
      ok: webhookResult.forwarded,
      httpStatus: webhookResult.status,
      remoteError: webhookResult.remoteError,
      // First chars of body when JSON.ok was not true (often "Unauthorized" JSON or HTML)
      bodyPreview:
        webhookConfigured && !webhookResult.forwarded
          ? webhookResult.snippet
          : null,
    },
    localFile: localResult.stored,
    hint: (() => {
      if (!webhookConfigured) {
        return "WAITLIST_WEBHOOK_URL is empty — only local data/waitlist.json will get writes (if writable).";
      }
      if (webhookResult.forwarded) return undefined;
      if (webhookResult.remoteError) return webhookResult.remoteError;
      return (
        "Sheet did not update. Check webhook.bodyPreview and server logs. " +
        "Use script.google.com/.../exec (Apps Script → Deploy → Web app), not the docs.google.com spreadsheet URL."
      );
    })(),
  });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    message:
      "POST { email, useCase?, source? } to join the DocZip waitlist. Emails are stored per your server / webhook config.",
  });
}
