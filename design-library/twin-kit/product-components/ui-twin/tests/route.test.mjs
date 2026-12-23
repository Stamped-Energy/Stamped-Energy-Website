import assert from "node:assert/strict";
import test from "node:test";
import { hashFor, parseHash } from "../src/route.js";

test("an empty hash opens the company plant", () => {
  assert.deepEqual(parseHash(""), { area: "plant", scope: "company", item: "" });
  assert.deepEqual(parseHash("#"), { area: "plant", scope: "company", item: "" });
});

test("unknown area and scope fall back to the company plant", () => {
  assert.deepEqual(parseHash("#/nope/nope"), { area: "plant", scope: "company", item: "" });
});

test("a study link keeps its area, scope and item", () => {
  const route = { area: "studies", scope: "plant-2", item: "feasibility" };
  assert.equal(hashFor(route), "#/studies/plant-2/feasibility");
  assert.deepEqual(parseHash(hashFor(route)), route);
});

test("every decided area round-trips", () => {
  for (const area of ["plant", "studies", "ledger", "data"]) {
    assert.equal(parseHash(hashFor({ area, scope: "line-a" })).area, area);
  }
});
