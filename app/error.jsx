"use client";

import { useEffect } from "react";
import { reportClientError } from "../lib/observability/client.js";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    reportClientError(error, { boundary: "app" });
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-start gap-4 px-4 py-20 sm:px-6">
      <div className="text-xs uppercase tracking-widest text-[var(--danger)]">
        Something broke
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">
        We hit an unexpected error.
      </h1>
      <p className="text-sm text-[var(--muted)]">
        Your files were never uploaded, so nothing is at risk. Try again — if
        the problem persists, drop us a note at hello@doczip.in.
      </p>
      {error?.digest ? (
        <code className="font-mono text-[11px] text-[var(--muted-2)]">
          digest: {error.digest}
        </code>
      ) : null}
      <button
        type="button"
        onClick={() => reset()}
        className="btn-brand inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold"
      >
        Retry
      </button>
    </div>
  );
}
