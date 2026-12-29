/*! Open Historia — the machines of a colony go where there is room, and move without jumps © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { Group, MeshBasicMaterial, Vector3 } from "three";
import { createMachines, pastTrees, roundPlot } from "./machines.js";
import { cityOf } from "./plan.js";
import { createWalkers, lineOn } from "./walkers.js";

const what = ["homes", "homes", "works", "homes", "homes", "homes", "homes", "homes", "farm", "homes", "power", "lab", "homes", "homes", "water", "homes", "port", "homes", "homes"], city = cityOf({ plots: what.map((one, at) => ({ at, what: one })), bars: { air: 1, warmth: 1, water: 1, life: 1 } });
const open = { taken: () => false }, stuff = new MeshBasicMaterial(), far = { x: 1e6, z: 1e6 };

test("robots and drones go round and never jump, and one waits for whoever stands before it", () => {
  const town = new Group(), them = createMachines({ town, city, solid: open, stuff }); assert.ok(them.all.some((one) => one.kind === "patrol") && them.all.some((one) => one.kind === "drone")); assert.equal(new Set(them.all.map((one) => one.plot)).size, them.all.length);
  const one = them.all.find((row) => row.kind === "patrol"), by = { x: one.x + 90, z: one.z }; let was = { x: one.x, z: one.z }, gone = 0; for (let n = 0; n < 4000; n += 1) { them.step(1 / 30, by, []); const d = Math.hypot(one.x - was.x, one.z - was.z); assert.ok(d < 0.06); gone += d; was = { x: one.x, z: one.z }; } assert.ok(gone > 150);
  const before = { x: one.x + Math.sin(one.turn) * 2, z: one.z + Math.cos(one.turn) * 2 }; for (let n = 0; n < 90; n += 1) them.step(1 / 30, before, []); assert.equal(one.pace, 0); const out = them.clear(one.x + 0.1, one.z); assert.ok(Math.hypot(out.x - one.x, out.z - one.z) > 0.7);
  them.dispose(); assert.equal(town.children.length, 0);
});

test("a drone goes aside where a tree hangs over the road, without a jump", () => {
  const way = roundPlot(0, 0.999), { x, z, turn } = way.at(20), tree = { x: x + Math.cos(turn) * 2.4, z: z - Math.sin(turn) * 2.4, r: 2.5, kind: 0 }, past = pastTrees(way, [tree]); let was = past.at(0);
  for (let d = 0.2; d <= past.long + 1; d += 0.2) { const now = past.at(d); assert.ok(Math.hypot(now.x - was.x, now.z - was.z) < 0.45); assert.ok(Math.hypot(now.x - tree.x, now.z - tree.z) > tree.r + 0.6); was = now; }
});

test("a machine has no way where something stands", () => { assert.equal(lineOn(3, "loader", { taken: () => true }), null); assert.ok(lineOn(3, "loader", open)); const town = new Group(); assert.equal(createMachines({ town, city, solid: { taken: () => true }, stuff }).all.filter((one) => one.kind === "patrol").length, 0); assert.equal(createWalkers({ town, city, solid: { taken: () => true }, stuff }).all.length, 0); });

test("the loader and the drill machine walk on the ground, and the case never jumps", () => {
  const town = new Group(), them = createWalkers({ town, city, solid: open, stuff }); assert.deepEqual(them.all.map((one) => one.kind).sort(), ["driller", "loader"]);
  for (const one of them.all) {
    const near = { x: one.x + 60, z: one.z }, seen = new Set(), p = new Vector3(), held = one.case?.position, was = held?.clone(); let deep = 9;
    for (let n = 0; n < 2400; n += 1) {
      const full = one.full; them.step(1 / 30, near, []); seen.add(one.does); town.updateMatrixWorld(true); const soles = one.legs.map(({ foot }) => foot.getWorldPosition(p).y - one.size.sole), low = Math.min(...soles); assert.ok(Math.abs(low) < one.size.hip * 0.02, `${one.kind} ${one.does}: its lower foot is at ${low}`);
      if (held) { const d = held.distanceTo(was); assert.ok(d < 0.13, `the case went ${d.toFixed(2)} while ${one.does}, ${full} ${one.full}`); was.copy(held); deep = Math.min(deep, held.y); }
    }
    assert.ok(seen.has("go") && seen.has("turn") && seen.has(one.kind === "loader" ? "down" : "dig")); if (held) assert.ok(deep < 0.24);
  }
  them.dispose(); assert.equal(town.children.length, 0);
});
