/**
 * Next.js instrumentation hook. Runs once per server lifecycle.
 * We use it to wire the runtime exception bridge through to our observability
 * shim so route handler bugs surface in the same place as page errors.
 */
import { captureException } from "./lib/observability/error.js";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    process.on("unhandledRejection", (err) => {
      captureException(err, { kind: "unhandledRejection" });
    });
    process.on("uncaughtException", (err) => {
      captureException(err, { kind: "uncaughtException" });
    });
  }
}

export async function onRequestError(err, request, context) {
  captureException(err, {
    kind: "request",
    path: request?.path,
    method: request?.method,
    routerKind: context?.routerKind,
    routePath: context?.routePath,
  });
}
