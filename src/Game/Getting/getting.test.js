/*! Open Historia — the one way to get anywhere, tried © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { earthNow, onEarthBy, withHimBack, withHimGoing } from "../../runtime/goOnEarth.js";
import { withColonyOn } from "../../runtime/devTools.js";
import { himOn } from "../../runtime/space/age/him.js";
import { coloniesOf } from "../../runtime/space/age/standing.js";
import { waysTo } from "./pickedOn.js";
import { dayPlan, withScheduleEntry, withScheduleHome } from "../../runtime/schedule.js";

const DAY = "2041-01-01", when = { date: DAY };
const life = () => ({ schedule: withScheduleEntry(withScheduleEntry(withScheduleHome(undefined, "London"), { kind: "place", what: "Malibu house", every: "Tuesday", from: "2040-01-01" }), { kind: "routine", what: "Boxing", every: "daily", from: "2040-01-01" }) });

test("he is there the same day, till he says, and his plans go on where he is", () => {
  const world = life(), gone = withHimGoing(world, { where: "Leeds, United Kingdom" }, when); assert.equal(gone.on, DAY);
  assert.deepEqual(earthNow(world, DAY), { where: "Malibu house", went: false, until: "" });
  for (const day of [DAY, "2041-01-05", "2044-06-07"]) { const plan = dayPlan(gone.world, day); assert.equal(plan.where, "Leeds, United Kingdom"); assert.deepEqual(plan.items.map(({ what }) => what), ["Boxing"]); }
  assert.equal(dayPlan(gone.world, "2040-12-31").where, "London"); assert.equal(earthNow(gone.world, DAY).went, true);
  const back = withHimBack(gone.world); assert.deepEqual(earthNow(back.world, DAY), earthNow(world, DAY)); assert.ok(withHimBack(back.world).problem);
});
test("a week is seven days, another place takes the first one's, and living there makes it his home", () => {
  const week = withHimGoing(life(), { where: "Leeds", stay: "7" }, when).world; assert.equal(dayPlan(week, "2041-01-07").where, "Leeds"); assert.equal(dayPlan(week, "2041-01-08").where, "Malibu house");
  const next = withHimGoing(week, { where: "Paris", stay: "open" }, { date: "2041-01-03" }).world; assert.equal(dayPlan(next, "2041-01-04").where, "Paris");
  const lives = withHimGoing(next, { where: "Rome", stay: "lives" }, { date: "2041-01-04" }).world; assert.equal(dayPlan(lives, "2041-01-05").where, "Rome"); assert.equal(earthNow(lives, "2041-01-05").went, false);
});
test("a world with nothing in it, in any year, can be travelled as well", () => {
  for (const date of ["1900-05-01", "2300-01-01"]) { const gone = withHimGoing({}, { where: "New Rosario" }, { date }); assert.equal(gone.problem, undefined); assert.equal(earthNow(gone.world, date).where, "New Rosario"); assert.deepEqual(onEarthBy({}, date), { on: date }); }
  assert.ok(withHimGoing({}, { where: " " }, when).problem);
});
test("on another world: go there, on the way, and walk there once he stands in his city", () => {
  const made = withColonyOn({}, "mars", DAY), world = made.world || made, [colony] = coloniesOf(world, DAY), on = { level: 0, place: "mars", spot: "", colony: colony.id }, first = waysTo(world, on, DAY);
  assert.equal(first.here, false); assert.equal(first.walk, "");
  // (With no ship that can reach it there is no going, and it says why.)
  assert.ok(first.go || first.problem);
  const there = { ...world, hisSpace: { ...world.hisSpace, age: { ...world.hisSpace.age, him: { at: colony.id, since: DAY, left: DAY, due: DAY } } } }; assert.equal(himOn(there, DAY).state, "there");
  const now = waysTo(there, on, DAY); assert.equal(now.here, true); assert.equal(now.walk, colony.id); assert.equal(now.go, "");
  assert.equal(waysTo(there, { ...on, level: 1, colony: "" }, DAY).walk, colony.id);
  // (In his own ship over it he gets no walk: he goes down in it, and gets out.)
  const up = waysTo(there, on, DAY, { seat: "ship" }); assert.equal(up.here, false); assert.equal(up.walk + up.go, ""); assert.equal(waysTo(there, { ...on, level: 1, colony: "" }, DAY, { seat: "ship" }).here, true);
  assert.equal(waysTo(there, on, DAY, { seat: "foot" }).here, true); assert.equal(waysTo(there, on, DAY, { seat: "foot" }).walk, "");
  // (His own ship, where he is: it can be flown from there, and from nowhere he is not.)
  const owns = { ...there, hisSpace: { ...there.hisSpace, age: { ...there.hisSpace.age, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" } } } }; assert.equal(now.mine, false); assert.equal(waysTo(owns, on, DAY).mine, true); assert.equal(waysTo(owns, { ...on, level: 1, colony: "" }, DAY).mine, true); assert.equal(waysTo(owns, { level: 1, place: "orbit", spot: "", colony: "" }, DAY).mine, false);
  const moving = { ...there, hisSpace: { ...there.hisSpace, age: { ...there.hisSpace.age, him: { at: colony.id, since: DAY, left: DAY, due: "2041-02-01" } } } }, way = waysTo(moving, on, DAY); assert.equal(way.on, "2041-02-01"); assert.equal(way.go + way.walk, "");
  assert.equal(waysTo(moving, { level: 1, place: "venus", spot: "", colony: "" }, DAY).on, "", "only the world he is on his way to says so");
  assert.equal(waysTo({}, { level: 1, place: "p:tau-ceti:1", spot: "", colony: "" }, DAY).here, false);
});
