/*! Open Historia — where a country lies: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { landOf } from "./landOf.js";

const box = (id, bakedOwner, west, south, east, north) => ({ id, country: bakedOwner, bakedOwner, bounds: [[west, south], [east, north]] });
const MAP = [box("a", "France", -2, 43, 3, 46), box("b", "France", 2, 46, 7, 50), box("c", "France", -54, 2, -51, 6), box("d", "Fiji", 177, -19, 181, -16), { id: "e", country: "Malta", bakedOwner: "Malta", lng: 14.4, lat: 35.9 }, box("f", "Spain", -9, 36, 3, 43)];
test("a country lies in one of its own regions, near the middle of its land", () => {
  const { lng, lat } = landOf({}, "France", MAP); assert.ok(lng > -2 && lng < 7 && lat > 43 && lat < 50); assert.deepEqual(landOf({}, "malta", MAP), { lng: 14.4, lat: 35.9 });
  assert.equal(landOf({}, "Fiji", MAP).lng, 179); assert.equal(landOf({}, "Atlantis", MAP), null); assert.equal(landOf({}, "", MAP), null); assert.equal(landOf({}, "France", []), null);
});
test("it lies where its land is now, not where it was at the start", () => {
  assert.deepEqual(landOf({ regionOwnershipOverrides: { a: "Spain", b: "Spain" } }, "France", MAP), { lng: -52.5, lat: 4 }); assert.deepEqual(landOf({ regionOwnershipOverrides: { f: "New Rome" } }, "New Rome", MAP), { lng: -3, lat: 39.5 });
});
