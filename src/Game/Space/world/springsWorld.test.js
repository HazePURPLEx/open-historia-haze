/*! Open Historia — tests of the world of hot springs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { NEAR, spotsOn } from "../../../runtime/space/age/spots.js";
import { SPRINGS, SPRINGS_LANDS } from "../../../runtime/space/age/springsWorld.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { placeAt } from "../../../runtime/space/places.js";
import { barsNow, worldLook } from "./worldLook.js";
import { typeOf } from "./worldTypes.js";

test("the world of hot springs is one of a kind, and is called so wherever it is named", () => {
  const world = placeAt(SPRINGS), bars = barsNow(world.bars); assert.equal(world.kind, "sea"); assert.match(world.says, /^Hot springs/); assert.equal(typeOf(world).name, "hot springs"); assert.ok(themeOf(SPRINGS).springs); assert.equal(worldLook(SPRINGS, bars).springs, true); assert.ok(!worldLook("p:alpha-centauri:4", bars).springs);
});
test("it has places of its own to come down on, the first one that its card names", () => {
  const spots = spotsOn(SPRINGS); assert.equal(spots.length, SPRINGS_LANDS.length); assert.equal(spots[0].name, placeAt(SPRINGS).lands); assert.equal(new Set(spots.map(({ id }) => id)).size, spots.length); assert.ok(spots.every(({ near, named, lat }) => NEAR.includes(near) && !named && Math.abs(lat) < 66));
});
test("its two maps are there", () => { for (const name of ["base", "heights"]) assert.ok(fs.statSync(new URL(`../../../../public/space/worlds/springs/${name}.webp`, import.meta.url)).size > 1e5); });
