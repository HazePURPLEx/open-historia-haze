/*! Open Historia — tests of the crew going about their ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/aboard/about.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { createAbout } from "./about.js";
import { upNow } from "./ofShip.js";
import { INSIDES, roomFor, spotBy } from "./plan.js";

const JOBS = ["pilot", "gunner", "engineer", "doctor"], crewOf = (many, more = {}) => Array.from({ length: many }, (_, n) => ({ id: `c${n}`, job: JOBS[n % 4], hurt: 0, ...more }));

test("however many of them there are, everybody has a place of their own, in either ship", () => {
  for (const inside of Object.values(INSIDES)) {
    const up = upNow(inside, crewOf(30), "2041-03-04"); assert.equal(up.length, roomFor(inside)); const about = createAbout(up, { inside });
    for (let n = 0; n < 6000; n += 1) {
      about.step(0.1); const at = about.folk.flatMap(({ spot, goes }) => [spot, goes].filter(Boolean)); assert.equal(new Set(at).size, at.length, "nobody goes where somebody is");
      for (const { x, z } of about.folk) assert.ok(Math.abs(x) < 2.2 && z > inside.rooms[0].from && z < inside.stern);
    }
  }
});

test("the others take turns by the day, and whoever is hurt has the bed", () => {
  const inside = INSIDES.anvil, crew = crewOf(12); crew[7].hurt = 40; const seen = new Set();
  for (let day = 1; day < 13; day += 1) { const up = upNow(inside, crew, `2041-03-${String(day).padStart(2, "0")}`); assert.ok(up.some(({ id }) => id === "c7")); for (const { id } of up) seen.add(id); } assert.equal(seen.size, 12);
  assert.equal(createAbout(upNow(inside, crew, "2041-03-01"), { inside }).folk.find(({ id }) => id === "c7").spot, "sickbed");
});

test("whoever sits at the controls gets up to talk, faces him, and goes back to it", () => {
  const about = createAbout(crewOf(4)), pilot = about.folk[0], me = { x: 0.1, z: -5.4 }; assert.equal(pilot.spot, "helm");
  about.speaks(pilot, me); for (let n = 0; n < 60; n += 1) about.step(0.05); assert.ok(Math.hypot(pilot.x - me.x, pilot.z - me.z) >= 0.9); assert.ok(Math.abs(Math.sin(pilot.turn - Math.atan2(me.x - pilot.x, pilot.z - me.z))) < 0.05); assert.equal(pilot.speed, 0);
  about.speaks(pilot, null); for (let n = 0; n < 200 && pilot.spot !== "helm"; n += 1) about.step(0.05); assert.equal(pilot.spot, "helm"); const { x, z } = spotBy(INSIDES.bastion, "helm"); assert.ok(Math.hypot(pilot.x - x, pilot.z - z) < 0.01);
});
