import test from "node:test";
import assert from "node:assert/strict";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { compressPdf } from "../lib/pdf/compress-core.js";

async function buildSamplePdf() {
  const pdf = await PDFDocument.create();
  pdf.setTitle("Original Title");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < 5; i++) {
    const page = pdf.addPage([612, 792]);
    page.drawText(`Hello world ${i}`, { x: 50, y: 750, size: 24, font });
  }
  return pdf.save();
}

test("compressPdf returns a valid PDF and size stats", async () => {
  const input = await buildSamplePdf();
  const out = await compressPdf(input, { level: "balanced" });
  assert.ok(out.bytes instanceof Uint8Array);
  assert.equal(out.bytesIn, input.byteLength);
  assert.equal(out.bytesOut, out.bytes.byteLength);
  // PDFs always start with "%PDF-".
  assert.equal(
    new TextDecoder().decode(out.bytes.slice(0, 5)),
    "%PDF-"
  );
});

test("aggressive mode strips title metadata", async () => {
  const input = await buildSamplePdf();
  const out = await compressPdf(input, { level: "aggressive" });
  const reloaded = await PDFDocument.load(out.bytes);
  assert.equal(reloaded.getTitle(), "");
});
