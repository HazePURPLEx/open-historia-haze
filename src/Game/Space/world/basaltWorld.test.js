/*! Open Historia — tests of the world of black columns © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { BASALT, BASALT_LANDS } from "../../../runtime/space/age/basaltWorld.js";
import { NEAR, spotsOn } from "../../../runtime/space/age/spots.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { placeAt } from "../../../runtime/space/places.js";
import { ownGround } from "../open/ownGround.js";
import { heavensOf } from "../walk/heavens.js";
import { barsNow, worldLook } from "./worldLook.js";
import { typeOf } from "./worldTypes.js";

test("the world of black columns is still one of two worlds, and one of a kind", () => {
  const world = placeAt(BASALT), bars = barsNow(world.bars); assert.equal(world.kind, "sea"); assert.ok(typeOf(world).twin); assert.ok(themeOf(BASALT).columns); assert.equal(worldLook(BASALT, bars).columns, true); assert.equal(ownGround(themeOf(BASALT)).key, "columns"); assert.ok(!worldLook("p:alpha-centauri:4", bars).columns);
});
test("the other of the two stands in its sky, beside two suns", () => { const { suns, bodies } = heavensOf(BASALT, barsNow(placeAt(BASALT).bars)); assert.equal(suns.length, 2); assert.equal(bodies.length, 1); assert.match(bodies[0].picture, /twin/); });
test("it has places of its own to come down on, the first one that its card names", () => {
  const spots = spotsOn(BASALT); assert.equal(spots.length, BASALT_LANDS.length); assert.equal(spots[0].name, placeAt(BASALT).lands); assert.equal(new Set(spots.map(({ id }) => id)).size, spots.length); assert.ok(spots.every(({ near, named, lat }) => NEAR.includes(near) && !named && Math.abs(lat) < 76));
});
test("its pictures are there", () => { for (const name of ["base", "heights", "twin"]) assert.ok(fs.statSync(new URL(`../../../../public/space/worlds/basalt/${name}.webp`, import.meta.url)).size > 4e4); });
