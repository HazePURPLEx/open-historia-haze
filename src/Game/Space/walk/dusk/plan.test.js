/*! Open Historia — test that one can walk everywhere in the town of the Velune © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { Matrix4 } from "three";
import { hash } from "../../ground/land.js";
import { railed } from "../rails.js";
import { createSolid } from "../solid.js";
import { createWalker } from "../walker.js";
import { houses, townParts, wayLamp } from "./parts.js";
import { at, DOOR, EDGE_WALK, FLOOR, groundOf, HOUSES, ISLANDS, kept, LAMPS, LANDING, RIM, STREET, TURN, WAY } from "./plan.js";

test("houses stand clear of each other, of the ways, the street and the floor", () => {
  const room = ({ kind, s }) => (kind === 3 ? 3.4 : DOOR[kind] + 0.8) * s; for (const [n, a] of HOUSES.entries()) { const r = Math.hypot(a.x, a.z), w = room(a); assert.ok(Math.min(Math.abs(a.x), Math.abs(a.z)) > WAY + w, "off the four ways"); assert.ok(r - w > FLOOR && r + w < EDGE_WALK[0] && (r + w < STREET[0] || r - w > STREET[1]), "off the rings"); for (const b of HOUSES.slice(n + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > w + room(b)); } assert.ok(kept(0, 50) && kept(...at(64, 1)) && kept(HOUSES[0].x, HOUSES[0].z)); assert.ok(ISLANDS.every(({ x, z }) => Math.hypot(x, z) > RIM + 60));
});
const { shapes, lamps } = townParts(), solid = createSolid(), kinds = houses(false), lamp = wayLamp(false), put = (made, one) => made.shapes.map((shape) => { const k = one.s || 1; return shape.clone().applyMatrix4(new Matrix4().makeRotationY(-one.turn).multiply(new Matrix4().makeScale(k, k, k)).setPosition(one.x, 0, one.z)); });
for (const shape of [...shapes, ...HOUSES.flatMap((one) => put(kinds[one.kind], one)), ...LAMPS.flatMap((one) => put(lamp, one))]) solid.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array });
test("nothing stands in the way on the floor, the street, the edge, the four ways, the landing and to every door", () => {
  const free = (x, z, r = 0.34) => { const to = solid.clear(x, z, r); return Math.hypot(to.x - x, to.z - z) < 0.02; };
  for (const r of [18, FLOOR - 3, (STREET[0] + STREET[1]) / 2, (EDGE_WALK[0] + EDGE_WALK[1]) / 2 - 1]) for (let n = 0; n < 540; n += 1) assert.ok(free(...at(r, (n / 540) * TURN)), `round at ${r}, ${Math.round((n / 540) * 360)} degrees`);
  for (let q = 0; q < 4; q += 1) for (let r = 14; r < (q === 2 ? LANDING.z + 6 : RIM - 1); r += 0.5) { const [x, z] = at(r, (q / 4) * TURN); assert.ok(free(x, z), `way ${q} at ${r}`); }
  for (const { x, z, turn, kind, s } of HOUSES) if (kind !== 3) for (let l = DOOR[kind] * s + 2.2; l < DOOR[kind] * s + 5; l += 0.4) { const [dx, dz] = at(l, turn); assert.ok(free(x + dx, z + dz), "before a door"); }
  assert.ok(!free(...at(RIM - 0.4, 1)), "the rail round the edge holds"); assert.ok(!free(...at(LANDING.r - 0.25, Math.PI).map((w, k) => w + (k ? LANDING.z : 0))), "the rail of the landing holds"); assert.ok(lamps.length > 60);
});
test("whoever runs and jumps about at random stays in the town", () => {
  const held = railed(solid, groundOf); for (const seed of [3, 8]) { const walker = createWalker({ x: 0, z: 118, solid: held, ground: groundOf, gravity: 6 }), { me } = walker; let n = 0, turn = 0; for (let k = 0; k < 9000; k += 1) { if (k % 40 === 0) turn = (hash(n += 1, seed, 5) - 0.5) * 0.14; me.turn += turn; walker.step(1 / 30, { ahead: true, fast: true, jump: hash(k, seed, 6) < 0.03 }); assert.ok(me.y > -1, `over the edge at ${me.x.toFixed(1)}, ${me.z.toFixed(1)}`); } }
});
test("one stands level on the island, the bridge and the landing, and there is nothing beyond", () => {
  for (let n = 0; n < 360; n += 1) assert.equal(groundOf(...at(RIM - 1, (n / 360) * TURN)), 0); for (let z = 0; z < LANDING.z + LANDING.r; z += 1) assert.equal(groundOf(0, z), 0); assert.ok(groundOf(0, -RIM - 2) < -20 && groundOf(20, LANDING.z) < -20);
});
