"use client";

import { useCallback, useRef, useState } from "react";
import { Icon } from "./Icons";

export default function DropZone({
  accept = "application/pdf",
  multiple = false,
  onFiles,
  hint = "Drop a PDF or click to choose",
}) {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);

  const handleFiles = useCallback(
    (fileList) => {
      const arr = Array.from(fileList || []);
      if (!arr.length) return;
      onFiles?.(multiple ? arr : [arr[0]]);
    },
    [multiple, onFiles]
  );

  return (
    <label
      htmlFor="dropzone-input"
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-10 text-center transition ${
        over
          ? "border-[var(--brand)] bg-[color-mix(in_oklab,var(--brand)_8%,transparent)]"
          : "border-[var(--border-strong)] bg-[var(--surface-2)] hover:border-[var(--brand)]"
      }`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--brand)_14%,transparent)] text-[var(--brand)]">
        {Icon.drop("h-6 w-6")}
      </span>
      <div className="text-sm font-medium">{hint}</div>
      <div className="text-xs text-[var(--muted-2)]">
        Files never leave your browser.
      </div>
      <input
        id="dropzone-input"
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </label>
  );
}
