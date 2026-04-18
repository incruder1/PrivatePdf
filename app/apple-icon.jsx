import { ImageResponse } from "next/og";
import { DocZipMark } from "./lib/og-mark";

export const runtime = "edge";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<DocZipMark size={180} />, {
    ...size,
    headers: { "Cache-Control": "public, max-age=604800, s-maxage=604800" },
  });
}
