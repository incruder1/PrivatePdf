/**
 * Compress worker.
 *
 * Receives raw PDF bytes from the page, runs the pure compress pipeline, and
 * posts back the resulting bytes. Heavy work runs off the main thread so the
 * UI keeps animating while large files are processed.
 */
import { compressPdf } from "../../lib/pdf/compress-core.js";

self.addEventListener("message", async (e) => {
  const { id, bytes, level } = e.data || {};
  try {
    const t0 = performance.now();
    const result = await compressPdf(bytes, { level });
    const durationMs = Math.round(performance.now() - t0);
    self.postMessage(
      {
        id,
        ok: true,
        bytes: result.bytes,
        bytesIn: result.bytesIn,
        bytesOut: result.bytesOut,
        ratio: result.ratio,
        durationMs,
      },
      [result.bytes.buffer]
    );
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err?.message || "compression failed",
    });
  }
});
