/*! Open Historia — tests of his port and his launch site together © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { Vector3 } from "three";
import { createHavens } from "./havens.js";
import { portAxes } from "./plan.js";

const RADIUS = 6371000, PORTS = [{ lng: 0, lat: 0 }, { lng: 0.05, lat: 0, launch: "lands" }, { lng: 90, lat: 0 }], at = (one) => new Vector3(...portAxes(one).up);
const made = (port, log) => ({ group: { position: { x: port.lng * 111195, z: 0 } }, off: (x) => Math.abs(x - port.lng * 111195) - 400, floor: () => port.lng, near: (off) => (off < 1500 ? 4 : 1), much: port.launch ? 0.9 : 0.1, step: () => false, from() {}, ground: (lie) => ({ ...lie, over: (lie.over || 0) + 1 }), clear: (x, z) => ({ x: x + 1, z }), dispose: () => log.push(port.lng) });

test("each is built when he comes near it, and he sets down only where all that is near stands", () => {
  const log = [], air = { value: { z: 2 } }, its = createHavens({ ports: PORTS, radius: RADIUS, air, from: 150000, settled: 3000, make: function* (port) { yield; yield "wait"; return made(port, log); } }), here = at(PORTS[0]);
  assert.equal(its.stand(here), false); assert.equal(its.any, false); let rounds = 0; while (its.all.length < 2 && rounds < 20) { its.work(here, 5); rounds += 1; } assert.equal(its.all.length, 2); assert.equal(its.stand(here), true); assert.equal(its.stand(at(PORTS[2])), false); assert.equal(its.work(here, 5), false);
  assert.equal(its.floor(10, 0, 0), 0); assert.equal(its.floor(5500, 0, 0), 0.05); assert.equal(its.off(0, 0), -400); assert.equal(its.ground({}).over, 2); assert.equal(its.much, 0.9); its.near(0, 0, -1); assert.equal(air.value.z, 8); its.near(2700, 0, 9000); assert.equal(air.value.z, 2); its.dispose(); assert.deepEqual(log, [0, 0.05]);
});

test("one that can't be built is left out, and he can still set down there", () => {
  const its = createHavens({ ports: PORTS.slice(0, 1), radius: RADIUS, air: { value: { z: 1 } }, from: 150000, settled: 3000, make: function* () { yield; throw new Error("tried on purpose"); } }), warn = console.warn; console.warn = () => {};
  try { its.work(at(PORTS[0]), 5); } finally { console.warn = warn; } assert.equal(its.any, false); assert.equal(its.stand(at(PORTS[0])), true);
});
