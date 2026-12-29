import assert from "node:assert/strict";
import { test } from "node:test";
import { Color, MeshBasicMaterial, Scene } from "three";
import { DOME, cityOf } from "../walk/plan.js";
import { buildCity } from "../walk/city.js";
import { createSolid } from "../walk/solid.js";
import { facing, lookAt, towards, turnedTo } from "./facing.js";
import { ALLEY, alleySpot, BAR, barSpot, doorSpot, fromSpot, indoors, plotSpot } from "./spots.js";
import { createTown } from "./town.js";

const plots = "homes works homes farm water homes homes homes power park".split(" ").map((what, at) => ({ at, what })), solidOf = (city) => { const solid = createSolid(), { parts, trees } = buildCity(city); for (const { shape } of parts) solid.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); for (const one of trees) if (!one.bush && one.y < 1) solid.post(one.x, one.z, one.r * 0.085); return solid; };
for (const [name, bars] of [["under domes", { air: 0.03, warmth: 0.3, water: 0.1, life: 0 }], ["in the open", { air: 1, warmth: 1, water: 1, life: 1 }]]) test(`there is room for a bar, an alley, a door and somebody at work ${name}`, () => {
  const city = cityOf({ plots, bars }), solid = solidOf(city), bar = barSpot(city, solid), alley = alleySpot(city, solid), door = doorSpot(city, solid, bar, [bar, alley]), work = plotSpot(city, solid, "farm"); assert.ok(bar && alley && door && work); assert.deepEqual(barSpot(city, solid), bar);
  for (const [x, z] of [[-BAR.wide, -BAR.deep], [BAR.wide, BAR.deep], [0, 0]]) { const at = fromSpot(bar, x, z); assert.equal(solid.taken(at.x, at.z), false); } assert.ok(alley.gap >= ALLEY.least && alley.gap <= ALLEY.most); assert.ok(Math.hypot(alley.x - bar.x, alley.z - bar.z) > 5); assert.ok(Math.hypot(door.x - bar.x, door.z - bar.z) > 9);
  if (city.domes.length) for (const one of [bar, alley, door]) assert.ok(city.domes.some((dome) => Math.hypot(dome.x - one.x, dome.z - one.z) < DOME)); assert.equal(plotSpot(city, solid, "port"), null);
});
test("he can talk to whoever he looks at from near, and they look at each other", () => {
  const me = { x: 0, z: 0, y: 0, turn: 0, up: 0 }, ahead = { x: 0.2, z: -2 }, behind = { x: 0, z: 1.5 }, far = { x: 0, z: -9 }; assert.equal(facing(me, [far, behind, ahead]), ahead); assert.equal(facing(me, [far, behind]), null);
  assert.ok(Math.abs(lookAt(me, { x: 2, z: 0 }).turn - Math.PI / 2) < 1e-9); assert.ok(Math.abs(turnedTo(me, { x: 0, z: -2 })) < 1e-9); assert.ok(Math.abs(towards({ turn: 3, up: 0 }, { turn: -3, up: 0 }, 1).turn - (2 * Math.PI - 3)) < 1e-9);
});
test("whoever works where there is neither dome nor air is there in a suit, and nobody he knows is missing", () => {
  const scene = new Scene(), walk = { scene, stuff: new MeshBasicMaterial(), light: { intensity: 1, color: new Color() }, all: { airy: { value: { y: 1 } }, indoors: {}, lamps: {}, sunTint: { value: new Color() } } }, one = (name, what) => ({ name, who: "", kind: "friend", spot: { at: "work", what }, lives: true, says: "", age: 30 });
  for (const [bars, suit] of [[{ air: 0.03, warmth: 0.3, water: 0.1, life: 0 }, "worker"], [{ air: 1, warmth: 1, water: 1, life: 1 }, undefined]]) {
    const city = cityOf({ plots, bars }), { folk } = createTown({ light: false, walk, city, solid: solidOf(city), people: [one("Ada Moss", "power"), one("Ben Hale", "farm")], hour: 11 });
    assert.deepEqual(folk.map((row) => [row.name, row.spot.at, row.stays, row.suit]), [["Ada Moss", "work", true, suit], ["Ben Hale", "work", true, undefined]]);
    assert.equal(indoors(city, folk[0].x, folk[0].z), false); assert.equal(folk[0].eyes, suit ? 1.72 : 1.6);
  }
});
