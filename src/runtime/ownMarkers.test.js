import assert from "node:assert/strict";
import test from "node:test";
import { normalizeWorldState } from "./gameState.js";
import { markersKept, markersOf, withMarker, withoutMarker } from "./ownMarkers.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";

const ONE = { id: "m1", name: "Good coffee", colour: "green", lng: -0.05, lat: 51.54 };

test("a marker is put on the map, changed where it is, and taken off", () => {
  const { world } = withMarker({}, ONE);
  assert.deepEqual(markersOf(world), [ONE]);
  const changed = withMarker(withMarker(world, { ...ONE, id: "m2", name: "Safe house" }).world, { ...ONE, name: "Bad coffee", colour: "red" }).world;
  assert.deepEqual(markersOf(changed).map(({ id, name, colour }) => [id, name, colour]), [["m1", "Bad coffee", "red"], ["m2", "Safe house", "green"]]);
  const none = withoutMarker(withoutMarker(changed, "m1").world, "m2").world;
  assert.ok(!("ownMarkers" in none), "a world without any is as it was before there were any");
});
test("one without a name or a place isn't put, and says so", () => {
  assert.ok(withMarker({}, { ...ONE, name: "  " }).problem); assert.ok(withMarker({}, { ...ONE, lng: undefined }).problem);
  assert.deepEqual(markersKept([{ ...ONE, colour: "purple" }])[0].colour, "gold");
});
test("they are kept in the save, and a change to them can be taken back", () => {
  const { world } = withMarker(normalizeWorldState({}), ONE);
  assert.deepEqual(normalizeWorldState(world).ownMarkers, [ONE]);
  const told = withRecordChange(normalizeWorldState({}), world, { id: "c1", source: "You (The map)", date: "2016-04-07", round: 1, player: "Robin Vale" });
  assert.match(JSON.stringify(told.recordChanges[0].notes ?? told.recordChanges[0]), /Marker put on the map: Good coffee/);
  assert.deepEqual(markersOf(undoRecordChange(told, "c1").world), []);
});
