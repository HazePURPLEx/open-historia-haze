/*! Open Historia — tests for flying near a station © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/stations/near.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { Quaternion, Vector3 } from "three";
import { METRES, SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { berthOf, clearOf, createGlide, halfOf, hangs, keepOff, offOf } from "./near.js";
import { HARBOURS } from "./look.js";

const V = (x, y, z) => new Vector3(x, y, z), station = (size) => ({ size, ...hangs(V(0.3, 0.4, 0.86).normalize(), 1088) });
test("the harbour looks west, and up is up", () => { const { at, turn } = station("wheel"), up = at.clone().normalize(), front = V(0, 0, -1).applyQuaternion(turn); assert.ok(Math.abs(front.dot(up)) < 1e-9); assert.ok(V(0, 1, 0).applyQuaternion(turn).dot(up) > 0.999); assert.ok(front.dot(V(up.z, 0, -up.x)) < 0); });
test("nothing flies through the rim, the axis or the sails, and there is room between the spokes", () => {
  for (const p of [V(0, 125, 0), V(0, 0, 60), V(10, 60, 85)]) assert.ok(offOf("wheel", p) < 0); assert.ok(offOf("wheel", V(Math.cos(0.52) * 70, Math.sin(0.52) * 70, 0)) > 20); assert.ok(offOf("wheel", V(70, 0, 0)) < 0); assert.ok(offOf("outpost", V(0, 0, 0)) < 0); assert.ok(offOf("twin", V(0, 250, 48)) < 0);
  const it = station("wheel"), one = { at: V(0, 123, 0).divideScalar(METRES).applyQuaternion(it.turn).add(it.at), way: V(0, 0, 9) }; assert.equal(keepOff(it, one, 8, 0), true); assert.ok(offOf("wheel", one.at.clone().sub(it.at).applyQuaternion(it.turn.clone().invert()).multiplyScalar(METRES)) >= 7.9); assert.equal(keepOff(it, one, 8, 0), false);
});
test("every ship he can fly has room in the harbour, and comes to rest in the middle of it, its nose in", () => {
  for (const kind of ["kestrel", "anvil", "splinter", "bastion"]) for (const size of ["wheel", "twin"]) {
    const long = SHIP_METRES[kind], { deep, z } = HARBOURS[size]; assert.ok(long + 8 < deep, `${kind} in a ${size}`); const it = station(size), glide = createGlide(it, { at: it.at.clone().add(V(40, 30, 20)), turn: new Quaternion(), way: V(0, 0, 0), long: long / METRES }); let now; for (let n = 0; n < 400; n += 1) now = glide(0.05); assert.equal(now.done, 1);
    const at = now.at.clone().sub(it.at).applyQuaternion(it.turn.clone().invert()).multiplyScalar(METRES); assert.ok(Math.hypot(at.x, at.y) < 0.01); assert.ok(at.z - long / 2 > z && at.z + long / 2 < z + deep); assert.ok(V(0, 0, -1).applyQuaternion(now.turn).dot(V(0, 0, 1).applyQuaternion(it.turn)) > 0.999);
  }
  const { berth } = berthOf("outpost", 16); assert.ok(berth.z + 8 <= -23.3, "at the smallest it stops with its nose at the port");
});

test("a rock never hangs right before a station", () => {
  const it = station("wheel"), rock = { at: it.at.clone().add(V(5, 0, 0)), way: V(-3, 1, 0), r: 20 };
  assert.equal(clearOf(it, rock), true); assert.ok(Math.abs(rock.at.distanceTo(it.at) - halfOf("wheel") * 3 - 20) < 1e-6); assert.ok(rock.way.dot(rock.at.clone().sub(it.at)) > -1e-6); assert.equal(clearOf(it, rock), false);
});
