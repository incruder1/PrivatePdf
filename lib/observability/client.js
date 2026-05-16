"use client";

/**
 * Client-side analytics helper. Resolves an anon-id from localStorage so we
 * can correlate runs in a single browser without ever asking the user.
 */
const KEY = "doczip_anon_id";

function anonId() {
  if (typeof window === "undefined") return null;
  try {
    let v = window.localStorage.getItem(KEY);
    if (!v) {
      v = `anon_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      window.localStorage.setItem(KEY, v);
    }
    return v;
  } catch {
    return null;
  }
}

export async function track(event, payload = {}) {
  try {
    await fetch("/api/usage", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ event, anonId: anonId(), ...payload }),
      keepalive: true,
    });
  } catch {
    /* network errors should never break a tool flow */
  }
}

export function reportClientError(err, context = {}) {
  try {
    fetch("/api/usage", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        event: "client_error",
        anonId: anonId(),
        meta: {
          message: err?.message || String(err),
          stack: err?.stack || null,
          ...context,
        },
      }),
      keepalive: true,
    });
  } catch {
    /* swallow */
  }
}
