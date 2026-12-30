/*! Open Historia — nobody lands in the sea of a people's home world or of an eye world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOME_LANDINGS } from "./homeLandings.js";
import { homeWorlds } from "./homes.js";
import { isFar, starOf } from "./stars.js";
import { landsOn, standsAt, whereNow } from "./lands.js";
import { shipAt } from "./pilot.js";
import { placeAt } from "../places.js";
import { createHeights } from "../../../Game/Space/open/height.js";
import { barsNow, worldLook } from "../../../Game/Space/world/worldLook.js";
import { typeOf } from "../../../Game/Space/world/worldTypes.js";
import { madeMaps } from "../../../Game/Space/zoom/madeMaps.js";

const EYE = 1, RAD = Math.PI / 180, way = ({ lng, lat }) => [Math.sin(lng * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), Math.cos(lng * RAD) * Math.cos(lat * RAD)], done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; };
test("each landing place that was moved is one of a home world, an eye world or a world close to the Sun, and stands where the list says", () => {
  const homes = new Set(homeWorlds()); assert.equal(Object.keys(HOME_LANDINGS["p:r165-3:3"]).length, landsOn("p:r165-3:3").length);
  for (const [place, moved] of Object.entries(HOME_LANDINGS)) { assert.ok(homes.has(place) || typeOf(placeAt(place)).odd === EYE || !isFar(starOf(place)), place); for (const [id, [lng, lat]] of Object.entries(moved)) { const one = landsOn(place).find((each) => each.id === id); assert.ok(one, `${place} ${id}`); assert.deepEqual([one.lng, one.lat], [lng, lat]); } }
});
// (Their land once the people are met is worked out by the graphics card: scripts/space-age/home-landings/make.mjs says whether they are dry there.)
test("those at the Liss's home are dry before the Liss are met too", () => {
  const place = "p:r165-3:3", it = placeAt(place), { at, sea } = createHeights({ maps: done(madeMaps({ key: it.key, kind: it.kind })), look: worldLook(place, barsNow(it.bars)), radius: 6371e3 * Math.cbrt(it.heavy) });
  for (const one of landsOn(place)) { const { high, water } = at(...way(one), 2); assert.ok(high > Math.max(water, sea) + 3, one.id); }
});
test("no two landing places of one world are at the same spot", () => {
  for (const place of Object.keys(HOME_LANDINGS)) { const all = landsOn(place).map((one) => ({ id: one.id, at: way(one) })); for (const [n, one] of all.entries()) for (const two of all.slice(n + 1)) assert.ok(Math.hypot(...one.at.map((v, k) => v - two.at[k])) > 0.03, `${place} ${one.id} ${two.id}`); }
});
test("a colony and a ship kept from before stand where the landing place is now, and nobody else is moved", () => {
  const place = "p:r165-3:3", day = "2070-01-01", ship = (at) => shipAt({ hisSpace: { on: day, age: { on: day, him: { at: place, since: day, left: day, due: day, there: true }, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: day }], flies: "own-1", at: { place, landed: true, turn: 0, ...at } } } } }, day);
  for (const land of landsOn(place)) {
    const { id, was: [lng, lat] } = land, off = (at) => Math.hypot((at.lng - land.lng) * Math.cos(land.lat * RAD), at.lat - land.lat) * 111; assert.ok(off({ lng, lat }) > 50, id);
    for (const one of [{ place, land: id, spot: { lng, lat } }, { place, spot: { lng, lat } }, { place, land: id }]) { const at = standsAt(one); assert.equal(at.land.id, id); assert.ok(off(at) < 0.001, id); }
    const at = ship({ lng: lng + 0.002, lat: lat + 0.003 }); assert.ok(off(at) > 0.3 && off(at) < 0.45 && at.landed, id);
  }
  assert.deepEqual(whereNow(place, { lng: 10, lat: 5 }), { lng: 10, lat: 5 }); assert.deepEqual(whereNow("mars", { lng: 10, lat: 5 }), { lng: 10, lat: 5 }); assert.equal(whereNow(place, null), null);
});
// (With the fields left out that are raised at each landing place among hills in steps: under them lay the sea.)
test("the landing places among the stepped hills lie on land without their fields, but for the first, which has a bay of its own", () => {
  const place = "p:r110-1:4", moved = Object.keys(HOME_LANDINGS[place]), all = landsOn(place); assert.equal(moved.length, 14); assert.ok(!moved.includes(all[0].id)); for (const one of all.filter(({ id }) => moved.includes(id))) assert.ok(one.was, one.id);
});
