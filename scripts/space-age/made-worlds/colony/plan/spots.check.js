/*! Open Historia — checks where buildings may stand, and who stands beside whom © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node --test spots.check.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { besidePlot, PLOTS_MOST } from "../../../../../src/runtime/space/age/plots.js";
import { createPlaces, slope } from "../trial/places.js";
import { covers, gap, local, placed } from "./boxes.js";
import { besideOf, NEAR, withSpots } from "./spots.js";
import { KINDS, lotOf, townPlan } from "./townPlan.js";

const KEYS = Object.keys(KINDS), SEEDS = [0, 7, 1234], rows = (n) => Array.from({ length: n }, (_, at) => ({ at, what: KEYS[(at * 5) % KEYS.length], since: "2090-01-01", on: "2090-06-01" })), box = ({ what, spot }) => ({ ...spot, wide: KINDS[what].wide, long: KINDS[what].long });

test("a box turned any way gives a point back as it was, and its distance to another is from wall to wall", () => {
  const one = { x: 3, z: -7, turn: 2.2, wide: 9, long: 14 }, there = placed(one, 2, 5), back = local(one, there.x, there.z); assert.ok(Math.abs(back.x - 2) < 1e-9 && Math.abs(back.z - 5) < 1e-9); assert.ok(covers(one, there.x, there.z)); const door = placed({ ...one, turn: Math.PI / 2 }, 0, 7); assert.ok(door.x > 9.9 && Math.abs(door.z + 7) < 1e-9);
  const square = { x: 0, z: 0, turn: 0, wide: 10, long: 10 }; assert.equal(gap(square, { ...square, x: 15 }), 5); assert.ok(Math.abs(gap(square, { ...square, x: 15, turn: Math.PI / 4 }) - (10 - 5 * Math.SQRT2)) < 1e-9); assert.equal(gap(square, { ...square, x: 4, turn: 0.4 }), 0); assert.equal(gap(square, { x: 0, z: 0, turn: 0.3, wide: 40, long: 2 }), 0);
});
test("an old save: each building gets the lot of its number, and who stands beside whom doesn't change", () => {
  for (const seed of SEEDS) for (const n of [1, 5, 19, PLOTS_MOST]) { const was = rows(n), now = withSpots(was, seed), plan = townPlan({ plots: was }, "2099-01-01", seed).stands; for (const row of now.slice(1)) { const own = plan.find(({ at }) => at === row.at); assert.ok(Math.hypot(row.spot.x - own.x, row.spot.z - own.z) < 0.1, `${row.at} moved`); assert.ok(Math.abs(row.spot.turn - own.turn) < 0.01); } assert.deepEqual(withSpots(now, seed), now); for (const { at } of now) assert.deepEqual(besideOf(now, at, seed).sort(), besidePlot(at).filter((one) => one < n).sort()); }
});
test("what is built from the page gives way to what he put there, and what he put stays", () => {
  for (const seed of SEEDS) { const lot = lotOf(9, seed), all = rows(19).map((row) => (row.at === 3 ? { ...row, spot: { x: lot.x + 6, z: lot.z - 5, turn: 0.7 } } : row)), now = withSpots(all, seed), own = now.find(({ at }) => at === 9), his = now.find(({ at }) => at === 3); assert.deepEqual(his.spot, { x: lot.x + 6, z: lot.z - 5, turn: 0.7 }); assert.ok(Math.hypot(own.spot.x - lot.x, own.spot.z - lot.z) > 10); for (const a of now.slice(1)) for (const b of now.slice(1)) if (a.at < b.at) assert.ok(gap(box(a), box(b)) > 3.9, `${a.at} and ${b.at}`); }
  // (Also when he has built all over the lots.)
  const his = Array.from({ length: 30 }, (_, n) => { const lot = lotOf(n + 1); return { at: n + 1, what: "mine", since: "", on: "", spot: { x: lot.x + 33, z: lot.z, turn: n } }; }), full = withSpots([rows(1)[0], ...his, ...rows(PLOTS_MOST).slice(31)]); assert.ok(full.slice(1).every(({ spot }) => spot)); full.slice(31).forEach((a) => full.slice(1).forEach((b) => a === b || assert.ok(gap(box(a), box(b)) > 3.9)));
});
test("beside counts by how close it is for whatever he put somewhere himself", () => {
  const near = { at: 1, what: "homes", spot: { x: 100, z: 0, turn: 0 } }, by = { at: 40, what: "park", spot: { x: 100 + 13 + 15 + NEAR - 0.1, z: 0, turn: 0 } }, off = { ...by, spot: { ...by.spot, x: by.spot.x + 1 } }; assert.deepEqual(besideOf([near, by], 1), [40]); assert.deepEqual(besideOf([near, off], 1), []);
});
test("it is refused only for what is in its way, and he is told what", () => {
  const places = createPlaces({ free: (x, z, r) => Math.hypot(x - 35, z - 5) > 2 + r }), size = { wide: 9, long: 14 }, at = (x, z, turn = 0) => ({ x, z, turn, ...size }), has = [{ ...at(40, 50), name: "farm", stands: "stands" }];
  for (const [site, why] of [[at(5, -10), "The town stands here."], [at(44, 52, 1), "Your farm stands here."], [at(8, 40), "Ships land here."], [at(80, 0), "This is too far from the town."], [at(16, -10), "A road runs here."], [at(35, 8), "Something large stands here."], [at(40, 67, 0), "It would stand before the door of your farm."], [at(24, 0), ""], [at(24, 0, 2.3), ""], [at(-45, -20, 0.6), ""]]) assert.equal(places.why(site, has), why, JSON.stringify(site));
  assert.equal(places.why(at(24.5, 5, Math.PI / 2), []), "Its door needs room. Turn it."); assert.equal(places.why(at(24, 0), [], { x: 25, z: 3 }), "You stand in the way. Step back.");
  const steep = createPlaces({ free: () => true, high: (x) => x * 0.12 }); assert.ok(slope(at(24, 0), (x) => x * 0.12) > 1); assert.equal(steep.why(at(24, 0), []), "The ground is too steep here."); assert.equal(steep.why(at(24, 0, Math.PI / 2), []), "The ground is too steep here.");
});
test("nobody is shut in: neither the town's door nor that of a building", () => {
  const wall = (x, z, turn, long) => ({ x, z, turn, wide: 2, long, name: "wall", stands: "stands" }), places = createPlaces({ free: () => true }), across = Math.PI / 2, hut = { ...wall(34, -1, 0, 5), name: "hut" }, top = wall(34, 12.3, across, 20), low = wall(34, -13.3, across, 20), side = wall(43, -0.5, 0, 26), last = { x: 24.6, z: -0.5, turn: -across, wide: 20.4, long: 2 };
  assert.equal(places.why(last, [hut, top, low]), ""); assert.equal(places.why(last, [hut, top, side]), ""); assert.equal(places.why(last, [hut, top, low, side]), "It would shut off the way for people.");
});
