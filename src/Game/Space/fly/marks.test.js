/*! Open Historia — tests for what he can land at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/fly/marks.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { landingsOn } from "./marks.js";
import { homeOf } from "../../../runtime/space/age/homes.js";
import { withKnown } from "../../../runtime/space/age/others.js";

const DAY = "2030-01-01", base = (id, place) => ({ id, name: id, place, since: "2029-01-01", people: 6, parts: [], adds: [] });
const world = { science: { discoveries: ["Rocketry", "Life Support"].map((name) => ({ name, status: "known" })) }, hisSpace: { site: { name: "Kourou", lng: -52, lat: 5, own: true }, bases: [base("High House", "orbit"), base("Tranquil", "moon")] } };

test("over the Earth there are the launch site and his stations, each somewhere of its own", () => {
  const all = landingsOn(world, "earth", DAY); assert.deepEqual(all.map((one) => [one.key, one.name, Boolean(one.dock)]), [["", "Kourou", false], ["High House", "High House", true]]);
  assert.notEqual(all[0].lng, all[1].lng);
});
test("on another world there are his bases first, and the open ground; with none of his, only the ground", () => {
  const moon = landingsOn(world, "moon", DAY); assert.equal(moon[0].key, "Tranquil"); assert.equal(moon.at(-1).key, "moon"); assert.ok(moon.every((one) => Number.isFinite(one.lng) && Number.isFinite(one.lat)));
  for (const place of ["mars", "venus", "jupiter", "pluto", "ceres"]) { const [only, more] = landingsOn(world, place, DAY); assert.equal(only.key, place); assert.ok(only.name); assert.equal(more, undefined); }
});
test("the ships of a people he has met watch over a home of theirs that has no station", () => {
  const hurn = homeOf("hurn"), met = withKnown(world, "hurn", "met", DAY), of = (its, place) => landingsOn(its, place, DAY).filter((one) => one.watch);
  assert.equal(of(world, hurn).length, 0); assert.deepEqual(of(met, hurn).map((one) => [one.key, one.watch, Boolean(one.dock)]), [[hurn, "shadow", false]]); assert.equal(of(met, "mars").length, 0);
  const theirs = withKnown(world, "liss", "met", DAY), station = { ...theirs, hisSpace: { ...theirs.hisSpace, age: { ...theirs.hisSpace.age, stations: [{ id: "ring", name: "Ring", size: "twin", owner: "other:liss", place: homeOf("liss"), since: DAY, people: 10 }] } } };
  assert.equal(of(theirs, homeOf("liss"))[0].watch, "golden"); assert.equal(of(station, homeOf("liss")).length, 0);
});
