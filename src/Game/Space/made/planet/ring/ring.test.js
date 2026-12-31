/*! Open Historia — checks: the Liss' ring of docks lies where its plan says, and its arch over every island is the same ring © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { PerspectiveCamera, Quaternion, Vector3 } from "three";
import { METRES } from "../../../../../runtime/space/shipSizes.js";
import { keepOff, seesTo } from "../../../stations/near.js";
import { guardShapes } from "../../kitGuard.js";
import { PLACES } from "../liss.js";
import { archOver, standAt } from "./onSky.js";
import { ARCS, AXIS, frameOf, kindOf, OUT, PIECES, PLAN, pointOf, SHIELD } from "./plan.js";
import { berths, createRing, shapesReady } from "./ring.js";
import { MOST } from "./skyCode.js";
import { createRingSolid } from "./solid.js";

const dot = (a, b) => a.reduce((sum, v, k) => sum + v * b[k], 0);
test("the ring closes: every row of 18 the same, all at one distance, square to its axis", () => {
  assert.equal(PLAN.length, PIECES); for (const { n, kind, a } of PLAN) { assert.equal(kind, kindOf(n + PIECES / ARCS)); const p = pointOf(a); assert.ok(Math.abs(Math.hypot(...p) - OUT) < 1e-6 && Math.abs(dot(p, AXIS)) < 1e-6); }
  assert.ok(SHIELD < OUT - 100); assert.ok(berths().length > 30);
});
test("its arch: whatever of the ring stands over an island's horizon lies in one of the pieces that are drawn", () => {
  const none = [];
  for (const { key, at } of PLACES) {
    const arch = archOver(at), { up } = standAt(at), eye = up.map((v) => v * 1000.2); if (!arch) { none.push(key); continue; } assert.ok(arch.count <= MOST, key);
    for (let n = 0; n < 400; n += 1) for (const h of [-70, 0, 70]) {
      const q = pointOf((n / 400) * Math.PI * 2, OUT, h).map((v, k) => v - eye[k]), l = Math.hypot(...q), w = q.map((v) => v / l); if (dot(w, up) < 0.01) continue;
      const k = (((Math.atan2(dot(w, arch.e2), dot(w, arch.e1)) - arch.from) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / arch.step, { f, wide, high } = arch.looks[Math.floor(k)] || {}; assert.ok(f, `${key}: nothing is drawn at ${n}, ${h}`);
      const F = new Vector3(...f), r = F.clone().cross(new Vector3(...AXIS)).normalize(), u = r.clone().cross(F), v = new Vector3(...w), z = v.dot(F); assert.ok(z > 0 && Math.abs(v.dot(r) / z) < wide * 0.99 && Math.abs(v.dot(u) / z) < high * 0.99, `${key}: ${n}, ${h} lies beside its piece`);
    }
  }
  assert.deepEqual(none.sort(), ["velisse"]);
});
test("everything has its shapes, whole ones, and a picture of it asks for few draws", async () => {
  const shapes = await shapesReady(); for (const [name, fines] of Object.entries(shapes)) for (const parts of fines) for (const part of parts) if (part) assert.ok(part.attributes.position.array.every(Number.isFinite), name);
  const ring = createRing(shapes, { shadows: false }), camera = new PerspectiveCamera(65, 16 / 9, 1, 9000), sun = new Vector3(1, 0.3, 0.2).normalize(), seen = []; ring.group.traverse((one) => { if (one.isMesh) seen.push(one); });
  for (const at of [[1500, 900, 3300], [0, 100, 1700], [-1450, 60, 200]]) { camera.position.set(...at); camera.lookAt(0, 0, 0); camera.updateMatrixWorld(); ring.set({ camera, sun, seconds: 10 }); const calls = seen.filter((one) => one.visible).length, triangles = seen.reduce((sum, one) => sum + (one.visible && one.geometry.index ? (one.geometry.index.count / 3) * one.geometry.instanceCount : 0), 0); assert.ok(calls <= 60, `${calls} draws`); assert.ok(triangles < 1.3e6, `${triangles} triangles`); }
  const from = performance.now(); for (let n = 0; n < 200; n += 1) ring.set({ camera, sun, seconds: n / 60 }); console.log(`# one picture's own work: ${((performance.now() - from) / 200).toFixed(2)} ms`); ring.dispose();
});
test("the cannons that rise from the sea are whole in every fineness", () => { for (const [name, [make]] of Object.entries(guardShapes())) for (const fine of [1, 0.35, 0.08]) { const g = make(fine); assert.ok(g.index.count > 300 && g.attributes.position.array.every(Number.isFinite), name); } });
test("it is solid as it is drawn: a ship stops at its deck, however quick, and flies through a gate", async () => {
  const mil = 7.1, solid = createRingSolid(await shapesReady(), mil); while (!solid.work(50)); const at = new Vector3(), docks = { space: { at, turn: new Quaternion(), half: 2000 * mil, room: ({ x, y, z }) => solid.off(x, y, z) } };
  // (`n`: which piece; along the ring, up its axis and outward, in mil. A ship as long as a Kestrel flies from one place to the other.)
  const spot = (n, [u, v, w]) => { const { a } = PLAN[n], { x, y, z } = frameOf(a), p = pointOf(a); return new Vector3(...p.map((c, i) => ((c + x[i] * u + y[i] * v + z[i] * w) * mil) / METRES)); };
  const flies = (n, from, to, quick) => { const one = { at: spot(n, from), way: new Vector3() }, goal = spot(n, to), way = goal.clone().sub(one.at).normalize(), last = new Vector3(NaN, 0, 0); let nearest = Infinity; for (let k = 0; k < 4000 && one.at.distanceTo(goal) > quick / 60; k += 1) { one.way.copy(way).multiplyScalar(quick); one.at.addScaledVector(one.way, 1 / 60); keepOff(docks, one, 8, 0, { last }); const { x, y, z } = one.at.clone().multiplyScalar(METRES); nearest = Math.min(nearest, solid.off(x, y, z)); if (one.at.clone().sub(spot(n, from)).dot(way) > goal.clone().sub(spot(n, from)).dot(way)) break; } return { ended: one.at.distanceTo(goal), nearest }; };
  for (const n of [1, 2, 4, 6, 9, 63, 125]) for (const quick of [60, 270, 1500]) { const { ended, nearest } = flies(n, [0, 120, 4], [0, -120, 4], quick); assert.ok(nearest > 2, `${n}: into it, ${nearest}`); assert.ok(ended > 20 || nearest > 6, `${n} at ${quick}: through it`); }
  assert.ok(flies(0, [-60, 30, 0], [60, 30, 0], 270).ended < 10, "the gate is open"); assert.ok(solid.off(...spot(20, [0, 0, 400]).multiplyScalar(METRES).toArray()) > 1000);
  assert.ok(seesTo(docks, spot(4, [0, 60, 4]), spot(4, [0, -60, 4]), 0) < 0.6); assert.equal(seesTo(docks, spot(4, [0, 60, 4]), spot(4, [0, 90, 4]), 0), 1);
});
