/*! Open Historia — tests of the world of rose salt lakes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { ROSE, ROSE_LANDS } from "../../../runtime/space/age/roseWorld.js";
import { NEAR, spotsOn } from "../../../runtime/space/age/spots.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { placeAt } from "../../../runtime/space/places.js";
import { ownGround } from "../open/ownGround.js";
import { barsNow, worldLook } from "./worldLook.js";
import { typeOf } from "./worldTypes.js";

test("the world of rose salt lakes is one of a kind, and is called so wherever it is named", () => {
  const world = placeAt(ROSE), bars = barsNow(world.bars); assert.equal(world.kind, "sea"); assert.equal(typeOf(world).name, "rose salt lakes"); assert.ok(themeOf(ROSE).brine); assert.equal(worldLook(ROSE, bars).brine, true); assert.equal(ownGround(themeOf(ROSE)).key, "brine"); assert.ok(!worldLook("p:alpha-centauri:4", bars).brine);
});
test("it has places of its own to come down on, the first one that its card names", () => {
  const spots = spotsOn(ROSE); assert.equal(spots.length, ROSE_LANDS.length); assert.equal(spots[0].name, placeAt(ROSE).lands); assert.equal(new Set(spots.map(({ id }) => id)).size, spots.length); assert.ok(spots.every(({ near, named, lat }) => NEAR.includes(near) && !named && Math.abs(lat) < 76));
});
test("its two maps are there", () => { for (const name of ["base", "heights"]) assert.ok(fs.statSync(new URL(`../../../../public/space/worlds/rose/${name}.webp`, import.meta.url)).size > 1e5); });
