import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { KINDS } from "../../../../runtime/space/battleKinds.js";
import { beamOf } from "../../guns/looks.js";
import { createRays } from "./rays.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TINT = [0.1, 0.9, 0.8], camera = { position: V(0, 0, 50) }, sparks = { show: () => {} };
const shot = (more) => ({ kind: "slug", by: 7, side: 1, quick: 420, at: V(), way: V(0, 0, -420), left: 2, lives: 2, his: false, ...more });
const stand = () => {
  const rays = createRays({ seconds: { value: 0 } }), ship = { at: V(), turn: new THREE.Quaternion(), gone: false }, state = { shots: [], byId: new Map([[7, ship]]) }, row = (name, n = 0) => [...rays.mesh.geometry.getAttribute(name).array.slice(n * 4, n * 4 + 4)];
  return { rays, ship, state, row, many: () => rays.mesh.geometry.instanceCount, draw: (dt = 0.05) => rays.draw(state, dt, camera, sparks, (side) => (side === 1 ? TINT : null)) };
};
const fly = (one, dt) => { one.at.addScaledVector(one.way, dt); one.left -= dt; };

test("a beam stands on the gun, reaches where the shot is, and burns on for a moment where it struck", () => {
  const { rays, ship, state, row, many, draw } = stand(), one = shot(); state.shots.push(one); fly(one, 0.1); draw(); assert.equal(many(), 1); assert.deepEqual(row("from_").slice(0, 3).map(Math.round), [0, 0, 0]); assert.equal(Math.round(row("to_")[2]), -42);
  ship.at.set(3, 0, 0); fly(one, 0.1); draw(); assert.equal(Math.round(row("from_")[0]), 3); assert.equal(Math.round(row("to_")[2]), -84);
  state.shots.length = 0; draw(); assert.equal(many(), 1); assert.equal(Math.round(row("to_")[2]), -84); for (let n = 0; n < 8; n += 1) draw(); assert.equal(many(), 0); rays.dispose();
});
test("one that misses burns nowhere, and one used again begins at its own gun", () => {
  const { rays, state, row, many, draw } = stand(), one = shot(); state.shots.push(one); fly(one, 1.9); draw(); assert.ok(Math.hypot(row("from_")[2] - row("to_")[2]) < 240); fly(one, 0.2); state.shots.length = 0; draw(); assert.equal(many(), 0);
  Object.assign(one, shot({ at: V(5, 0, 0) })); state.shots.push(one); fly(one, 0.05); draw(); assert.equal(many(), 1); assert.equal(Math.round(row("from_")[0]), 5); rays.dispose();
});
test("only those of a side that fires light, never his own; and there is a look for every gun that shoots", () => {
  const { rays, state, many, draw } = stand(); state.shots.push(shot({ side: 0 }), shot({ his: true })); draw(); assert.equal(many(), 0);
  const kinds = [...new Set(Object.values(KINDS).flatMap(({ guns }) => guns.map(({ kind }) => kind)))].filter((kind) => !["lance", /* (a cannon of a whole world: made/planet/ring/defences.js) */ "ray"].includes(kind)); for (const kind of kinds) { state.shots = [shot({ kind })]; draw(); assert.ok(many() >= 1, kind); } rays.dispose();
});
test("the Liss fire light, and nobody else does", () => { assert.equal(beamOf("other:liss").length, 3); for (const who of ["you", "country:France", "other:green", "other:pirates", "other:nobody", "", undefined]) assert.equal(beamOf(who), null); });
