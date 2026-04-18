import { ImageResponse } from "next/og";
import { brandTitle } from "./lib/brand";
import { DocZipOgCard } from "./lib/og-mark";

export const runtime = "edge";

export const alt = brandTitle("PDF tools that never see your files");
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(<DocZipOgCard />, {
    ...size,
    // Helps X / Slack / LinkedIn pick a stable URL on your domain
    headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" },
  });
}
