/*! Open Historia — worker-safe polity geometry regression tests © 2026 Open Historia contributors, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";

import { aggregatePolityGeometry, aggregatePolityGeometryForOwners } from "./polityGeometry.js";

const region = (id, owner, x) => ({
  type: "Feature",
  properties: { id, owner, GID_0: owner.slice(0, 3).toUpperCase() },
  geometry: { type: "Polygon", coordinates: [[[x, 0], [x + 1, 0], [x + 1, 1], [x, 1], [x, 0]]] },
});

test("label geometry aggregation groups canonical ownership without polygon union", () => {
  const source = { type: "FeatureCollection", features: [region("a", "Alpha", 0), region("b", "Beta", 1)] };
  const result = aggregatePolityGeometry(source, { b: "Alpha" });
  assert.equal(result.features.length, 1);
  assert.equal(result.features[0].properties.owner, "Alpha");
  assert.equal(result.features[0].properties.regionCount, 2);
  assert.equal(result.features[0].properties.polygonCount, 2);
  assert.equal(result.features[0].properties.vertexCount, 10);
  assert.equal(result.features[0].geometry.coordinates.length, 2);
});

test("affected-owner aggregation ignores unrelated polity geometry", () => {
  const source = { type: "FeatureCollection", features: [region("a", "Alpha", 0), region("b", "Beta", 1), region("c", "Gamma", 2)] };
  const result = aggregatePolityGeometryForOwners(source, { b: "Alpha" }, ["Alpha"]);
  assert.deepEqual(result.features.map((feature) => feature.properties.owner), ["Alpha"]);
  assert.equal(result.features[0].properties.regionCount, 2);
});

test("a country's home is its own land, however many regions its islands are cut into (B-338)", () => {
  const of = (gid0, owner, count) => Array.from({ length: count }, (_, i) => {
    const one = region(`${gid0}.${i}`, owner, i);
    return { ...one, properties: { id: `${gid0}.${i}`, owner, gid0 } };
  });
  const home = (...regions) => aggregatePolityGeometry({ features: regions.flat() }).features[0].properties.gadm0;
  assert.deepEqual(home(of("MYT", "France", 5), of("FRA", "France", 2), of("REU", "France", 3)), ["FRA", "MYT", "REU"]);
  assert.deepEqual(home(of("PRI", "United States", 4), of("USA", "United States", 3)), ["USA", "PRI"]);
  // A country the stock map has none of is at home where it holds the most, as before.
  assert.deepEqual(home(of("DEU", "Prussia", 1), of("POL", "Prussia", 3)), ["POL", "DEU"]);
});
