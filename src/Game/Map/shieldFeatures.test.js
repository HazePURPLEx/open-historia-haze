/*! Open Historia — where a Divine Shield was struck, as the map draws it: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { FLASH_SECONDS, shieldEdgeFeatures, shieldHitFeatures, shieldRegionFilter } from "./shieldFeatures.js";

const target = { record: { brief: { shield: { side: 0, hits: [[-118.1, 34.2, 9], [-118.3, 34.5, 1]] } } } };

test("each place struck is a point that flashes in its own time, the most struck the most often", () => {
  const at = (seconds) => shieldHitFeatures([target], seconds).features.map((feature) => feature.properties.flash);
  const frames = Array.from({ length: 60 }, (_, step) => at((step * FLASH_SECONDS) / 10));
  // Every flash value is between 0 and 1, and the two are not in step.
  assert.ok(frames.flat().every((value) => value >= 0 && value <= 1));
  assert.ok(frames.some(([a, b]) => a !== b));
  // The most struck starts a flash more often than the least.
  const starts = (index) => frames.filter((frame, step) => step > 0 && frame[index] < frames[step - 1][index]).length;
  assert.ok(starts(0) > starts(1), `${starts(0)} against ${starts(1)}`);
});

test("standing still, each place is marked; nothing struck, nothing drawn", () => {
  const still = shieldHitFeatures([target], null);
  assert.equal(still.features.length, 2);
  assert.deepEqual(still.features[0].geometry.coordinates, [-118.1, 34.2]);
  assert.equal(shieldHitFeatures([{ record: { brief: {} } }], 3).features.length, 0);
});

test("the battlefields' stretches of shield are lines to light", () => {
  const edged = { record: { brief: { shield: { side: 0, hits: [], edge: [[[26, 51], [26, 52]], [[26, 53]]] } } } };
  const lines = shieldEdgeFeatures([edged, target]);
  assert.equal(lines.features.length, 1);
  assert.deepEqual(lines.features[0].geometry.coordinates, [[[26, 51], [26, 52]]]);
  assert.equal(shieldEdgeFeatures([target]).features.length, 0);
});

test("the shield lights the regions its country holds, those it was drawn with and those it took, and not those it lost", () => {
  const filter = shieldRegionFilter(["New Republica"], { 3309: "New Republica", 3310: "New Republica", 3311: "Celestial Republic" });
  assert.deepEqual(filter, ["all",
    ["!", ["in", ["to-string", ["get", "id"]], ["literal", ["3311"]]]],
    ["any", ["in", ["get", "owner"], ["literal", ["New Republica"]]], ["in", ["to-string", ["get", "id"]], ["literal", ["3309", "3310"]]]]]);
});
