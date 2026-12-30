/*! Open Historia — nobody lands in the sea of a people's home world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOME_LANDINGS } from "./homeLandings.js";
import { homeWorlds } from "./homes.js";
import { landsOn } from "./lands.js";
import { placeAt } from "../places.js";
import { createHeights } from "../../../Game/Space/open/height.js";
import { barsNow, worldLook } from "../../../Game/Space/world/worldLook.js";
import { madeMaps } from "../../../Game/Space/zoom/madeMaps.js";

const RAD = Math.PI / 180, way = ({ lng, lat }) => [Math.sin(lng * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), Math.cos(lng * RAD) * Math.cos(lat * RAD)], done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; };
test("each landing place that was moved is one of a home world, and stands where the list says", () => {
  const homes = new Set(homeWorlds()); assert.equal(Object.keys(HOME_LANDINGS["p:r165-3:3"]).length, landsOn("p:r165-3:3").length);
  for (const [place, moved] of Object.entries(HOME_LANDINGS)) { assert.ok(homes.has(place), place); for (const [id, [lng, lat]] of Object.entries(moved)) { const one = landsOn(place).find((each) => each.id === id); assert.ok(one, `${place} ${id}`); assert.deepEqual([one.lng, one.lat], [lng, lat]); } }
});
// (Their land once the people are met is worked out by the graphics card: scripts/space-age/home-landings/make.mjs says whether they are dry there.)
test("those at the Liss's home are dry before the Liss are met too", () => {
  const place = "p:r165-3:3", it = placeAt(place), { at, sea } = createHeights({ maps: done(madeMaps({ key: it.key, kind: it.kind })), look: worldLook(place, barsNow(it.bars)), radius: 6371e3 * Math.cbrt(it.heavy) });
  for (const one of landsOn(place)) { const { high, water } = at(...way(one), 2); assert.ok(high > Math.max(water, sea) + 3, one.id); }
});
test("no two landing places of one world are at the same spot", () => {
  for (const place of Object.keys(HOME_LANDINGS)) { const all = landsOn(place).map((one) => ({ id: one.id, at: way(one) })); for (const [n, one] of all.entries()) for (const two of all.slice(n + 1)) assert.ok(Math.hypot(...one.at.map((v, k) => v - two.at[k])) > 0.03, `${place} ${one.id} ${two.id}`); }
});
