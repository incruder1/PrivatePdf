"use client";

import { useState } from "react";
import DropZone from "../../components/DropZone";
import DownloadButton from "../../components/DownloadButton";
import { useToolWorker } from "../../components/useToolWorker";
import { Icon } from "../../components/Icons";
import { reportClientError, track } from "../../../lib/observability/client.js";

export default function RotateClient({ maxBytes, planName }) {
  const run = useToolWorker();
  const [file, setFile] = useState(null);
  const [angle, setAngle] = useState(90);
  const [pages, setPages] = useState("all");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  function pickFile(arr) {
    const f = arr[0];
    if (!f) return;
    if (f.size > maxBytes) {
      setError(`File too large for ${planName} plan.`);
      return;
    }
    setFile(f);
    setResult(null);
    setError(null);
  }

  async function doRotate() {
    if (!file) return;
    setStatus("running");
    setError(null);
    try {
      const u8 = new Uint8Array(await file.arrayBuffer());
      const out = await run("rotate", { bytes: u8, angle, pages }, [u8.buffer]);
      setResult({
        bytes: out.bytes,
        name: file.name.replace(/\.pdf$/i, "") + `-rotated.pdf`,
      });
      setStatus("done");
      track("tool_run", {
        tool: "rotate",
        bytesIn: out.bytesIn,
        bytesOut: out.bytesOut,
        durationMs: out.durationMs,
        meta: { angle, pages },
      });
    } catch (err) {
      reportClientError(err, { tool: "rotate" });
      setError(err.message);
      setStatus("idle");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {!file ? (
        <DropZone onFiles={pickFile} />
      ) : (
        <div className="card p-5 text-sm font-semibold">{file.name}</div>
      )}

      <div className="card flex flex-col gap-4 p-5">
        <div>
          <div className="text-sm font-semibold">Rotation</div>
          <div className="mt-3 flex gap-2">
            {[90, 180, 270].map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAngle(a)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  angle === a
                    ? "border-[var(--brand)] bg-[color-mix(in_oklab,var(--brand)_15%,transparent)] text-[var(--brand)]"
                    : "border-[var(--border-strong)] text-[var(--muted)]"
                }`}
              >
                {a}° clockwise
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="rot-pages" className="text-sm font-semibold">
            Pages
          </label>
          <input
            id="rot-pages"
            value={pages}
            onChange={(e) => setPages(e.target.value)}
            placeholder="all  or  1-3, 5"
            className="mt-2 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-2)] px-3 text-sm font-mono outline-none focus:border-[var(--brand)]"
          />
        </div>
      </div>

      {error ? (
        <div className="rounded-md border border-[color-mix(in_oklab,var(--danger)_40%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      ) : null}

      <button
        type="button"
        onClick={doRotate}
        disabled={!file || status === "running"}
        className="btn-brand inline-flex h-11 w-fit items-center gap-2 rounded-full px-5 text-sm font-semibold disabled:opacity-60"
      >
        {status === "running" ? "Rotating…" : "Rotate now"}
        {Icon.arrow("h-4 w-4")}
      </button>

      {result ? (
        <div className="card p-5">
          <DownloadButton bytes={result.bytes} name={result.name} tool="rotate" />
        </div>
      ) : null}
    </div>
  );
}
