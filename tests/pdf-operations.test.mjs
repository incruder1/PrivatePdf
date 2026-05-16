import test from "node:test";
import assert from "node:assert/strict";
import { parseRanges } from "../lib/pdf/operations.js";

test("parseRanges handles 'all'", () => {
  const r = parseRanges("all", 5);
  assert.equal(r.length, 1);
  assert.deepEqual(r[0].indices, [0, 1, 2, 3, 4]);
});

test("parseRanges handles single page", () => {
  const r = parseRanges("3", 10);
  assert.deepEqual(r[0].indices, [2]);
  assert.equal(r[0].label, "3");
});

test("parseRanges handles multi-range", () => {
  const r = parseRanges("1-3, 5, 8-10", 12);
  assert.equal(r.length, 3);
  assert.deepEqual(r[0].indices, [0, 1, 2]);
  assert.deepEqual(r[1].indices, [4]);
  assert.deepEqual(r[2].indices, [7, 8, 9]);
});

test("parseRanges clamps to total pages", () => {
  const r = parseRanges("1-99", 5);
  assert.deepEqual(r[0].indices, [0, 1, 2, 3, 4]);
});

test("parseRanges drops invalid tokens", () => {
  const r = parseRanges("oops, 2", 5);
  assert.equal(r.length, 1);
  assert.deepEqual(r[0].indices, [1]);
});
