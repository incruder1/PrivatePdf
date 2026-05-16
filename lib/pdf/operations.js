/**
 * Pure PDF operations. Worker-friendly (no DOM, no fetch).
 * Each function returns `{ bytes, ...stats }`.
 */
import {
  PDFDocument,
  StandardFonts,
  rgb,
  degrees,
} from "pdf-lib";

export async function merge(inputs) {
  const out = await PDFDocument.create();
  let totalIn = 0;
  for (const input of inputs) {
    const u8 = input instanceof Uint8Array ? input : new Uint8Array(input);
    totalIn += u8.byteLength;
    const src = await PDFDocument.load(u8);
    const pages = await out.copyPages(src, src.getPageIndices());
    for (const p of pages) out.addPage(p);
  }
  const bytes = await out.save({ useObjectStreams: true });
  return { bytes, bytesIn: totalIn, bytesOut: bytes.byteLength, pageCount: out.getPageCount() };
}

export async function split(input, ranges) {
  const u8 = input instanceof Uint8Array ? input : new Uint8Array(input);
  const src = await PDFDocument.load(u8);
  const totalPages = src.getPageCount();
  const parsed = parseRanges(ranges, totalPages);
  if (!parsed.length) throw new Error("No valid pages selected.");

  const results = [];
  for (const range of parsed) {
    const out = await PDFDocument.create();
    const pages = await out.copyPages(src, range.indices);
    for (const p of pages) out.addPage(p);
    const bytes = await out.save({ useObjectStreams: true });
    results.push({
      label: range.label,
      bytes,
      bytesOut: bytes.byteLength,
      pageCount: range.indices.length,
    });
  }
  return { parts: results, bytesIn: u8.byteLength };
}

export async function rotate(input, { angle = 90, pages = "all" } = {}) {
  const u8 = input instanceof Uint8Array ? input : new Uint8Array(input);
  const pdf = await PDFDocument.load(u8);
  const total = pdf.getPageCount();
  const indices =
    pages === "all"
      ? Array.from({ length: total }, (_, i) => i)
      : parseRanges(pages, total).flatMap((r) => r.indices);
  for (const i of indices) {
    const p = pdf.getPage(i);
    const current = p.getRotation().angle || 0;
    p.setRotation(degrees((current + angle) % 360));
  }
  const bytes = await pdf.save({ useObjectStreams: true });
  return { bytes, bytesIn: u8.byteLength, bytesOut: bytes.byteLength };
}

export async function watermark(
  input,
  { text = "CONFIDENTIAL", opacity = 0.18, fontSize = 56, color = [0.45, 0.45, 0.45] } = {}
) {
  const u8 = input instanceof Uint8Array ? input : new Uint8Array(input);
  const pdf = await PDFDocument.load(u8);
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  const [r, g, b] = color;
  for (const page of pdf.getPages()) {
    const { width, height } = page.getSize();
    const tw = font.widthOfTextAtSize(text, fontSize);
    page.drawText(text, {
      x: width / 2 - tw / 2,
      y: height / 2,
      size: fontSize,
      font,
      color: rgb(r, g, b),
      opacity,
      rotate: degrees(35),
    });
  }
  const bytes = await pdf.save({ useObjectStreams: true });
  return { bytes, bytesIn: u8.byteLength, bytesOut: bytes.byteLength };
}

export async function imagesToPdf(images, { pageSize = "A4" } = {}) {
  const out = await PDFDocument.create();
  let totalIn = 0;
  for (const img of images) {
    const u8 = img.bytes instanceof Uint8Array ? img.bytes : new Uint8Array(img.bytes);
    totalIn += u8.byteLength;
    const isPng = img.mime === "image/png" || img.name?.toLowerCase().endsWith(".png");
    const embedded = isPng ? await out.embedPng(u8) : await out.embedJpg(u8);
    const dims = pageDims(pageSize);
    const page = out.addPage([dims.w, dims.h]);
    const fit = scaleToFit(embedded.width, embedded.height, dims.w - 36, dims.h - 36);
    page.drawImage(embedded, {
      x: (dims.w - fit.w) / 2,
      y: (dims.h - fit.h) / 2,
      width: fit.w,
      height: fit.h,
    });
  }
  const bytes = await out.save({ useObjectStreams: true });
  return {
    bytes,
    bytesIn: totalIn,
    bytesOut: bytes.byteLength,
    pageCount: out.getPageCount(),
  };
}

function pageDims(name) {
  switch (name) {
    case "Letter":
      return { w: 612, h: 792 };
    case "Legal":
      return { w: 612, h: 1008 };
    case "A4":
    default:
      return { w: 595, h: 842 };
  }
}

function scaleToFit(w, h, maxW, maxH) {
  const r = Math.min(maxW / w, maxH / h);
  return { w: w * r, h: h * r };
}

/**
 * "1-3, 5, 8-10" → [{label, indices: number[]}].
 * Pages are 1-indexed in user input, 0-indexed in the result.
 */
export function parseRanges(spec, totalPages) {
  if (!spec || spec === "all") {
    return [
      {
        label: `1-${totalPages}`,
        indices: Array.from({ length: totalPages }, (_, i) => i),
      },
    ];
  }
  const parts = String(spec)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return parts
    .map((part) => {
      const m = part.match(/^(\d+)\s*(?:-\s*(\d+))?$/);
      if (!m) return null;
      const start = Math.max(1, Math.min(totalPages, parseInt(m[1], 10)));
      const end = m[2]
        ? Math.max(start, Math.min(totalPages, parseInt(m[2], 10)))
        : start;
      const indices = [];
      for (let i = start; i <= end; i++) indices.push(i - 1);
      return { label: start === end ? `${start}` : `${start}-${end}`, indices };
    })
    .filter(Boolean);
}
