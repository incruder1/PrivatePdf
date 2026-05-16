"use client";

import { useCallback, useRef, useState } from "react";
import DropZone from "../../components/DropZone";
import { Icon } from "../../components/Icons";
import { reportClientError, track } from "../../../lib/observability/client.js";

const ID_SEQ = { n: 0 };

function fmtBytes(n) {
  if (!Number.isFinite(n)) return "—";
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${n} B`;
}

export default function CompressClient({ maxBytes, planName }) {
  const workerRef = useRef(null);
  const [file, setFile] = useState(null);
  const [level, setLevel] = useState("balanced");
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const ensureWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    workerRef.current = new Worker(
      new URL("../../workers/pdf-compress.worker.js", import.meta.url),
      { type: "module" }
    );
    return workerRef.current;
  }, []);

  const onFiles = useCallback(
    (files) => {
      const f = files[0];
      if (!f) return;
      if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
        setError("That doesn't look like a PDF.");
        return;
      }
      if (f.size > maxBytes) {
        setError(
          `${f.name} is ${fmtBytes(f.size)} — over the ${fmtBytes(maxBytes)} limit on the ${planName} plan.`
        );
        return;
      }
      setFile(f);
      setResult(null);
      setError(null);
      setStatus("idle");
    },
    [maxBytes, planName]
  );

  const reset = useCallback(() => {
    setFile(null);
    setResult(null);
    setError(null);
    setStatus("idle");
    setProgress(0);
  }, []);

  const compress = useCallback(async () => {
    if (!file) return;
    setStatus("running");
    setProgress(15);
    setError(null);

    try {
      const preflight = await fetch("/api/preflight", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bytesIn: file.size, batchSize: 1 }),
      }).then((r) => r.json());
      if (!preflight.allowed) {
        setError(preflight.message || "Plan limit reached.");
        setStatus("idle");
        setProgress(0);
        return;
      }
      const buf = await file.arrayBuffer();
      setProgress(35);

      const w = ensureWorker();
      const id = ++ID_SEQ.n;
      const t0 = performance.now();

      const out = await new Promise((resolve, reject) => {
        const onMsg = (e) => {
          if (e.data?.id !== id) return;
          w.removeEventListener("message", onMsg);
          if (!e.data.ok) reject(new Error(e.data.error || "worker error"));
          else resolve(e.data);
        };
        w.addEventListener("message", onMsg);
        const u8 = new Uint8Array(buf);
        w.postMessage({ id, bytes: u8, level }, [u8.buffer]);
      });

      setProgress(95);
      const blob = new Blob([out.bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      setResult({
        url,
        name: file.name.replace(/\.pdf$/i, "") + "-doczip.pdf",
        bytesIn: out.bytesIn,
        bytesOut: out.bytesOut,
        ratio: out.ratio,
        durationMs: out.durationMs || Math.round(performance.now() - t0),
      });
      setStatus("done");
      setProgress(100);

      track("tool_run", {
        tool: "compress",
        bytesIn: out.bytesIn,
        bytesOut: out.bytesOut,
        durationMs: out.durationMs,
        meta: { level },
      });
    } catch (err) {
      reportClientError(err, { tool: "compress" });
      setError(err.message || "Something went wrong.");
      setStatus("idle");
      setProgress(0);
    }
  }, [file, level, ensureWorker]);

  const reduction = result
    ? Math.max(0, 1 - result.ratio) * 100
    : 0;

  return (
    <div className="flex flex-col gap-6">
      {!file ? (
        <DropZone
          onFiles={onFiles}
          hint="Drop a PDF here or click to pick"
        />
      ) : (
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_14%,transparent)] text-[var(--brand)]">
            {Icon.compress("h-5 w-5")}
          </span>
          <div className="flex-1 truncate">
            <div className="truncate text-sm font-semibold">{file.name}</div>
            <div className="text-xs text-[var(--muted)]">
              {fmtBytes(file.size)}
            </div>
          </div>
          <button
            type="button"
            onClick={reset}
            className="btn-ghost rounded-full px-3 py-1.5 text-xs"
          >
            Choose another
          </button>
        </div>
      )}

      <div className="card flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">Compression level</div>
          <div className="text-xs text-[var(--muted)]">Lossless · runs locally</div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { id: "fast", label: "Fast", blurb: "Just re-pack" },
            { id: "balanced", label: "Balanced", blurb: "Default — good trade-off" },
            { id: "aggressive", label: "Aggressive", blurb: "Strip metadata too" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLevel(opt.id)}
              className={`rounded-xl border px-3 py-3 text-left text-xs transition ${
                level === opt.id
                  ? "border-[var(--brand)] bg-[color-mix(in_oklab,var(--brand)_10%,transparent)]"
                  : "border-[var(--border-strong)] bg-[var(--surface-2)] hover:border-[var(--brand)]"
              }`}
            >
              <div className="text-sm font-semibold text-[var(--foreground)]">
                {opt.label}
              </div>
              <div className="mt-0.5 text-[var(--muted)]">{opt.blurb}</div>
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-md border border-[color-mix(in_oklab,var(--danger)_40%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      ) : null}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={compress}
          disabled={!file || status === "running"}
          className="btn-brand inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold disabled:opacity-60"
        >
          {status === "running" ? "Compressing…" : "Compress now"}
          {Icon.arrow("h-4 w-4")}
        </button>
        {status === "running" ? (
          <div className="flex flex-1 items-center gap-3 text-xs text-[var(--muted)]">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--border)]">
              <div
                className="h-full rounded-full bg-[var(--brand)] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="font-mono text-[var(--brand)]">{progress}%</span>
          </div>
        ) : null}
      </div>

      {result ? (
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-2)] px-5 py-3">
            <div className="text-sm font-semibold">Done</div>
            <div className="font-mono text-xs text-[var(--brand)]">
              {reduction.toFixed(1)}% smaller · {result.durationMs} ms
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
            <Stat label="Before" value={fmtBytes(result.bytesIn)} />
            <Stat label="After" value={fmtBytes(result.bytesOut)} highlight />
          </div>
          <div className="border-t border-[var(--border)] px-5 py-4">
            <a
              href={result.url}
              download={result.name}
              className="btn-brand inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold"
              onClick={() => track("tool_download", { tool: "compress" })}
            >
              Download {result.name}
              {Icon.arrow("h-4 w-4")}
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Stat({ label, value, highlight }) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 ${
        highlight
          ? "border-[color-mix(in_oklab,var(--brand)_40%,transparent)] bg-[color-mix(in_oklab,var(--brand)_8%,transparent)]"
          : "border-[var(--border)] bg-[var(--surface-2)]"
      }`}
    >
      <div className="text-xs uppercase tracking-wider text-[var(--muted-2)]">
        {label}
      </div>
      <div
        className={`mt-1 font-mono text-lg ${
          highlight ? "text-[var(--brand)]" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}
