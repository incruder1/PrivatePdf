/**
 * Shared visual for OG / Twitter / favicon ImageResponse routes.
 * Inline styles only — required by next/og.
 */
import { BRAND } from "./brand";

const TEAL = "#1DB88A";
const BG = "#0a0a0b";
const FG = "#f8fafc";

/** 32×32 or 180×180 favicon / touch icon */
export function DocZipMark({ size }) {
  const r = Math.round(size * 0.28);
  const pad = Math.round(size * 0.16);
  const fs = Math.round(size * 0.38);
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: TEAL,
        borderRadius: r,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: Math.max(1, Math.round(size * 0.02)),
          paddingLeft: pad,
          paddingRight: pad,
          color: FG,
          fontSize: fs,
          fontWeight: 800,
          fontFamily:
            'ui-sans-serif, system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          letterSpacing: -0.05 * fs,
        }}
      >
        <span>D</span>
        <span style={{ fontSize: Math.round(fs * 0.72), opacity: 0.95 }}>z</span>
      </div>
    </div>
  );
}

/** 1200×630 social preview card */
export function DocZipOgCard() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 72,
        background: `linear-gradient(155deg, ${BG} 0%, #111827 42%, #064e3b 100%)`,
        fontFamily:
          'ui-sans-serif, system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      }}
    >
      <div
        style={{
          fontSize: 96,
          fontWeight: 800,
          color: FG,
          letterSpacing: -4,
          lineHeight: 1.05,
        }}
      >
        {BRAND.name}
      </div>
      <div
        style={{
          fontSize: 52,
          fontWeight: 700,
          color: TEAL,
          marginTop: 16,
          letterSpacing: -1,
        }}
      >
        {BRAND.domain}
      </div>
      <div
        style={{
          fontSize: 34,
          fontWeight: 500,
          color: "#94a3b8",
          marginTop: 36,
          maxWidth: 900,
          lineHeight: 1.35,
        }}
      >
        PDF tools in your browser — zero uploads. Your files stay yours.
      </div>
    </div>
  );
}
