"use client";

import { useState } from "react";
import DropZone from "../../components/DropZone";
import DownloadButton from "../../components/DownloadButton";
import { useToolWorker } from "../../components/useToolWorker";
import { Icon } from "../../components/Icons";
import { reportClientError, track } from "../../../lib/observability/client.js";

export default function WatermarkClient({ maxBytes, planName }) {
  const run = useToolWorker();
  const [file, setFile] = useState(null);
  const [text, setText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(0.18);
  const [fontSize, setFontSize] = useState(56);
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  function pick(arr) {
    const f = arr[0];
    if (!f) return;
    if (f.size > maxBytes) {
      setError(`File too large for ${planName} plan.`);
      return;
    }
    setFile(f);
    setError(null);
    setResult(null);
  }

  async function go() {
    if (!file || !text) return;
    setStatus("running");
    setError(null);
    try {
      const u8 = new Uint8Array(await file.arrayBuffer());
      const out = await run(
        "watermark",
        { bytes: u8, text, opacity, fontSize },
        [u8.buffer]
      );
      setResult({
        bytes: out.bytes,
        name: file.name.replace(/\.pdf$/i, "") + "-watermarked.pdf",
      });
      setStatus("done");
      track("tool_run", {
        tool: "watermark",
        bytesIn: out.bytesIn,
        bytesOut: out.bytesOut,
        durationMs: out.durationMs,
      });
    } catch (err) {
      reportClientError(err, { tool: "watermark" });
      setError(err.message);
      setStatus("idle");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {!file ? (
        <DropZone onFiles={pick} />
      ) : (
        <div className="card p-5 text-sm font-semibold">{file.name}</div>
      )}

      <div className="card flex flex-col gap-4 p-5">
        <div>
          <label className="text-sm font-semibold">Watermark text</label>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mt-2 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-2)] px-3 text-sm outline-none focus:border-[var(--brand)]"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs uppercase tracking-wider text-[var(--muted-2)]">
              Opacity {Math.round(opacity * 100)}%
            </label>
            <input
              type="range"
              min="5"
              max="80"
              value={opacity * 100}
              onChange={(e) => setOpacity(Number(e.target.value) / 100)}
              className="mt-2 w-full"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-[var(--muted-2)]">
              Size {fontSize}pt
            </label>
            <input
              type="range"
              min="20"
              max="120"
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="mt-2 w-full"
            />
          </div>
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
        disabled={!file || status === "running"}
        className="btn-brand inline-flex h-11 w-fit items-center gap-2 rounded-full px-5 text-sm font-semibold disabled:opacity-60"
      >
        {status === "running" ? "Stamping…" : "Apply watermark"}
        {Icon.arrow("h-4 w-4")}
      </button>

      {result ? (
        <div className="card p-5">
          <DownloadButton
            bytes={result.bytes}
            name={result.name}
            tool="watermark"
          />
        </div>
      ) : null}
    </div>
  );
}
