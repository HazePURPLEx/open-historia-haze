/*! Open Historia — checks roads and paths of a colony © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node --test plan/ways.check.js
import assert from "node:assert/strict";
import test from "node:test";
import { away, covers } from "./boxes.js";
import { HALF, lineOf, longOf, nearestOn, pathFrom, pathsOf, savedWay, whyNotWay } from "./ways.js";

const open = () => true, road = { line: [[0, -40], [0, 40]], half: HALF.road }, box = (at, x, z, turn, wide = 10, long = 12) => ({ at, x, z, turn, wide, long, name: `house ${at}`, stands: "stands" });
test("a line goes through each of its points, in short steps, and keeps near them", () => {
  const points = [[0, 0], [20, 0], [22, 14], [40, 20]], line = lineOf(points); for (const [x, z] of points) assert.ok(nearestOn(line, x, z).far < 1e-6); for (let n = 1; n < line.length; n += 1) assert.ok(Math.hypot(line[n][0] - line[n - 1][0], line[n][1] - line[n - 1][1]) < 1);
  const straight = longOf(points); assert.ok(longOf(line) < straight * 1.12 && longOf(line) >= Math.hypot(40, 20)); assert.deepEqual(lineOf([[1, 2], [1, 2]]), [[1, 2]]);
});
test("from a door to the road, and straight out of the door", () => { const site = box(1, 20, 0, -Math.PI / 2), line = pathFrom(site, { goals: [road], open, sites: [site] }); assert.ok(Math.hypot(line[0][0] - 14, line[0][1]) < 1e-6); assert.ok(Math.abs(line.at(-1)[0]) < 1e-6); assert.ok(longOf(line) < 15); });
test("a door that looks away: the path goes round its own house and others, never through one", () => {
  const all = [box(1, 20, 0, Math.PI / 2), box(2, 8, 14, 0.4), box(3, 9, -13, 1)], line = pathFrom(all[0], { goals: [road], open, sites: all }); assert.ok(line.length > 10);
  for (const [x, z] of line.slice(1)) for (const one of all) assert.ok(!covers(one, x, z, 0.2), `${x}, ${z} is in house ${one.at}`);
});
test("at a road already: no path; shut in: none at all", () => { const near = box(1, 7.5, 0, -Math.PI / 2); assert.deepEqual(pathFrom(near, { goals: [road], open, sites: [near] }), []); const far = box(1, 30, 0, 0); assert.equal(pathFrom(far, { goals: [road], open: (x) => x > 15, sites: [far] }), null); });
test("a later path may end at an earlier one, and the same buildings give the same paths", () => { const sites = [box(1, 30, 0, -Math.PI / 2), box(2, 34, 16, Math.PI)], one = pathsOf(sites, { goals: [road], open }); assert.equal(one.length, 2); assert.ok(nearestOn(one[0].line, ...one[1].line.at(-1)).far < 0.01 || Math.abs(one[1].line.at(-1)[0]) < 0.01); assert.deepEqual(pathsOf(sites, { goals: [road], open }), one); });
test("where one can't be drawn he is told what is there", () => {
  const say = { sites: [box(4, 40, 0, 0)], town: { x: 0, z: 0, turn: 0, wide: 10, long: 20 }, pad: { x: -30, z: 0, r: 8 }, free: (x, z) => Math.hypot(x - 20, z - 40) > 3, round: 100 }, why = (a, b, kind = "road") => whyNotWay(kind, [a, b], say);
  assert.equal(why([20, -20], [20, 20]), ""); assert.equal(why([-20, 0], [20, 0]), "The town stands here."); assert.equal(why([30, 0], [50, 0]), "Your house 4 stands here."); assert.equal(why([-30, 30], [-30, -30]), "Ships land here."); assert.equal(why([20, 20], [20, 60]), "Something large stands here."); assert.equal(why([70, 20], [70, 120]), "This is too far from the town.");
  assert.ok(away(say.sites[0], 33.5, 0) < HALF.road && whyNotWay("path", [[33, -10], [33, 10]], say) === "" && whyNotWay("road", [[33, -10], [33, 10]], say) !== "");
});
test("what is saved is small and gives the same road", () => { const saved = savedWay({ kind: "road", points: [[1.234, 5.678], [20.04, 7.96]] }); assert.deepEqual(saved, { kind: "road", points: [[1.2, 5.7], [20, 8]] }); });
