import { BRAND } from "../lib/brand";

/** Logo text: domain with the first dot and TLD highlighted */
export default function BrandWordmark({ className = "" }) {
  const dot = BRAND.domain.indexOf(".");
  const base = dot === -1 ? BRAND.domain : BRAND.domain.slice(0, dot);
  const rest = dot === -1 ? "" : BRAND.domain.slice(dot);
  return (
    <span className={`font-semibold tracking-tight ${className}`.trim()}>
      {base}
      {rest ? <span className="text-[var(--brand)]">{rest}</span> : null}
    </span>
  );
}
