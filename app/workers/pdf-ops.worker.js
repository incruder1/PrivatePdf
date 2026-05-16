/**
 * Multi-tool PDF worker. Dispatches to the right operation based on
 * `op` in the message. Each tool page sends `{ id, op, payload }`.
 */
import {
  imagesToPdf,
  merge,
  rotate,
  split,
  watermark,
} from "../../lib/pdf/operations.js";
import { compressPdf } from "../../lib/pdf/compress-core.js";

self.addEventListener("message", async (e) => {
  const { id, op, payload } = e.data || {};
  try {
    const t0 = performance.now();
    let result;
    switch (op) {
      case "compress":
        result = await compressPdf(payload.bytes, { level: payload.level });
        break;
      case "merge":
        result = await merge(payload.inputs);
        break;
      case "split":
        result = await split(payload.bytes, payload.ranges);
        break;
      case "rotate":
        result = await rotate(payload.bytes, {
          angle: payload.angle,
          pages: payload.pages,
        });
        break;
      case "watermark":
        result = await watermark(payload.bytes, {
          text: payload.text,
          opacity: payload.opacity,
          fontSize: payload.fontSize,
        });
        break;
      case "imagesToPdf":
        result = await imagesToPdf(payload.images, { pageSize: payload.pageSize });
        break;
      default:
        throw new Error(`Unknown op: ${op}`);
    }
    const durationMs = Math.round(performance.now() - t0);
    const transfers = [];
    if (result.bytes?.buffer) transfers.push(result.bytes.buffer);
    if (Array.isArray(result.parts)) {
      for (const p of result.parts) if (p.bytes?.buffer) transfers.push(p.bytes.buffer);
    }
    self.postMessage({ id, ok: true, durationMs, ...result }, transfers);
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err?.message || "operation failed",
    });
  }
});
