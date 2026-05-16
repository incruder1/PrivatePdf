"use client";

import { useEffect, useMemo } from "react";
import { Icon } from "./Icons";
import { track } from "../../lib/observability/client.js";

export default function DownloadButton({ bytes, name, tool }) {
  const url = useMemo(() => {
    if (!bytes) return null;
    const blob = new Blob([bytes], { type: "application/pdf" });
    return URL.createObjectURL(blob);
  }, [bytes]);

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  if (!url) return null;

  return (
    <a
      href={url}
      download={name}
      className="btn-brand inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold"
      onClick={() => track("tool_download", { tool })}
    >
      Download {name}
      {Icon.arrow("h-4 w-4")}
    </a>
  );
}
