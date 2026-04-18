import { ImageResponse } from "next/og";
import { brandTitle } from "./lib/brand";
import { DocZipOgCard } from "./lib/og-mark";

export const runtime = "edge";

export const alt = brandTitle("PDF tools that never see your files");
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** X (Twitter) prefers `twitter:image` — same art as Open Graph */
export default function TwitterImage() {
  return new ImageResponse(<DocZipOgCard />, {
    ...size,
    headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" },
  });
}
