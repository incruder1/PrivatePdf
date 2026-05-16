/**
 * Minimal observability shim.
 *
 * If SENTRY_DSN is set we forward via fetch directly (no @sentry/* dep yet —
 * the SDK is a Phase 2 polish item). Otherwise everything degrades to
 * structured console logs that any host's log search can grep.
 */
const RELEASE = process.env.NEXT_PUBLIC_RELEASE || "dev";
const SENTRY_DSN = process.env.SENTRY_DSN || "";

function parseDsn(dsn) {
  try {
    const u = new URL(dsn);
    const projectId = u.pathname.replace(/^\//, "");
    return {
      host: u.host,
      projectId,
      publicKey: u.username,
      url: `${u.protocol}//${u.host}/api/${projectId}/store/?sentry_version=7&sentry_key=${u.username}`,
    };
  } catch {
    return null;
  }
}

export function captureException(err, context = {}) {
  const payload = {
    level: "error",
    message: err?.message || String(err),
    stack: err?.stack || null,
    context,
    release: RELEASE,
    at: new Date().toISOString(),
  };
  // eslint-disable-next-line no-console
  console.error("[observability]", JSON.stringify(payload));
  if (!SENTRY_DSN) return;
  const dsn = parseDsn(SENTRY_DSN);
  if (!dsn) return;
  // Fire-and-forget: never block a request waiting on Sentry.
  try {
    fetch(dsn.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        platform: "javascript",
        release: RELEASE,
        message: payload.message,
        exception: { values: [{ type: "Error", value: payload.message, stacktrace: { frames: [] } }] },
        extra: context,
        timestamp: Date.now() / 1000,
      }),
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}

export function captureMessage(msg, context = {}) {
  // eslint-disable-next-line no-console
  console.log(
    "[observability]",
    JSON.stringify({ level: "info", msg, context, at: new Date().toISOString() })
  );
}
