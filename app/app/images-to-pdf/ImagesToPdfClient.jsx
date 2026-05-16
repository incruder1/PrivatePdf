"use client";

import { useState } from "react";
import DropZone from "../../components/DropZone";
import DownloadButton from "../../components/DownloadButton";
import { useToolWorker } from "../../components/useToolWorker";
import { Icon } from "../../components/Icons";
import { reportClientError, track } from "../../../lib/observability/client.js";

export default function ImagesToPdfClient({ maxBytes, batchSize, planName }) {
  const run = useToolWorker();
  const [files, setFiles] = useState([]);
  const [pageSize, setPageSize] = useState("A4");
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  function add(arr) {
    setError(null);
    const onlyImages = arr.filter((f) => /^image\//.test(f.type));
    const tooBig = onlyImages.find((f) => f.size > maxBytes);
    if (tooBig) {
      setError(`${tooBig.name} is over the ${planName} plan size cap.`);
      return;
    }
    const next = [...files, ...onlyImages];
    if (next.length > batchSize) {
      setError(`Batch limit on ${planName} is ${batchSize} files.`);
      return;
    }
    setFiles(next);
  }

  async function go() {
    if (files.length === 0) return;
    setStatus("running");
    setError(null);
    try {
      const images = await Promise.all(
        files.map(async (f) => ({
          name: f.name,
          mime: f.type,
          bytes: new Uint8Array(await f.arrayBuffer()),
        }))
      );
      const transfers = images.map((i) => i.bytes.buffer);
      const out = await run("imagesToPdf", { images, pageSize }, transfers);
      setResult({
        bytes: out.bytes,
        name: "doczip-images.pdf",
        bytesOut: out.bytesOut,
        pageCount: out.pageCount,
        durationMs: out.durationMs,
      });
      setStatus("done");
      track("tool_run", {
        tool: "images-to-pdf",
        bytesIn: out.bytesIn,
        bytesOut: out.bytesOut,
        durationMs: out.durationMs,
      });
    } catch (err) {
      reportClientError(err, { tool: "images-to-pdf" });
      setError(err.message);
      setStatus("idle");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <DropZone
        accept="image/png,image/jpeg"
        multiple
        onFiles={add}
        hint="Drop JPG or PNG files"
      />
      {files.length > 0 ? (
        <ul className="card divide-y divide-[var(--border)]">
          {files.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              className="flex items-center justify-between px-4 py-3 text-sm"
            >
              <span className="truncate">{f.name}</span>
              <button
                type="button"
                onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                className="text-xs text-[var(--danger)]"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="card flex items-center gap-3 p-5">
        <span className="text-sm font-semibold">Page size</span>
        <div className="flex gap-2">
          {["A4", "Letter", "Legal"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setPageSize(s)}
              className={`rounded-full border px-3 py-1.5 text-xs ${
                pageSize === s
                  ? "border-[var(--brand)] text-[var(--brand)]"
                  : "border-[var(--border-strong)] text-[var(--muted)]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-md border border-[color-mix(in_oklab,var(--danger)_40%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      ) : null}

      <button
        type="button"
        onClick={go}
        disabled={files.length === 0 || status === "running"}
        className="btn-brand inline-flex h-11 w-fit items-center gap-2 rounded-full px-5 text-sm font-semibold disabled:opacity-60"
      >
        {status === "running" ? "Building…" : "Build PDF"}
        {Icon.arrow("h-4 w-4")}
      </button>

      {result ? (
        <div className="card p-5">
          <div className="text-sm font-semibold">
            {result.pageCount} pages · {result.durationMs} ms
          </div>
          <div className="mt-4">
            <DownloadButton
              bytes={result.bytes}
              name={result.name}
              tool="images-to-pdf"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
