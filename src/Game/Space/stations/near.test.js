/*! Open Historia — tests for flying near a station © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/stations/near.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { Quaternion, Vector3 } from "three";
import { METRES, SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { berthOf, bodyOf, clearOf, createGlide, halfOf, hangs, keepOff, offOf, offStation, seesTo } from "./near.js";
import { HARBOURS, LOOKS, SPUN } from "./look.js";

const V = (x, y, z) => new Vector3(x, y, z), station = (size) => ({ size, ...hangs(V(0.3, 0.4, 0.86).normalize(), 1088) });
test("the harbour looks west, and up is up", () => { const { at, turn } = station("wheel"), up = at.clone().normalize(), front = V(0, 0, -1).applyQuaternion(turn); assert.ok(Math.abs(front.dot(up)) < 1e-9); assert.ok(V(0, 1, 0).applyQuaternion(turn).dot(up) > 0.999); assert.ok(front.dot(V(up.z, 0, -up.x)) < 0); });
test("nothing flies through the ring, the tower or a dock, and there is room between the spokes", () => {
  const at = (size, way, out, up) => { const a = ((SPUN[size] - way) * Math.PI) / 180; return V(Math.cos(a) * out, up, -Math.sin(a) * out); }; // (A place by the model's own way round.)
  for (const p of [V(120, 0, 0), V(0, 60, 0), V(0, -50, -60)]) assert.ok(offOf("wheel", p) < 0, `${p.toArray()}`); assert.ok(offOf("wheel", at("wheel", 30.5, 85, 0)) < 0, "a spoke"); assert.ok(offOf("wheel", at("wheel", 60, 90, 0)) > 12, "between two"); assert.ok(offOf("wheel", at("wheel", 30.5, 85, 0), 23 / 12) > 5, "it has turned on"); assert.ok(offOf("wheel", V(0, -50, -90)) > 10, "before the harbour");
  assert.ok(offOf("twin", at("twin", 100, 240, 0)) < 0); for (const [way, side] of [[45, 1], [135, -1]]) { const a = ((SPUN.twin - way) * Math.PI) / 180, p = at("twin", way, 330, 1).add(V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(26.4 * side)); assert.ok(offOf("twin", p) < -25, `a dock at ${way}`); } assert.ok(offOf("twin", V(HARBOURS.twin.x, HARBOURS.twin.y, HARBOURS.twin.z + 30)) < -25); assert.ok(offOf("twin", at("twin", 20, 150, 0)) > 10); assert.ok(offOf("outpost", V(0, 0, 0)) < 0);
  const it = station("wheel"), one = { at: V(0, 0, 120).divideScalar(METRES).applyQuaternion(it.turn).add(it.at), way: V(0, 0, 9) }; assert.equal(keepOff(it, one, 8, 0), true); assert.ok(offOf("wheel", one.at.clone().sub(it.at).applyQuaternion(it.turn.clone().invert()).multiplyScalar(METRES)) >= 7.9); assert.equal(keepOff(it, one, 8, 0), false);
});
test("every ship he can fly has room in the harbour, and comes to rest in the middle of it, its nose in", () => {
  for (const kind of ["kestrel", "anvil", "splinter", "bastion"]) for (const size of ["wheel", "twin"]) {
    const long = SHIP_METRES[kind], { deep, x, y, z } = HARBOURS[size]; assert.ok(long + 8 < deep, `${kind} in a ${size}`); const it = station(size), glide = createGlide(it, { at: it.at.clone().add(V(40, 30, 20)), turn: new Quaternion(), way: V(0, 0, 0), long: long / METRES }); let now; for (let n = 0; n < 400; n += 1) now = glide(0.05); assert.equal(now.done, 1);
    const at = now.at.clone().sub(it.at).applyQuaternion(it.turn.clone().invert()).multiplyScalar(METRES); assert.ok(Math.hypot(at.x - x, at.y - y) < 0.01); assert.ok(at.z - long / 2 > z && at.z + long / 2 < z + deep); assert.ok(V(0, 0, -1).applyQuaternion(now.turn).dot(V(0, 0, 1).applyQuaternion(it.turn)) > 0.999);
  }
  const { berth } = berthOf("outpost", 16); assert.ok(berth.z + 8 <= -23.3, "at the smallest it stops with its nose at the port");
});

test("a rock never hangs right before a station", () => {
  const it = station("wheel"), rock = { at: it.at.clone().add(V(5, 0, 0)), way: V(-3, 1, 0), r: 20 };
  assert.equal(clearOf(it, rock), true); assert.ok(Math.abs(rock.at.distanceTo(it.at) - halfOf("wheel") * 7 - 20) < 1e-6); assert.ok(rock.way.dot(rock.at.clone().sub(it.at)) > -1e-6); assert.equal(clearOf(it, rock), false);
});

// Every people's station as it is drawn, with what is solid of it worked out, and places all round it.
const STANDS = [["outpost", ""], ["wheel", ""], ["twin", ""], ["lair", ""], ...Object.entries(LOOKS).map(([wears, { size }]) => [size, wears])], solid = ([size, wears]) => { const one = { ...station(size), wears, body: bodyOf(size, wears) }; one.body?.finish(); return one; };
const ROUND = Array.from({ length: 16 }, (_, n) => { const y = 1 - (2 * (n + 0.5)) / 16, a = n * 2.39996, out = Math.sqrt(1 - y * y); return V(Math.cos(a) * out, y, Math.sin(a) * out); }), inIt = (it, p) => p.clone().sub(it.at).applyQuaternion(it.turn.clone().invert()).multiplyScalar(METRES), outOf = (it, p) => p.clone().divideScalar(METRES).applyQuaternion(it.turn).add(it.at);
test("a fin of the Liss stands before their harbour, and is solid", () => { const it = solid(["wheel", "pearl"]), before = Array.from({ length: 60 }, (_, n) => offStation(it, V(0, -50, -76 - n * 2))); assert.ok(Math.min(...before) < 0); assert.ok(offOf("wheel", V(0, -50, -146)) > 20, "the plain wheel has none there"); assert.ok(offStation(it, V(0, -50, -100)) > 15, "room between it and the mouth"); });
test("from every side a ship brings itself into the harbour of every station without touching anything", () => {
  for (const one of STANDS) {
    const it = solid(one), kind = one[1] === "pearl" ? "orionis" : "kestrel", long = SHIP_METRES[kind];
    for (const way of ROUND) {
      const from = way.clone().multiplyScalar(halfOf(it.size) * METRES * 1.25); for (let n = 0; n < 200 && offStation(it, from, null) < long * 0.6 + 1; n += 1) from.addScaledVector(way, 5);
      const glide = createGlide(it, { at: outOf(it, from), turn: new Quaternion(), way: V(0, 0, 0), long: long / METRES }); let now = null, least = Infinity, last = from, step = 0; do { now = glide(0.1); const here = inIt(it, now.at); if (now.slow === 0) least = Math.min(least, offStation(it, here, null, true)); step = Math.max(step, here.distanceTo(last)); last = here; } while (now.done < 1);
      assert.ok(least > long * 0.4, `${one.join(" ")} from ${way.toArray().map((v) => v.toFixed(1))}: ${least.toFixed(1)} m`); assert.ok(step < Math.max(30, halfOf(it.size) * METRES * 0.25), `and never jumps: ${one.join(" ")} ${step.toFixed(0)} m`);
    }
  }
});
test("nobody flies through a wall, however quick he is and however few pictures he has", () => {
  for (const one of [["wheel", ""], ["wheel", "pearl"], ["wheel", "maw"], ["twin", ""]]) { const it = solid(one), r = 8; for (const way of ROUND) for (const metres of [6, 60]) {
    const goes = way.clone().multiplyScalar(-1), it_ = { at: outOf(it, way.clone().multiplyScalar(420)), way: V(0, 0, 0) }, last = V(NaN, 0, 0); let most = -Infinity; for (let n = 0; n < 900 / metres; n += 1) { const was = inIt(it, it_.at); it_.at.add(goes.clone().multiplyScalar(metres / METRES).applyQuaternion(it.turn)); it_.way.copy(goes).applyQuaternion(it.turn); keepOff(it, it_, r, 0, { last }); const here = inIt(it, it_.at); most = Math.max(most, -offStation(it, here, 0)); if (metres > 6 && here.distanceTo(was) > metres * 0.9) for (let k = 0; k < 1; k += 0.1) most = Math.max(most, -offStation(it, was.clone().lerp(here, k), 0)); }
    assert.ok(most < 1, `${one.join(" ")}, ${metres} m a picture, from ${way.toArray().map((v) => v.toFixed(1))}: ${most.toFixed(1)} m into it`);
  } }
});
test("whoever looks after his ship isn't behind a wall", () => { const it = solid(["wheel", "pearl"]), ship = V(0, -50, -115), see = (to) => seesTo(it, outOf(it, ship), outOf(it, to), 0); assert.ok(see(V(0, -50, -260)) < 0.3); assert.equal(see(V(0, -50, -85)), 1); assert.equal(see(V(0, -50, -40)), 1, "and one sees into the harbour"); });
