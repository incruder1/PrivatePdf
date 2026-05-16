"use client";

import { useState } from "react";
import DropZone from "../../components/DropZone";
import { useToolWorker } from "../../components/useToolWorker";
import { Icon } from "../../components/Icons";
import { reportClientError, track } from "../../../lib/observability/client.js";

function fmt(n) {
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / 1024).toFixed(0)} KB`;
}

export default function SplitClient({ maxBytes, planName }) {
  const run = useToolWorker();
  const [file, setFile] = useState(null);
  const [ranges, setRanges] = useState("1-1");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [parts, setParts] = useState(null);

  function pickFile(arr) {
    const f = arr[0];
    if (!f) return;
    if (f.size > maxBytes) {
      setError(`File too large for ${planName} plan.`);
      return;
    }
    setFile(f);
    setParts(null);
    setError(null);
  }

  async function doSplit() {
    if (!file) return;
    setStatus("running");
    setError(null);
    try {
      const u8 = new Uint8Array(await file.arrayBuffer());
      const out = await run("split", { bytes: u8, ranges }, [u8.buffer]);
      const baseName = file.name.replace(/\.pdf$/i, "");
      const labeled = out.parts.map((p) => ({
        ...p,
        url: URL.createObjectURL(new Blob([p.bytes], { type: "application/pdf" })),
        name: `${baseName}-${p.label}.pdf`,
      }));
      setParts(labeled);
      setStatus("done");
      track("tool_run", {
        tool: "split",
        bytesIn: out.bytesIn,
        durationMs: out.durationMs,
        meta: { ranges, parts: labeled.length },
      });
    } catch (err) {
      reportClientError(err, { tool: "split" });
      setError(err.message);
      setStatus("idle");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {!file ? (
        <DropZone onFiles={pickFile} hint="Drop a PDF here" />
      ) : (
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_14%,transparent)] text-[var(--brand)]">
            {Icon.split("h-5 w-5")}
          </span>
          <div className="flex-1 truncate">
            <div className="truncate text-sm font-semibold">{file.name}</div>
            <div className="text-xs text-[var(--muted)]">{fmt(file.size)}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              setFile(null);
              setParts(null);
            }}
            className="btn-ghost rounded-full px-3 py-1.5 text-xs"
          >
            Replace
          </button>
        </div>
      )}

      <div className="card flex flex-col gap-3 p-5">
        <label htmlFor="ranges" className="text-sm font-semibold">
          Page ranges
        </label>
        <input
          id="ranges"
          value={ranges}
          onChange={(e) => setRanges(e.target.value)}
          placeholder="1-3, 5, 8-10"
          className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-2)] px-3 text-sm font-mono outline-none focus:border-[var(--brand)]"
        />
        <p className="text-xs text-[var(--muted-2)]">
          Each comma-separated range becomes a separate PDF. Use{" "}
          <span className="font-mono">all</span> for the whole document.
        </p>
      </div>

      {error ? (
        <div className="rounded-md border border-[color-mix(in_oklab,var(--danger)_40%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      ) : null}

      <button
        type="button"
        onClick={doSplit}
        disabled={!file || status === "running"}
        className="btn-brand inline-flex h-11 w-fit items-center gap-2 rounded-full px-5 text-sm font-semibold disabled:opacity-60"
      >
        {status === "running" ? "Splitting…" : "Split now"}
        {Icon.arrow("h-4 w-4")}
      </button>

      {parts?.length ? (
        <ul className="card divide-y divide-[var(--border)]">
          {parts.map((p) => (
            <li
              key={p.label}
              className="flex items-center justify-between px-4 py-3 text-sm"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[var(--muted-2)]">
                  pages {p.label}
                </span>
                <span>{p.name}</span>
              </div>
              <a
                href={p.url}
                download={p.name}
                onClick={() => track("tool_download", { tool: "split" })}
                className="btn-ghost rounded-full px-3 py-1.5 text-xs"
              >
                Download
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
