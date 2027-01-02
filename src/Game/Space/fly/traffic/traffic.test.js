/*! Open Historia — tests of the ships that travel about the peoples' worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { Vector3 } from "three";
import { GREAT_HOMES } from "../../../../runtime/space/age/homes.js";
import { ROUNDS as GUARD } from "../../races/guard.js";
import { readFleetShip, TRAVELLERS } from "../../ships/fleetShips.js";
import { hangs } from "../../stations/near.js";
import { partOf, travelHere } from "./here.js";
import { fitted } from "./lanes.js";
import { CALLINGS, PEOPLES, REACH, travelAt } from "./peoples.js";
import { PERIOD, planOf, poseNew, poseOf, QUAY, shipsOf } from "./plan.js";
import { createPolice } from "./police.js";

const RAD = Math.PI / 180, on = (lng, lat) => new Vector3(Math.sin(lng * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), Math.cos(lng * RAD) * Math.cos(lat * RAD)), run = (rows) => { const work = fitted(rows); let step = work.next(); while (!step.done) step = work.next(); return step.value; };
const flown = (people, r, low, more = {}) => { const station = hangs(on(24, 37), r + low + 60), begin = on(0, 30).multiplyScalar(r * 1.09 + 34), travel = { ...travelAt([{ place: "x", owner: `other:${people}`, calling: "capital" }], "x"), ...more.travel }, plan = planOf({ travel, station, begin, r, low, ...more }); return { station, plan, ships: shipsOf(run(plan.rows)) }; };

test("every people of a home has its ships, and each of them a file that is no larger than it says", () => {
  for (const { people } of Object.values(GREAT_HOMES)) assert.ok(PEOPLES[people], people);
  for (const [people, { flies, quay }] of Object.entries(PEOPLES)) { for (const { ship } of flies) assert.ok(REACH[ship], `${people} ${ship}`); for (const key of [...flies.map((one) => one.ship), ...(quay ? [quay] : [])]) assert.ok(TRAVELLERS.includes(key), key); }
  for (const key of TRAVELLERS) {
    const file = fs.readFileSync(new URL(`../../../../../public/space-age/fleet-ships/${key}.bin`, import.meta.url)), ship = readFleetShip(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)), { places } = ship.parts.near, half = [0, 0, 0]; assert.ok(ship.parts.far, key);
    for (let n = 0; n < places.length; n += 1) half[n % 3] = Math.max(half[n % 3], Math.abs(places[n])); if (REACH[key]) half.forEach((v, k) => assert.ok(v <= REACH[key][k] + 0.06 && v > REACH[key][k] * 0.75, `${key} ${k}: ${v}`));
  }
});

for (const people of Object.keys(PEOPLES)) test(`the ships of the ${people} never meet, and keep off the ground, the station and those that go round it`, () => {
  for (const [r, low] of [[1300, 26], [595, 20]]) {
    const { station, ships } = flown(people, r, low), poses = ships.map(poseNew), q = new Vector3(), back = station.turn.clone().invert(), up = new Vector3(); assert.ok(ships.length >= (people === "ouranth" ? 6 : 45), `${ships.length}`);
    for (let t = 0; t < PERIOD; t += 1.5) {
      const there = ships.filter((one, n) => poseOf(one, t, (one.pose = poses[n])));
      for (const [n, one] of there.entries()) {
        const { at, s } = one.pose, [w, h, l] = one.reach, wide = Math.max(w, l), high = at.length() - r - low, lands = one.ends.includes("ground") && (s < 30 || s > one.way.seconds - 30); if (!lands) assert.ok(high > h, `${one.ship} ${one.does} at the ground: ${high}`);
        q.copy(at).sub(station.at).applyQuaternion(back); const off = Math.hypot(q.x, q.z); if (!["errand", "visit"].includes(one.does)) assert.ok(off > 30 + wide || Math.abs(q.y) > 34 + h, `${one.ship} ${one.does} in the station: ${off}`);
        for (const [far, over, , , tip] of GUARD) { const y = q.y - over - Math.sin(Math.atan2(q.z, q.x)) * far * tip; assert.ok((off - far) ** 2 / (wide + 12) ** 2 + y ** 2 / (h + 3) ** 2 >= 1, `${one.ship} ${one.does} where a guard goes`); }
        up.copy(at).normalize(); for (let k = n + 1; k < there.length; k += 1) { const its = there[k]; if (its.group === one.group) continue; q.copy(its.pose.at).sub(at); const d = q.lengthSq(), wide_ = wide + Math.max(its.reach[0], its.reach[2]); if (d > wide_ * wide_) continue; const y = q.dot(up); assert.ok((d - y * y) / wide_ ** 2 + y ** 2 / (h + its.reach[1]) ** 2 >= 0.98, `${one.ship} ${one.does} meets ${its.ship} ${its.does} at ${t}`); }
      }
    }
  }
});

test("those that greet him are all there, and the watch flies beside the great one", () => {
  for (const people of ["liss", "hurn", "ouranth", "thrum", "velune", "kessari", "ordin", "naiun", "green"]) for (const [r, low] of [[1300, 26], [1110, 23], [595, 20]]) {
    const { ships } = flown(people, r, low), greets = PEOPLES[people].flies.filter((row) => row.does === "greet"), there = ships.filter((one) => one.does === "greet"), pose = poseNew(), at = (key) => { assert.ok(poseOf(there.find((one) => one.ship === key), 5.2, pose), `${key} ${r}`); return pose.at.clone(); }, { ship, with: great } = greets.find((row) => row.pass === "along");
    for (const row of greets) assert.ok(there.some((one) => one.ship === row.ship), `${row.ship} ${r}`); assert.ok(at(ship).distanceTo(at(great)) < 45);
  }
});
test("where a ship is follows from the time alone, and all of it begins anew after PERIOD", () => { const { ships } = flown("hurn", 700, 20), a = poseNew(), z = poseNew(); for (const one of ships) for (const t of [3, 200, 511]) { assert.equal(poseOf(one, t, a), poseOf(one, t + PERIOD, z)); if (poseOf(one, t, a)) assert.ok(a.at.distanceTo(z.at) < 1e-3); } });
test("those that call lie still at a berth of the quay", () => { const { ships, plan } = flown("liss", 1110, 23), one = ships.find(({ does }) => does === "call"), pose = poseNew(); let still = 0; for (let t = 0; t < PERIOD; t += 0.5) if (poseOf(one, t, pose) && pose.way.length() < 0.01) { still += 0.5; const off = pose.at.clone().sub(plan.quay.at).applyQuaternion(plan.quay.turn.clone().invert()); assert.ok(QUAY.berths.some(({ h, side }) => Math.abs(off.y - h) < 1 && Math.abs(off.z - side) < 1 && Math.abs(off.x) < 1)); } assert.ok(still > 60); });
test("less goes about a small colony, more watch keeps a fortress, and nobody is where nobody lives", () => {
  const rows = [{ place: "a", owner: "other:liss", calling: "capital" }, { place: "b", owner: "other:liss", calling: "farm", folk: 4000 }, { place: "c", owner: "other:hurn-2", calling: "fortress" }, { place: "d", owner: "him" }], many = (place) => { const travel = travelAt(rows, place); return shipsOf(run(planOf({ travel, station: hangs(on(24, 37), 800), begin: on(0, 30).multiplyScalar(850), r: 700, low: 20 }).rows)).length; };
  assert.ok(many("b") < many("a") * 0.75); assert.equal(travelAt(rows, "c").people, "hurn"); assert.ok(travelAt(rows, "c").much.watch > 1); assert.equal(travelAt(rows, "d"), null); assert.equal(travelAt(rows, "nowhere"), null); assert.ok(CALLINGS.capital);
});
test("through a door they come out one way and go in the other", () => { const door = { at: [0, 1500, 900], forward: [0, 0, -1] }, { ships } = flown("liss", 1110, 23, { door }), calls = ships.filter((one) => one.does === "call"), pose = poseNew(); assert.ok(calls.length); for (const one of calls) { assert.deepEqual(one.ends, ["door", "door"]); assert.ok(poseOf(one, one.from + 0.6 + one.way.round, pose)); assert.ok(pose.at.distanceTo(new Vector3(...door.at)) < 40 && pose.way.z < 0); assert.ok(poseOf(one, one.from + one.way.seconds - 0.6 + one.way.round, pose)); assert.ok(pose.at.distanceTo(new Vector3(...door.at)) < 40 && pose.way.z > 0); } });
test("only a home of somebody he has met has ships", () => { const [place] = Object.entries(GREAT_HOMES).find(([, { people }]) => people === "liss"), date = "2190-01-01"; assert.equal(travelHere({}, place, date), null); assert.equal(travelHere({}, "earth", date), null); assert.ok(partOf(date) >= 0 && partOf(date) < 8 && partOf("") === 0); });
test("one of the watch comes to look at a stranger, stays beside him, and goes back to its round", () => {
  const { ships } = flown("kessari", 1180, 24), watch = ships.filter((one) => one.does === "beat").map((one, n) => ({ ...one, n, pose: poseNew(), on: false })), police = createPolice(), him = { at: on(0, 30).multiplyScalar(1320), way: new Vector3(), turn: watch[0].pose.turn.clone(), busy: false }, seen = new Set(); let least = Infinity;
  for (let t = 0; t < 240; t += 1 / 20) { for (const one of watch) one.on = poseOf(one, t, one.pose); const now = police.step(watch, him, 1 / 20, [], 1210); seen.add(now.does); if (now.who >= 0) least = Math.min(least, now.at.distanceTo(him.at)); } assert.ok(["comes", "looks", "goes"].every((one) => seen.has(one)), [...seen].join()); assert.ok(least > 6 && least < 30, `${least}`);
});
