/*! Open Historia — a station on the small card of the map, and the way into it: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { withDocked } from "../../../runtime/space/age/police.js";
import { withShipAt } from "../../../runtime/space/age/pilot.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { stationBy } from "../../../runtime/space/age/stations.js";
import { waysTo } from "../../Getting/pickedOn.js";
import { nearSaid } from "../near/nearSaid.js";
import { dockAt, doorOf } from "./door.js";

const DAY = "2060-01-01", ME = "Zed Smith", FIRM = "other:carriers", when = { date: DAY, round: 1 };
const station = (id, name, owner, place, more = {}) => ({ id, name, size: "wheel", owner, place, since: "2050-01-01", people: 900, ...more });
const world = (more = {}) => ({
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, bases: [], age: {
    on: DAY, others: { carriers: { kind: "firm", name: "The Ring Company" } }, stations: [station("s1", "Redwater", FIRM, "mars"), station("s2", "Low Rock", "you", "mars", { size: "outpost", people: 8 }), station("s3", "Later", "you", "mars", { since: "2061-01-01" }), station("s4", "Home", "you", "earth")],
    pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1", at: { place: "mars", lng: 10, lat: 5, landed: false } }, him: { at: "mars", since: DAY, left: DAY, due: DAY }, ...more,
  } },
});
const at = (pick, place = "mars") => ({ level: 1, star: "sun", place, spot: "", colony: "", region: 0, pick }), near = (now, pick, place, seat = "") => nearSaid(now, ME, at(pick, place), DAY, { seat }), acts = (...all) => near(...all).acts.map(({ label }) => label);

test("a station pressed on the map: whose it is, and Dock where his ship is over the same world", () => {
  const now = world(); assert.equal(near(now, "s1").says, "The Ring Company, 900 people"); assert.deepEqual(acts(now, "s1"), ["Dock"]); assert.deepEqual(dockAt(stationBy(now, "s1")), { place: "mars", name: "Redwater", to: "s1", spot: null, dock: true });
  assert.match(near(now, "s3").says, /^Your station, opens on /); assert.deepEqual(acts(now, "s3"), []);
  assert.deepEqual(acts(now, "s4", "orbit"), []); assert.deepEqual(acts(world({ pilot: undefined }), "s1"), []); assert.deepEqual(acts(now, "s1", "mars", "foot"), []);
  assert.doesNotMatch(near(now, "").says, /station/i); assert.doesNotMatch(near(now, "nothing").says, /station/i);
});
test("docked there he goes aboard, or has its counters where it has no street; with his ship out again he docks", () => {
  const into = (id) => { const its = withDocked(world(), id, when, ME); return withShipAt(its.world, { place: "mars", lng: 10, lat: 5, landed: true }, when); };
  assert.deepEqual(acts(into("s1"), "s1"), ["Go aboard"]); assert.deepEqual(acts(into("s1"), "s1", "mars", "foot"), []); assert.deepEqual(acts(into("s2"), "s2"), ["Counters"]); assert.equal(near(into("s2"), "s2").acts[0].key, "s2");
  const out = withShipAt(into("s1"), { place: "mars", lng: 10, lat: 5, landed: false }, when); assert.equal(ageOf(out).him.at, "s1"); assert.equal(doorOf(out, stationBy(out, "s1"), DAY, { player: ME }), "dock");
});
test("a station of another world is somewhere to fly to", () => {
  const { fly, here } = waysTo(world(), at("s4", "orbit"), DAY); assert.equal(here, false); assert.equal(fly.place, "earth"); assert.equal(fly.to, "s4");
  assert.equal(waysTo(world(), at("s1"), DAY).fly, null);
});
