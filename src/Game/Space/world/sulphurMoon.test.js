/*! Open Historia — tests of the moon of sulphur © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { NEAR, spotsOn } from "../../../runtime/space/age/spots.js";
import { SULPHUR, SULPHUR_LANDS } from "../../../runtime/space/age/sulphurMoon.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { placeAt } from "../../../runtime/space/places.js";
import { ownGround } from "../open/ownGround.js";
import { barsNow, worldLook } from "./worldLook.js";
import { typeOf } from "./worldTypes.js";

test("the moon under the violet storm is of sulphur for as long as it has no air", () => {
  const world = placeAt(SULPHUR), bars = barsNow(world.bars); assert.equal(world.kind, "giant"); assert.equal(typeOf(world).moon, "sulphur"); assert.ok(themeOf(SULPHUR, bars).sulphur); assert.equal(worldLook(SULPHUR, bars).sulphur, true); assert.equal(ownGround(themeOf(SULPHUR, bars)).key, "sulphur");
  assert.equal(themeOf(SULPHUR, { ...bars, air: 0.4 }), null); assert.ok(!worldLook(SULPHUR, { ...bars, air: 0.4 }).sulphur); assert.ok(!worldLook("p:barnards-star:5", bars).sulphur);
});
test("it has places of its own to come down on", () => {
  const spots = spotsOn(SULPHUR); assert.equal(spots.length, SULPHUR_LANDS.length); assert.equal(new Set(spots.map(({ id }) => id)).size, spots.length); assert.ok(spots.every(({ near, named, lat }) => NEAR.includes(near) && !named && Math.abs(lat) < 66));
});
test("its two maps are there", () => { for (const name of ["base", "heights"]) assert.ok(fs.statSync(new URL(`../../../../public/space/worlds/sulphur/${name}.webp`, import.meta.url)).size > 1e5); });
