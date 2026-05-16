"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Singleton worker hook. Each call returns a `run(op, payload, transfer?)`
 * that resolves with the worker's result. The worker itself is created
 * lazily and torn down on unmount.
 */
const ID_SEQ = { n: 0 };

export function useToolWorker() {
  const workerRef = useRef(null);

  const ensure = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    workerRef.current = new Worker(
      new URL("../workers/pdf-ops.worker.js", import.meta.url),
      { type: "module" }
    );
    return workerRef.current;
  }, []);

  const run = useCallback(
    (op, payload, transfer = []) => {
      const w = ensure();
      const id = ++ID_SEQ.n;
      return new Promise((resolve, reject) => {
        const onMsg = (e) => {
          if (e.data?.id !== id) return;
          w.removeEventListener("message", onMsg);
          if (!e.data.ok) reject(new Error(e.data.error || "worker error"));
          else resolve(e.data);
        };
        w.addEventListener("message", onMsg);
        w.postMessage({ id, op, payload }, transfer);
      });
    },
    [ensure]
  );

  useEffect(() => {
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, []);

  return run;
}
