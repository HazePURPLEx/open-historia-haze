// Whoever is about in the town in the branches stays on its boughs and stands clear of what is there.
import assert from "node:assert/strict"; import { test } from "node:test"; import { Matrix4 } from "three";
import { folkInCity } from "../../../runtime/space/age/greatCities.js";
import { createWays } from "../arms/folk.js";
import { createSolid } from "../walk/solid.js";
import { house, sprout, townParts } from "../walk/bough/parts.js";
import { groundOf, HOUSES } from "../walk/bough/plan.js";
import { homesOf, onFloor, placed, STREETS } from "./streets.js";

const { shapes, lamps } = townParts(), solid = createSolid(), put = (shape, one) => shape.clone().applyMatrix4(new Matrix4().makeRotationY(-one.turn).setPosition(one.x, 0, one.z)), lamp = sprout(true);
for (const shape of [...shapes, ...HOUSES.flatMap((one, n) => house(n, one.R, one.h).shapes.map((shape) => put(shape, one))), ...lamps.flatMap((one) => lamp.shapes.map((shape) => put(shape, one)))]) solid.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array });

test("everybody in the town in the branches begins on its floor, clear of everything", () => {
  for (const { x, z, name } of [STREETS.green.from, ...placed(folkInCity("green", "2041-01-02"), STREETS.green)]) { const to = solid.clear(x, z, 0.34); assert.ok(Math.hypot(to.x - x, to.z - z) < 0.02, `${name} at ${x}, ${z}`); assert.equal(groundOf(x, z), 0); }
});
test("nobody's way leads over the edge", () => {
  const { domes, under } = homesOf(STREETS.green), kept = onFloor(solid, groundOf, (x, z) => domes[under(x, z)]), free = (x, z) => { const to = kept.clear(x, z, 0.4); return Math.hypot(to.x - x, to.z - z) < 1e-6; };
  for (const dome of domes) { const { spots } = createWays(dome, free); assert.ok(spots.length > 40, `${dome.x}, ${dome.z}: ${spots.length}`); for (const [x, z] of spots) assert.equal(groundOf(x, z), 0); }
  const back = kept.clear(60, 60); assert.equal(groundOf(back.x, back.z), 0);
});
