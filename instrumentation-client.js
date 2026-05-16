/**
 * Client-side instrumentation. Wires the global error / unhandled-rejection
 * handlers to our analytics endpoint so we capture issues even in tools we
 * haven't explicitly wrapped.
 */
import { reportClientError } from "./lib/observability/client.js";

if (typeof window !== "undefined") {
  window.addEventListener("error", (e) => {
    reportClientError(e.error || new Error(e.message), {
      filename: e.filename,
      lineno: e.lineno,
      colno: e.colno,
    });
  });
  window.addEventListener("unhandledrejection", (e) => {
    reportClientError(e.reason || new Error("unhandledrejection"), {
      kind: "unhandledrejection",
    });
  });
}
