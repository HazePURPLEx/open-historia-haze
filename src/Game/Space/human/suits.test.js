/*! Open Historia — tests for the suits of those who are outside © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/human/suits.test.js
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { Color, MeshBasicMaterial, Scene } from "three";
import { createTown } from "../talk/town.js";
import { indoors } from "../talk/spots.js";
import { cityOf } from "../walk/plan.js";
import { createSolid } from "../walk/solid.js";
import { buildCity } from "../walk/city.js";
import { ROLES } from "./suits.js";

const file = fs.readFileSync(new URL("../../../../public/space-age/suits/suit.glb", import.meta.url)), IT = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString()), triangles = (n) => IT.accessors[IT.meshes[n].primitives[0].indices].count / 3;
test("the suit has a shape for near by and a light one for far off, with the same parts, and its pictures are there", () => {
  assert.deepEqual(IT.nodes.map(({ name }) => name), ["suit", "suit-far"]); assert.ok(triangles(0) < 60000 && triangles(1) < 7000, `${triangles(0)} and ${triangles(1)}`);
  const parts = IT.meshes.map((mesh, n) => (mesh.extras || IT.nodes[n].extras).parts.map(([name]) => name)); assert.deepEqual([...parts[0]].sort(), [...parts[1]].sort());
  for (const [role, { without }] of Object.entries(ROLES)) for (const one of without) assert.ok(parts[0].includes(one), `${role}: ${one}`);
  for (const what of ["skin", "bumps", "rough"]) assert.ok(fs.existsSync(new URL(`../../../../public/space-age/suits/suit-${what}.webp`, import.meta.url)), what);
});

const plots = "0:homes 1:works 2:homes 3:farm 4:water 5:homes 6:homes 7:mine 8:port 9:garrison".split(" ").map((one) => ({ at: Number(one.split(":")[0]), what: one.split(":")[1] })), stranger = (n, race) => ({ name: `Somebody ${n}`, who: "", kind: "stranger", spot: { at: "street", what: "" }, lives: true, says: "", age: 30, ...(race ? { race } : {}) });
const folkOf = (bars, people) => { const city = cityOf({ plots, bars }), walk = { scene: new Scene(), stuff: new MeshBasicMaterial(), light: { intensity: 1, color: new Color() }, all: { airy: { value: { y: 1 } }, indoors: {}, lamps: {}, sunTint: { value: new Color() } } }; return { city, folk: createTown({ light: false, walk, city, solid: createSolid(buildCity(city).parts), people, hour: 11 }).folk }; };
const THIN = { air: 0.03, warmth: 0.3, water: 0.1, life: 0 };
test("where there is no air some of those one meets are at work outside, each in the suit of the place, and all others are under a dome", () => {
  const { city, folk } = folkOf(THIN, [0, 1, 2, 3, 4, 5].map((n) => stranger(n))); assert.equal(folk.length, 6);
  assert.deepEqual(folk.filter(({ suit }) => suit).map(({ suit }) => suit).sort(), ["guard", "pilot", "worker"]);
  for (const { name, suit, x, z, stays } of folk) { assert.equal(indoors(city, x, z), !suit, name); if (suit) assert.ok(stays, name); }
});
test("nobody wears one where there is air, and nobody of another people does", () => {
  assert.ok(folkOf({ air: 1, warmth: 1, water: 1, life: 1 }, [0, 1, 2, 3].map((n) => stranger(n))).folk.every((one) => !one.suit));
  assert.ok(folkOf(THIN, [0, 1, 2, 3].map((n) => stranger(n, "liss"))).folk.every((one) => !one.suit));
});
