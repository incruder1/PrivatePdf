"use client";

import { useCallback, useState } from "react";
import DropZone from "../../components/DropZone";
import DownloadButton from "../../components/DownloadButton";
import { useToolWorker } from "../../components/useToolWorker";
import { track, reportClientError } from "../../../lib/observability/client.js";
import { Icon } from "../../components/Icons";

function fmt(n) {
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / 1024).toFixed(0)} KB`;
}

export default function MergeClient({ maxBytes, batchSize, planName }) {
  const run = useToolWorker();
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const addFiles = useCallback(
    (incoming) => {
      setError(null);
      const tooBig = incoming.find((f) => f.size > maxBytes);
      if (tooBig) {
        setError(`${tooBig.name} is over the ${planName} plan size cap.`);
        return;
      }
      setFiles((prev) => {
        const next = [...prev, ...incoming];
        if (next.length > batchSize) {
          setError(`Batch limit on ${planName} is ${batchSize} files.`);
          return prev;
        }
        return next;
      });
    },
    [maxBytes, batchSize, planName]
  );

  function move(idx, dir) {
    setFiles((prev) => {
      const next = [...prev];
      const swap = idx + dir;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });
  }

  function remove(idx) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }

  async function doMerge() {
    if (files.length < 2) {
      setError("Pick at least two PDFs.");
      return;
    }
    setStatus("running");
    setError(null);
    try {
      const inputs = await Promise.all(
        files.map(async (f) => new Uint8Array(await f.arrayBuffer()))
      );
      const transfers = inputs.map((u) => u.buffer);
      const out = await run("merge", { inputs }, transfers);
      setResult({
        bytes: out.bytes,
        name: "doczip-merged.pdf",
        bytesIn: out.bytesIn,
        bytesOut: out.bytesOut,
        pageCount: out.pageCount,
        durationMs: out.durationMs,
      });
      setStatus("done");
      track("tool_run", {
        tool: "merge",
        bytesIn: out.bytesIn,
        bytesOut: out.bytesOut,
        durationMs: out.durationMs,
        meta: { count: files.length },
      });
    } catch (err) {
      reportClientError(err, { tool: "merge" });
      setError(err.message);
      setStatus("idle");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <DropZone
        multiple
        onFiles={addFiles}
        hint="Drop PDFs here or click to add"
      />

      {files.length > 0 ? (
        <ol className="card divide-y divide-[var(--border)]">
          {files.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              className="flex items-center gap-3 px-4 py-3 text-sm"
            >
              <span className="font-mono text-xs text-[var(--muted-2)] w-6">
                {i + 1}
              </span>
              <span className="flex-1 truncate">{f.name}</span>
              <span className="font-mono text-xs text-[var(--muted)]">
                {fmt(f.size)}
              </span>
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                className="rounded-md px-2 py-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === files.length - 1}
                className="rounded-md px-2 py-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => remove(i)}
                className="rounded-md px-2 py-1 text-xs text-[var(--danger)]"
              >
                Remove
              </button>
            </li>
          ))}
        </ol>
      ) : null}

      {error ? (
        <div className="rounded-md border border-[color-mix(in_oklab,var(--danger)_40%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      ) : null}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={doMerge}
          disabled={files.length < 2 || status === "running"}
          className="btn-brand inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold disabled:opacity-60"
        >
          {status === "running" ? "Merging…" : "Merge PDFs"}
          {Icon.arrow("h-4 w-4")}
        </button>
        <span className="text-xs text-[var(--muted)]">
          {files.length} / {batchSize === Infinity ? "∞" : batchSize} files
        </span>
      </div>

      {result ? (
        <div className="card p-5">
          <div className="text-sm font-semibold">
            Merged {result.pageCount} pages in {result.durationMs} ms
          </div>
          <div className="mt-1 font-mono text-xs text-[var(--muted)]">
            {fmt(result.bytesIn)} in · {fmt(result.bytesOut)} out
          </div>
          <div className="mt-4">
            <DownloadButton
              bytes={result.bytes}
              name={result.name}
              tool="merge"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
