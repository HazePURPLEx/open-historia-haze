/*! Open Historia — the game's own consistency pass after a skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Fork: a live skip put a satellite in orbit with markerOps alone and wrote no rocket launch line, so no launch was
// drawn (2026-12-09). The consistency pass (skipConsistency.js) fills such gaps from the answer's structured facts.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SKIP_CONSISTENCY_RULES, SPACE_BUILD_LAUNCH, consistencyAfterSkip } from "./skipConsistency.js";
import { normalizeStrike, isLaunch } from "../../runtime/strikes.js";

const satellite = { op: "build", marker: { name: "Terminator Ion Cannon Satellite", kind: "orbital weapon", family: "space", ownerCode: "New Republica", lng: -117.96409, lat: 34.44675 } };

test("a structure built in space gets a launch from where it went up, which the game keeps", () => {
  const { strikes, fired } = consistencyAfterSkip({ events: [{ id: "e1", date: "2016-01-02", impacts: { markerOps: [satellite] } }], date: "2016-01-09" });
  assert.equal(strikes.length, 1);
  assert.deepEqual(fired, [{ id: "space-build-launch", strikes: 1 }]);
  const kept = normalizeStrike(strikes[0]);
  assert.ok(kept && isLaunch(kept.weapon));
  assert.equal(kept.owner, "New Republica");
  assert.deepEqual([kept.from.lng, kept.from.lat], [-117.9641, 34.4468]);
});

test("no launch where the event drew its own, for a structure on the ground, or past the room left", () => {
  const own = { id: "e2", impacts: { markerOps: [satellite], strikes: ["New Republica~rocket launch~city: Los Angeles~city: Los Angeles~1~none"] } };
  assert.equal(consistencyAfterSkip({ events: [own] }).strikes.length, 0);
  const ground = { id: "e3", impacts: { markerOps: [{ op: "build", marker: { name: "Rose Collider", kind: "research facility", ownerCode: "New Republica", lng: -118, lat: 34 } }] } };
  assert.equal(consistencyAfterSkip({ events: [ground] }).strikes.length, 0);
  assert.equal(consistencyAfterSkip({ events: [{ id: "e1", impacts: { markerOps: [satellite, satellite] } }], room: 1 }).strikes.length, 1);
});

test("a failing rule is skipped, never the turn; every rule has an id, a sentence and a test", () => {
  const broken = { id: "broken", says: "throws", apply: () => { throw new Error("no"); } };
  assert.equal(consistencyAfterSkip({ events: [{ id: "e1", impacts: { markerOps: [satellite] } }], rules: [broken, SPACE_BUILD_LAUNCH] }).strikes.length, 1);
  for (const rule of SKIP_CONSISTENCY_RULES) assert.ok(rule.id && rule.says && typeof rule.apply === "function");
});

test("the turn runs the pass after the events' own strikes are placed, with the room they leave", () => {
  const gameplay = fs.readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /const consistency = consistencyAfterSkip\(\{\s*events: freshEvents,[\s\S]*?room: Math\.max\(0, STRIKES_PER_TURN_MOST - eventStrikes\.length\),\s*\}\);\s*eventStrikes\.push\(\.\.\.consistency\.strikes\);/);
});
