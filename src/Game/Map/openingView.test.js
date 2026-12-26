/*! Open Historia — where the world map stands when a game opens: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Map/openingView.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFocusContext, resolvePolityBounds } from "../GameUI/eventFocus.js";
import { atOpening, OPENING_VIEW } from "./openingView.js";

const map = (lng, lat, zoom, moving = false) => ({ getCenter: () => ({ lng, lat }), getZoom: () => zoom, isMoving: () => moving });

test("the map is taken to his country only while it stands as it opened", () => {
  assert.equal(atOpening(map(OPENING_VIEW.longitude, OPENING_VIEW.latitude, OPENING_VIEW.zoom)), true);
  for (const moved of [map(2, 0, 3.5), map(0, 47, 3.5), map(0, 0, 5), map(0, 0, 3.5, true), null, {}]) assert.equal(atOpening(moved), false);
});

test("France is France, not its islands over the sea, however many regions they are cut into; and somebody's own name is no country", () => {
  const box = (west, south) => [[west, south], [west + 2, south + 2]], land = { paris: box(1, 48), lyon: box(4, 45), nantes: box(-2, 46), guiana: box(-54, 3), ...Object.fromEntries(Array.from({ length: 9 }, (_, at) => [`reunion-${at}`, [[55 + at / 20, -21], [55.05 + at / 20, -20.9]]])) };
  const context = buildFocusContext({ regions: Object.keys(land).map((id) => ({ id, country: "France" })), regionBounds: new Map(Object.entries(land)), world: {} });
  assert.deepEqual(resolvePolityBounds("France", context), [[-2, 45], [6, 50]]); assert.equal(resolvePolityBounds("Rowan Marsh", context), null);
});
