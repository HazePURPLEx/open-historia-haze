/*! Open Historia — checks: the ships at the Liss' home travel, none meets another or the ring, and one can't fly through them, the portal or the yard © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { Vector3 } from "three";
import { METRES } from "../../../../../runtime/space/shipSizes.js";
import { hangs, keepOff } from "../../../stations/near.js";
import { hungRound } from "../../system/hung.js";
import { PORTAL, WORLDS, YARD } from "../../system/stands.js";
import { shapesReady } from "./ring.js";
import { DOOR, LOOKS, PERIOD, sailingReady } from "./sailing.js";
import { createRingSolid } from "./solid.js";

const MIL = 7.1, SIZE = 1109.53, { at, turn } = hangs(new Vector3(-0.7311, 0.6197, -0.2850).normalize(), 1190 / 1.10953), ABOUT = { station: { at, turn, there: true }, begin: [-673.5, 582.2, -680.6], low: 20.7 };
const each = (sails, step, tell) => { const poses = sails.newPoses(); for (let t = 0; t < PERIOD; t += step) { sails.posesAt(t, poses); tell(t, poses); } };
test("a ship is as large as is said of it", async () => { const shapes = await shapesReady(); for (const [look, { size, reach }] of Object.entries(LOOKS)) { const box = shapes[look][0][0].boundingBox || (shapes[look][0][0].computeBoundingBox(), shapes[look][0][0].boundingBox); ["x", "y", "z"].forEach((k, n) => { const most = Math.max(-box.min[k], box.max[k]) * size; assert.ok(most <= reach[n] * 1.01 && most > reach[n] * 0.9, `${look} ${k}: ${most}, said ${reach[n]}`); }); } });
test("nobody lies still but at a quay, nobody goes into the ring, the world or another", async () => {
  const sails = await sailingReady(ABOUT), { ships } = sails, solid = createRingSolid(await shapesReady(), MIL), p = new Vector3(); while (!solid.work(100)); assert.ok(ships.length > 120 && ships.length < 200, `${ships.length}`); const lay = new Set(), moved = new Set();
  each(sails, 1, (t, poses) => poses.forEach((pose, n) => {
    if (!pose.on) return; const { look, reach: [w, h, l], does, way } = ships[n], who = `${does} ${look} ${n} at ${t}`; assert.ok(pose.at.length() > 1010, `${who}: in the sea`); let near = Infinity; for (const k of [-0.9, -0.45, 0, 0.45, 0.9]) { p.copy(pose.at).addScaledVector(pose.z, k * l).multiplyScalar(MIL); near = Math.min(near, solid.off(p.x, p.y, p.z) / MIL); }
    assert.ok(near > (look === "great" ? h * 0.65 : Math.min(w, 3) * 0.8), `${who}: ${near} from the ring`); if (pose.quick > 5) moved.add(n); if (pose.quick < 0.3) { lay.add(n); assert.ok(["line", "freight"].includes(does) && near < 14, `${who} lies in empty space, ${near}`); } void way;
    for (let m = 0; m < n; m += 1) if (poses[m].on && ships[m].group !== ships[n].group) { const far = poses[m].at.distanceTo(pose.at), least = Math.min(...ships[m].reach) + Math.min(w, h, l); assert.ok(far > least, `${who} meets ${ships[m].does} ${ships[m].look} ${m}: ${far}`); }
  }));
  assert.equal(moved.size, ships.length); assert.ok(lay.size > 40);
});
test("the portal stands open whenever one goes through, and is shut in between", async () => { const sails = await sailingReady(ABOUT), had = new Map(); let through = 0, shut = 0; each(sails, 0.5, (t, poses) => { const open = sails.openAt(t); if (open === 0) shut += 1; poses.forEach((pose, n) => { if (!sails.ships[n].door) return; const side = pose.on && pose.at.distanceTo(new Vector3(...DOOR.at)) < 300 ? pose.at.toArray().reduce((sum, v, k) => sum + (v - DOOR.at[k]) * DOOR.way[k], 0) : null; if (side !== null && Math.abs(side) < 20) { assert.equal(open, 1, `${t}`); if (had.get(n) * side < 0) through += 1; } had.set(n, side); }); }); assert.ok(through >= 10, `${through}`); assert.ok(shut > 200, `${shut}`); });
// (He flies from one place to another as the flight has it: a step, then kept out of what is solid.)
const flight = (docks, meets) => (from, to, quick = 120) => { const one = { at: from.clone(), way: new Vector3() }, way = to.clone().sub(from).normalize(), last = new Vector3(NaN, 0, 0); let touched = false; for (let n = 0; n < 60 * 60 && one.at.distanceTo(to) > quick / 50; n += 1) { one.way.copy(way).multiplyScalar(quick); one.at.addScaledVector(one.way, 1 / 60); touched = meets(one, last) || touched; if (one.at.clone().sub(from).dot(way) > to.distanceTo(from)) break; } return { off: one.at.distanceTo(to), touched }; };
test("one can't fly through a warship, the portal's frame or its shells when it is shut; its way through is open", async () => {
  const docks = (await hungRound(WORLDS.portal, null, ABOUT))({ size: SIZE, metres: METRES }); docks.group.updateMatrixWorld(true); while (!docks.solid.work(100)); while (!docks.ships.work(100)); const middle = new Vector3(), space = { space: { at: middle, turn: docks.group.quaternion, half: SIZE * (docks.solid.half + 0.1), room: ({ x, y, z }) => docks.solid.off(x, y, z) } }, by = flight(docks, (one, last) => keepOff(space, one, 8, 0, { last }));
  const [ring, works] = docks.all, door = new Vector3(...PORTAL.at).multiplyScalar(SIZE), ahead = new Vector3(...PORTAL.forward), side = ahead.clone().cross(new Vector3(0, 1, 0)).normalize(), km = 1000 / METRES, at = (k, x) => door.clone().addScaledVector(ahead, k).addScaledVector(side, x * km); assert.ok(docks.solid.half > 3.4);
  works.paint.all.fold.value = 1; assert.equal(by(at(300, 0), at(-300, 0)).touched, false, "open"); assert.ok(by(at(300, 3.46 * PORTAL.size), at(-300, 3.46 * PORTAL.size)).touched, "its frame"); works.paint.all.fold.value = 0; assert.ok(by(at(400, 0.6), at(-300, 0.6)).touched, "shut");
  // (A ship of each kind that is solid, wherever it is just now.)
  const K = SIZE / 1000, sails = await sailingReady(ABOUT); sails.posesAt(100, ring.poses); for (const look of ["lance", "warden", "great", "carrier"]) { const n = ring.who.findIndex((one, k) => one.look === look && ring.poses[k].on), pose = ring.poses[n], far = LOOKS[look].reach[0] + 30, to = (s) => pose.at.clone().addScaledVector(pose.y, s * far).multiplyScalar(K); const ends = flight(docks, (one) => docks.ships.keepOff(one, 8, middle))(to(1), to(-1)); assert.ok(ends.touched, look); }
  docks.dispose();
});
test("the yard and the mirrors are solid", async () => { for (const [key, spot] of [["yard", new Vector3(...YARD.at)], ["mirrors", null]]) { const docks = (await hungRound(WORLDS[key]))({ size: SIZE, metres: METRES }); while (!docks.solid.work(100)); const m = (SIZE * METRES) / 1000; let inside = 0; const middle = spot ? [spot.clone().multiplyScalar(1000 * m)] : []; if (key === "yard") { for (let x = -400; x <= 400; x += 4) inside += docks.solid.off(middle[0].x + x, middle[0].y, middle[0].z) < 1; assert.ok(inside > 2, `${inside}`); } assert.ok(docks.solid.off(0, 0, 0) > 0 && docks.solid.half < 3.6, `${docks.solid.half}`); docks.dispose(); } });
