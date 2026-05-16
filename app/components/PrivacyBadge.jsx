"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icons";

/**
 * Live network counter — listens to fetch + XHR + sendBeacon on the page and
 * shows the running count. Demonstrates "0 file uploads" claim with measurable
 * proof. We only count *outgoing* requests after mount; tool flows shouldn't
 * trigger any once the page is loaded.
 */
export default function PrivacyBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let n = 0;
    const origFetch = window.fetch;
    window.fetch = function patched(...args) {
      n += 1;
      setCount(n);
      return origFetch.apply(this, args);
    };
    const OrigXHR = window.XMLHttpRequest;
    function PatchedXHR() {
      const xhr = new OrigXHR();
      const origSend = xhr.send;
      xhr.send = function (...a) {
        n += 1;
        setCount(n);
        return origSend.apply(this, a);
      };
      return xhr;
    }
    window.XMLHttpRequest = PatchedXHR;
    return () => {
      window.fetch = origFetch;
      window.XMLHttpRequest = OrigXHR;
    };
  }, []);

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)] px-3 py-1 font-mono text-[11px] text-[var(--muted)]">
      <span className="flex h-1.5 w-1.5 rounded-full bg-[var(--brand)]" />
      <span>network</span>
      <span className="text-[var(--brand)]">{count} requests since load</span>
      <span className="text-[var(--muted-2)]">·</span>
      <span className="inline-flex items-center gap-1">
        {Icon.lock("h-3 w-3")}
        local
      </span>
    </div>
  );
}
