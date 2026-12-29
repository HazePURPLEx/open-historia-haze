/*! Open Historia — how his ships came to where they are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { whereIs, fleetsOf } from "../../../runtime/space/age/aloft.js";
import { withOrder } from "../../../runtime/space/age/fleets.js";
import { settleSpace } from "../../../runtime/space/program.js";
import { skyOf } from "../spaceView.js";
import { undoRecordChange, withRecordChange } from "../../../runtime/recordChanges.js";
import { alongWay, endsAt, flightOn, glidesOf, goneBy, seenAt, sentAtOnce, WHOLE } from "./glide.js";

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

const dev = (more) => ({ ...base(more), devMode: { on: true, since: DAY } }), one = (world, id) => fleetsOf(world).find((row) => row.id === id), order = { source: "You (Space)", date: DAY, round: 1, player: ME };
test("a fleet that is there the same day flies the whole way all the same, to another star too, and Undo has it back at once", () => {
  const start = dev(), done = withRecordChange(start, told(start, "a", { do: "go", to: "p:tau-ceti:1" }), order); assert.equal(whereIs(one(done, "a"), DAY).from, "p:tau-ceti:1");
  const way = sentAtOnce(seen(start, DAY), seen(done, DAY)).get("a"); assert.deepEqual([way[0].leg.from, way[0].leg.to, way[0].from, way[0].to], ["earth", "p:tau-ceti:1", 0, 1]);
  const flight = flightOn(null, way, 10); flight.at = 10; assert.equal(flight.lasts, WHOLE); assert.equal(seenAt(flight, 10).share, 0); assert.ok(Math.abs(seenAt(flight, 10 + WHOLE / 2).share - 0.5) < 1e-9); assert.equal(seenAt(flight, 10 + WHOLE).share, 1); assert.ok(endsAt(flight, one(done, "a"), DAY));
  const back = undoRecordChange(done, done.recordChanges.at(-1).id).world; assert.equal(whereIs(one(back, "a"), DAY).from, "earth"); assert.equal(sentAtOnce(seen(done, DAY), seen(back, DAY)).size, 0); assert.ok(!endsAt(flight, one(back, "a"), DAY));
});
test("sent on while it is still seen to fly, it goes on from there and jumps nowhere", () => {
  const start = dev(), first = told(start, "a", { do: "go", to: "mars" }), then = told(first, "a", { do: "go", to: "jupiter" }), flight = flightOn(null, sentAtOnce(seen(start, DAY), seen(first, DAY)).get("a"), 0); flight.at = 0;
  const now = seenAt(flight, 2), next = flightOn(flight, sentAtOnce(seen(first, DAY), seen(then, DAY)).get("a"), 2); next.at = 2;
  assert.equal(seenAt(next, 2).share, now.share); assert.equal(seenAt(next, 2).leg.to, "mars"); assert.equal(seenAt(next, 2 + next.lasts).leg.to, "jupiter"); assert.ok(endsAt(next, one(then, "a"), DAY));
});
test("days that go by one a second are one flight at one pace, and a road of a single day is still seen whole", () => {
  let world = told(base(), "a", { do: "go", to: "jupiter" }), date = DAY, flight = null, was = 0; const { leg } = one(world, "a");
  for (let n = 1; n <= 6; n += 1) { const next = new Date(Date.parse(leg.left) + n * 864e5).toISOString().slice(0, 10), then = later(world, date, next), way = glidesOf(seen(world, date), seen(then, next)).fleets.get("a"); flight = flightOn(flight, way, n, n > 1 ? 1 : Infinity); flight.at = n; const at = seenAt(flight, n).share; assert.ok(Math.abs(at - was) < 1e-9 || n === 1, `${at} after ${was}`); was = seenAt(flight, n + 1).share; assert.ok(was >= at); assert.ok(endsAt(flight, one(then, "a"), next)); world = then; date = next; }
  const short = { from: "earth", to: "p:tau-ceti:1", left: DAY, due: "2030-01-02", engine: "warp2" }; assert.equal(flightOn(null, [{ leg: short, from: 0, to: 1 }], 5, 1).lasts, WHOLE);
});
test("rounds that go by faster than they can be seen are left out, and it still ends where it is", () => {
  const out = (n) => ({ leg: { from: "earth", to: "mars", left: `a${n}`, due: `b${n}` }, from: 0, to: 1 }), home = (n) => ({ leg: { from: "mars", to: "earth", left: `c${n}`, due: `d${n}` }, from: 0, to: 1 }); let flight = null;
  for (let n = 0; n < 30; n += 1) { flight = flightOn(flight, [out(n), home(n)], n * 0.25, 0.25); flight.at = n * 0.25; assert.ok(flight.way.length <= 5); assert.ok(flight.lasts <= 8); for (let k = 1; k < flight.way.length; k += 1) assert.equal(flight.way[k].leg.from, flight.way[k - 1].leg.to); }
  assert.equal(seenAt(flight, 100).leg.to, "earth");
});
