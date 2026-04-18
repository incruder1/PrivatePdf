import { ImageResponse } from "next/og";
import { DocZipMark } from "./lib/og-mark";

export const runtime = "edge";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** Raster favicon — many social crawlers ignore SVG; PNG is reliable. */
export default function Icon() {
  return new ImageResponse(<DocZipMark size={32} />, {
    ...size,
    headers: { "Cache-Control": "public, max-age=604800, s-maxage=604800" },
  });
}
