/*! Open Historia — tests of the layered tableland and its canyons © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { HURN_HOME } from "../../../runtime/space/age/hurnHome.js";
import { GREAT_HOMES } from "../../../runtime/space/age/homes.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { canyoned, layered, LAYERS } from "./canyons.js";
import { ripple } from "./height.js";

const RADIUS = 3789000, { canyons } = themeOf(HURN_HOME), at = (lng, lat, east = 0, north = 0) => { const b = lat + north / RADIUS, a = lng + east / (RADIUS * Math.cos(lat)); return { ...canyoned(ripple, Math.sin(a) * Math.cos(b) * RADIUS, Math.sin(b) * RADIUS, Math.cos(a) * Math.cos(b) * RADIUS, 1000, 1000, 1.3, canyons) }; };
const spots = Array.from({ length: 60 }, (_, n) => [n * 2.39996, Math.asin(-0.9 + (1.8 * (n + 0.5)) / 60)]);

test("the row is the Hurn's own world, and only once its air is drawn as their home's", () => {
  assert.equal(GREAT_HOMES[HURN_HOME].people, "hurn"); assert.equal(themeOf(HURN_HOME, { air: 0.14, warmth: 0.55 }).key, "canyons"); assert.equal(themeOf(HURN_HOME, { air: 0.06, warmth: 0.68 }), null);
});
test("the layers never fall back on themselves, and level ground stays level", () => {
  const all = LAYERS.reduce((sum, [thick]) => sum + thick, 0); let last = layered(-all); for (let h = -all + 0.5; h < all * 2; h += 0.5) { const now = layered(h); assert.ok(now >= last - 1e-9 && now - last < 3, `${h}`); assert.ok(Math.abs(now - h) < 40); last = now; }
});
test("wherever he comes down there is level ground within a kilometre and a half", () => {
  for (const [lng, lat] of spots) {
    let found = false; for (let n = 0; n < 400 && !found; n += 1) { const r = 75 * Math.sqrt(n), a = n * 2.39996, east = Math.cos(a) * r, north = Math.sin(a) * r, h = at(lng, lat, east, north).high; found = [[16, 0], [-16, 0], [0, 16], [0, -16]].every(([x, z]) => Math.abs(at(lng, lat, east + x, north + z).high - h) < 1.2); } assert.ok(found, `${lng} ${lat}`);
  }
});
test("there are canyons everywhere, with floors far below the land", () => {
  const floors = spots.filter(([lng, lat]) => { for (let n = 0; n < 500; n += 1) { const r = 180 * Math.sqrt(n), a = n * 2.39996, one = at(lng, lat, Math.cos(a) * r, Math.sin(a) * r); if (one.floor > 0.95 && one.high < 800) return true; } return false; }); assert.equal(floors.length, spots.length);
});
