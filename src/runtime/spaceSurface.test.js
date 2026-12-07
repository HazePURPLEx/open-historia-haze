/*! Open Historia — where a base stands on the Moon or Mars: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/spaceSurface.test.js

import test from "node:test";
import assert from "node:assert/strict";

import { normalizeSurfacePlace, surfacePlaceOf } from "./spaceSurface.js";
import { normalizeMarkerEntry } from "./gameState.js";

const base = (id, kind, extra = {}) => ({ id, name: id, kind, family: "space", lng: -118, lat: 34, ...extra });

test("a base on the Moon stands toward the south pole, on Mars nearer the equator, the same place each time", () => {
  for (const id of ["Selene", "Artemis", "Shackleton One", "x"]) {
    const moon = surfacePlaceOf(base(id, "moon base"));
    assert.ok(moon.lat <= -62 && moon.lat >= -76, `${id} ${moon.lat}`);
    assert.ok(moon.lng >= -180 && moon.lng <= 180);
    assert.deepEqual(surfacePlaceOf(base(id, "moon base")), moon);
    const mars = surfacePlaceOf(base(id, "mars base"));
    assert.ok(Math.abs(mars.lat) <= 40);
  }
  assert.equal(surfacePlaceOf(base("Sat", "satellite")), null, "a satellite stands nowhere");
  assert.equal(surfacePlaceOf({ id: "b", name: "b", kind: "military base", lng: 1, lat: 1 }), null);
});

test("its own place, when it has one, comes first, and it is kept across a save", () => {
  const own = base("Selene", "moon base", { surface: { lng: 30, lat: -89.5 } });
  assert.deepEqual(surfacePlaceOf(own), { lng: 30, lat: -89.5 });
  assert.deepEqual(normalizeMarkerEntry(own).surface, { lng: 30, lat: -89.5 });
  assert.equal("surface" in normalizeMarkerEntry(base("Selene", "moon base")), false, "none said, none kept");
  assert.deepEqual(normalizeSurfacePlace({ lng: 190, lat: 10 }), { lng: -170, lat: 10 });
  assert.equal(normalizeSurfacePlace({ lng: 0, lat: 95 }), null);
});
