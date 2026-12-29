/*! Open Historia — tests of his space port on the Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createPavements } from "../streets/strollers.js";
import { makePort, TREES } from "./build.js";
import { makeLaunch } from "./launch.js";
import { launchTrees } from "./launchGround.js";
import { PAD } from "./launchPlan.js";
import { lampsOf, launchLamps, MANY } from "./lights.js";
import { dressedFor, LAUNCH_WALKS, netAt, walksOf } from "./people.js";
import { BUILT } from "./places.js";
import { BERTHS, PIT, seenOf } from "./plan.js";
import { createStands } from "./stands.js";

const done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; };
const flat = () => -12;

test("how many ships lie there goes by how many Freighters land", () => {
  assert.deepEqual([0, 1, 9, 10, 59, 60, 5000].map((n) => seenOf(n).freighters), [0, 1, 1, 2, 2, 3, 3]); assert.equal(seenOf(0).busy, 0); assert.ok(seenOf(500).busy > seenOf(5).busy);
});

test("every lamp has its place in what is told to the graphics card", () => {
  for (const ships of [0, 1, 2, 3]) { const { many, at, to } = lampsOf(ships); assert.ok(many <= MANY); assert.equal(at.length, MANY * 4); assert.equal(to.length, MANY * 4); assert.ok(at.every(Number.isFinite)); }
});

for (const kind of ["dry", "mild", "cold"]) test(`at a port of the ${kind} kind nobody walks into anything, and no ship sets down in a pit`, () => {
  const parts = done(makePort({ kind, ground: flat, freighters: 1, busy: 1 })).map(([name, shape]) => ({ name, shape })), stands = done(createStands({ parts, freighters: 1, trees: BUILT[kind].trees ? TREES : [] }));
  const off = (x, z) => { const to = stands.solid.clear(x, z, 0.5, 0.1); return to.x === x && to.z === z ? 9 : 0; };
  for (const [crew, walks] of Object.entries(walksOf(1))) { const net = netAt(walks, () => 0), paves = createPavements(net, off); let ways = 0; net.edges.forEach((_, id) => { for (const side of [-1, 1]) if (paves.line(id, 1, side)) ways += 1; }); assert.ok(ways >= net.edges.length, `${crew}: ${ways} of ${net.edges.length * 2} ways are free`); }
  const [[x, z]] = BERTHS; assert.ok(stands.stands(x + PIT.x0 + 1, z) > 2); assert.ok(stands.stands(150, 5) < 2);
});

for (const [kind, lands] of [["dry", true], ["mild", true], ["cold", false]]) test(`at a launch site of the ${kind} kind nobody walks into anything, and the ground is open where a port has its pits`, () => {
  const parts = done(makeLaunch({ kind, ground: flat, lands })).map(([name, shape]) => ({ name, shape })), stands = done(createStands({ parts, freighters: 0, trees: launchTrees(kind), launch: true }));
  for (const { name, shape } of parts) assert.ok(shape.attributes.position.array.every(Number.isFinite), name);
  const off = (x, z) => { const to = stands.solid.clear(x, z, 0.5, 0.1); return to.x === x && to.z === z ? 9 : 0; };
  for (const [crew, walks] of Object.entries(LAUNCH_WALKS)) { const net = netAt(walks, () => 0), paves = createPavements(net, off); let ways = 0; net.edges.forEach((_, id) => { for (const side of [-1, 1]) if (paves.line(id, 1, side)) ways += 1; }); assert.ok(ways >= net.edges.length, `${crew}: ${ways} of ${net.edges.length * 2} ways are free`); }
  assert.ok(stands.stands(-90, -125) < 2); assert.ok(stands.stands(PAD.x, PAD.z) > 60); assert.equal(stands.floor(-390, 0, () => 0), 0); assert.ok(launchLamps().many <= MANY);
});

test("those who work there wear the same, and in the cold everybody wears something warm", () => {
  const its = { shape: { age: 30 }, look: { head: "a", wear: { top: "none", bottom: "none", onepiece: "slip", over: "leather" }, colours: { top: "red" } } }, of = (works, cold) => dressedFor("her", its, works, cold).look;
  assert.deepEqual(of(false, false), its.look); assert.equal(of(true, false).wear.over, undefined); assert.equal(of(true, false).colours.top, "mustard"); assert.equal(of(false, true).wear.over, "coat"); assert.equal(of(false, true).wear.onepiece, "none"); assert.equal(of(false, true).wear.top, "jumper"); assert.equal(its.look.wear.over, "leather");
});
