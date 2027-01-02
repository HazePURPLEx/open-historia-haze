/*! Open Historia — tests of what he has found on empty planets © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { Vector3 } from "three";
import { placedAt, skyOf } from "../../../Game/Space/made/finds/inGame.js";
import { siteOn } from "../../../Game/Space/land/way.js";
import { layOut } from "../../../Game/Space/made/finds/layOut.js";
import { createOuting } from "../../../Game/Space/made/finds/outing.js";
import { createLand } from "../../../Game/Space/made/land.js";
import { madeOf } from "../../../Game/Space/made/ofPlace.js";
import { ageOf } from "./record.js";
import { outingOn, stormRules, withOuting } from "./outings.js";
import { relicsOf } from "./relics.js";

const B = "p:trappist-1:1", say = madeOf(B), land = createLand(say), when = { date: "2060-01-15", round: 3 }, world = { hisSpace: { on: when.date, age: { on: when.date } } }, its = { lng: 20.1234567, lat: -8, turn: 30, found: ["star"], open: false, home: false }, again = (one) => JSON.parse(JSON.stringify(one));
test("what he has found stays found, and nothing is kept of a planet with nothing to find", () => {
  assert.equal(outingOn(world, B), null); assert.equal(withOuting(world, "mars", its, when), world); const now = again(withOuting(world, B, its, when)); assert.deepEqual(outingOn(now, B), { ...its, lng: 20.123457 }); assert.deepEqual(ageOf(now).relics, ageOf(world).relics);
});
test("the clock is a relic once it is aboard, and only once", () => {
  const all = { ...its, found: ["star", "clock"], open: true, home: true }, one = again(withOuting(world, B, all, when)); assert.deepEqual(ageOf(one).relics, { [`${B}#clock`]: { on: when.date, is: "clock" } }); assert.match(relicsOf(one)[0].name, /eleven hours/);
  const sold = { ...one, hisSpace: { ...one.hisSpace, age: { ...one.hisSpace.age, relics: {} } } }; assert.deepEqual(ageOf(withOuting(sold, B, all, when)).relics, {}); // (Sold, it doesn't come back.)
});
test("the storm goes by the numbers of the rules page, also where they are taken out", () => {
  const { storm, suit, push, blind, sleeps } = stormRules({}); assert.deepEqual([storm.calm, storm.comes, storm.blows, suit.lasts, suit.mends, push, blind, sleeps], [95, 34, 90, 45, 9, true, true, true]);
  const his = stormRules({ builtInRules: JSON.stringify({ "f-storm-calm": "", "f-suit-lasts": "", "f-pillars": "", "f-storm-blows": "20" }) }), o = createOuting(layOut(land, say.start), { rules: his }), out = { x: 1e5, z: 1e5, sheltered: false, driving: false }; assert.equal(his.sleeps, false); assert.equal(his.storm.blows, 20);
  for (let t = 0; t < 2000; t += 0.1) assert.deepEqual(o.step(0.1, out), []); assert.equal(o.it.storm, "calm"); // (No storm comes any more.)
  const lasts = createOuting(layOut(land, say.start), { rules: stormRules({ builtInRules: JSON.stringify({ "f-suit-lasts": "" }) }) }); for (let t = 0; t < 600; t += 0.1) assert.ok(!lasts.step(0.1, out).includes("swept")); // (His suit holds for ever.)
});
test("counted from another place, the finds stand where they stood", () => {
  const ball = { r: 500, km: 11.5 }, own = siteOn({ lng: 20, lat: 8, ...ball }), other = siteOn({ lng: 20.06, lat: 8.03, ...ball }), one = { x: 300, z: -400, y: 5, turn: 0.4 }, places = { hall: { ...one }, pillars: [{ x: 320, z: -430, y: 5, turn: 1 }] }, first = structuredClone(places), { hall } = places;
  placedAt(places, first, own, other, () => 7); assert.equal(places.hall, hall); assert.equal(hall.y, 7); const there = (site, { x, z }) => site.there(new Vector3(x, 0, z)).normalize(), off = there(own, first.hall).angleTo(there(other, hall)) * ball.r * ball.km * 1000; assert.ok(off < 3, `${off}`);
  const gap = (p) => Math.hypot(p.hall.x - p.pillars[0].x, p.hall.z - p.pillars[0].z); assert.ok(Math.abs(gap(places) - gap(first)) < 0.1); placedAt(places, first, own, own, () => 5); assert.ok(Math.hypot(hall.x - one.x, hall.z - one.z) < 1e-6); assert.ok(Math.abs(hall.turn - one.turn) < 1e-9);
});
test("the sky is as it was once the storm is over, also where the sun has moved on meanwhile", () => {
  const three = (...v) => ({ value: new Vector3(...v) }), all = { airy: { value: { x: 0, y: 1, z: 0.0003 } }, thins: { value: { x: 0.0007 } }, dustHigh: three(0.4, 0.3, 0.2), dustLow: three(0.5, 0.4, 0.3), halo: three(1, 1, 1), sunTint: three(1, 0.9, 0.8) }, light = { intensity: 3 }, dim = { intensity: 1 }, scene = { environmentIntensity: 0.5 };
  const sky = skyOf({ all, light, dim, scene }, [0.8, 0.5, 0.3]), said = () => JSON.stringify([all.airy.value, all.thins.value, all.dustHigh.value, all.dustLow.value, all.halo.value, all.sunTint.value, light, dim, scene]), before = said(); sky.set(1, 0); assert.ok(light.intensity < 1); assert.ok(all.airy.value.z > 0.02); sky.put(); sky.put(); assert.ok(light.intensity > 0.8);
  sky.set(0, 0); assert.equal(said(), before); sky.set(0.5, 0); light.intensity = 2; sky.put(); sky.set(0, 0); assert.equal(light.intensity, 2); // (The game has set it itself.)
});
