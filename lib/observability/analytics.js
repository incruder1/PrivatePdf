/**
 * Privacy-respecting event helper. Server-side it writes to the usage_events
 * table; client-side it POSTs to /api/usage. We never collect file bytes,
 * only counts, durations and tool names.
 */
import { recordUsageEvent } from "../db/index.js";

export async function trackServerEvent({
  event,
  userId,
  anonId,
  tool,
  bytesIn,
  bytesOut,
  durationMs,
  meta,
}) {
  await recordUsageEvent({
    event,
    userId,
    anonId,
    tool,
    bytesIn,
    bytesOut,
    durationMs,
    meta,
  });
}
