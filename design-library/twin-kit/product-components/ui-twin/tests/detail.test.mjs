import assert from "node:assert/strict";
import test from "node:test";
import { lodFor, typeLabel } from "../src/detail.js";

test("a fitted floor hides machine detail", () => {
  assert.equal(lodFor(1), "far");
  assert.equal(lodFor(1.19), "far");
});

test("zooming in reveals codes, then the finest marks", () => {
  assert.equal(lodFor(1.2), "mid");
  assert.equal(lodFor(2.19), "mid");
  assert.equal(lodFor(2.2), "near");
});

test("a kit type reads as a label", () => {
  assert.equal(typeLabel("batch-furnace"), "Batch furnace");
});
