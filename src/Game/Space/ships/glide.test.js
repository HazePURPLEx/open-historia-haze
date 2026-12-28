/*! Open Historia — how his ships came to where they are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { whereIs, fleetsOf } from "../../../runtime/space/age/aloft.js";
import { withOrder } from "../../../runtime/space/age/fleets.js";
import { settleSpace } from "../../../runtime/space/program.js";
import { skyOf } from "../spaceView.js";
import { alongWay, glidesOf, goneBy } from "./glide.js";

const ME = "Zed Smith", DAY = "2030-01-01", when = { date: DAY, round: 1 };
const found = ["Rocketry", "Reusable Rockets", "Orbital Dock", "Cruisers", "Fusion Engine", "Torch Engine"].map((name) => ({ name, on: "2029-01-01" }));
const fleet = (id, at, ships) => ({ id, name: id, colour: "gold", at, ships });
const base = (more = {}) => ({ person: { name: ME }, character: { cash: 9e12, ledger: [] }, hisSpace: { on: DAY, craft: [], bases: [], age: { on: DAY, tree: { found }, fleets: [fleet("a", "earth", { cruiser: 2 }), fleet("b", "earth", { freighter: 3 })], colonies: [], ...more } } });
const told = (world, id, order) => { const done = withOrder(world, ME, id, order, when); assert.ok(!done.problem, done.problem); return done.world; };
const seen = (world, date) => ({ world, date, player: ME, sky: skyOf(world, ME, date) });
const later = (world, from, to) => settleSpace(world, ME, from, to).world;
// Each part begins where the one before it ended, and the whole of it ends where the fleet is.
const right = (way, world, id, date) => {
  for (let n = 1; n < way.length; n += 1) { assert.equal(way[n - 1].to, 1); assert.equal(way[n].from, 0); assert.equal(way[n].leg.from, way[n - 1].leg.to); }
  const now = whereIs(fleetsOf(world).find((one) => one.id === id), date), end = alongWay(way, 1);
  if (now.state === "flying") { assert.equal(end.leg.to, now.to); assert.equal(end.share, now.part); } else { assert.equal(end.leg.to, now.from); assert.equal(end.share, 1); }
};

test("a fleet goes along its road from where it was to where it is, and into port where it has arrived", () => {
  const world = told(base(), "a", { do: "go", to: "jupiter" }), { leg } = fleetsOf(world)[0], day = (n) => new Date(Date.parse(leg.left) + n * 864e5).toISOString().slice(0, 10);
  const mid = later(world, DAY, day(2)), way = glidesOf(seen(world, DAY), seen(mid, day(2))).fleets.get("a");
  assert.equal(way.length, 1); assert.equal(way[0].from, 0); assert.ok(way[0].to > 0 && way[0].to < 1); right(way, mid, "a", day(2));
  const end = later(mid, day(2), "2031-06-01"), on = glidesOf(seen(mid, day(2)), seen(end, "2031-06-01")).fleets.get("a");
  assert.equal(on[0].from, way[0].to); right(on, end, "a", "2031-06-01");
  assert.equal(glidesOf(seen(end, "2031-06-01"), seen(end, "2031-07-01")).fleets.size, 0);
});
test("one that trades there and back ends where it is, however many rounds went by", () => {
  const start = told(base({ colonies: [{ id: "c1", name: "Ares", place: "mars", since: "2029-01-01", people: 50000, plots: [] }] }), "b", { do: "trade", from: "earth", to: "c1" });
  let world = start, date = DAY, some = 0;
  for (const next of ["2030-01-02", "2030-01-09", "2030-02-01", "2030-02-20", "2030-06-01", "2031-01-01", "2031-01-20", "2031-02-02"]) { const then = later(world, date, next), way = glidesOf(seen(world, date), seen(then, next)).fleets.get("b"); if (way) { some += 1; assert.ok(way.length <= 3); right(way, then, "b", next); } world = then; date = next; }
  assert.ok(some > 5);
});
test("what happened is still to be read: the date is there first, and then the world, and it goes on from where it was shown", () => {
  const world = told(base(), "a", { do: "go", to: "mars" }), date = "2031-01-01", then = later(world, DAY, date), first = glidesOf(seen(world, DAY), seen(world, date)).fleets.get("a");
  assert.equal(alongWay(first, 1).share, 1); assert.equal(alongWay(first, 0).share, 0); assert.equal(glidesOf(seen(world, date), seen(then, date)).fleets.size, 0);
});
test("nothing glides where he goes back, gives an order, or another person is looked at", () => {
  const world = told(base(), "a", { do: "go", to: "mars" }), then = later(world, DAY, "2030-02-01");
  assert.ok(!goneBy(seen(then, "2030-02-01"), seen(world, DAY))); assert.equal(glidesOf(seen(then, "2030-02-01"), seen(world, DAY)).fleets.size, 0);
  assert.equal(glidesOf(seen(base(), DAY), seen(world, DAY)).fleets.size, 0); assert.ok(!goneBy(seen(world, DAY), { ...seen(then, "2030-02-01"), player: "Somebody Else" }));
});
test("his craft go there and come back the same way", () => {
  const probe = { id: "p", name: "Scout", kind: "crew", to: "moon", people: 3, engine: "rocket", left: "2030-01-02", due: "2030-01-05", back: { left: "2030-01-15", due: "2030-01-18", engine: "rocket" } }, world = { ...base(), hisSpace: { ...base().hisSpace, craft: [probe] } };
  const way = glidesOf(seen(world, DAY), seen(world, "2030-01-10")).craft.get("p").way; assert.equal(way.length, 1); assert.deepEqual([way[0].from, way[0].to], [0, 1]);
  assert.equal(glidesOf(seen(world, DAY), seen(world, "2030-03-01")).craft.get("p").way.length, 2); assert.equal(glidesOf(seen(world, "2030-01-06"), seen(world, "2030-01-10")).craft.size, 0);
});
test("the way is gone along at one pace from its beginning to its end", () => {
  const way = [{ from: 0.5, to: 1, leg: 1 }, { from: 0, to: 0.5, leg: 2 }]; assert.deepEqual([0, 0.25, 0.75, 1].map((t) => { const { leg, share } = alongWay(way, t); return [leg, share]; }), [[1, 0.5], [1, 0.75], [2, 0.25], [2, 0.5]]);
});
