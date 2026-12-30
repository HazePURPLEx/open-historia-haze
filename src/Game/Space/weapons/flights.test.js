/*! Open Historia — superweapons that fly where he presses: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { ageOf } from "../../../runtime/space/age/record.js";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { weaponsIn, weaponsPart } from "../../../runtime/space/age/weapons.js";
import { moverOf } from "../send/movers.js";
import { hopsBegun, lastsFor } from "./flights.js";
import { actsBegun, weaponsSeen } from "./onMap.js";

const HIM = "Ann Bell", DAY = "2070-01-01", when = { date: DAY, round: 3 }, WARP = ["Torch Engine", "Warp One"].map((name) => ({ name, on: "2060-01-01" }));
const world = (weapons, { dev = false, tree = [], ...age } = {}) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e13 } }, character: { settings: { fortuneStat: "fortune" } }, ...(dev ? { devMode: { on: true } } : {}),
  science: { discoveries: ["Rocketry", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) }, hisSpace: { on: DAY, age: { credits: 9e10, on: DAY, tree: { found: tree }, weapons, ...age } },
});
const gun = (more = {}) => ({ id: "weapon-1", kind: "sunderer", name: "The Sunderer", at: "sun", since: "2060-01-01", on: "2061-01-01", ...more });
const press = (from, on, key = "do") => { const its = moverOf(from, HIM, { page: "", pick: "weapon-1" }, when).sees(on); return { its, done: its.acts?.find((one) => one.key === key)?.change(from) }; };

test("the one he has pressed goes where he presses next, to do its work there or only to stand there", () => {
  const start = world([gun()]), { its, done } = press(start, { place: "mars" }); assert.equal(its.state, "goes"); assert.deepEqual(its.acts.map(({ key }) => key), ["do", "go"]); assert.ok(its.days > 0); assert.equal(its.plan.to, "mars");
  const [one] = weaponsIn(done.world); assert.equal(one.leg.place, "mars"); assert.equal(one.leg.due, its.due); assert.equal(one.leg.then.place, "mars"); assert.equal(weaponsIn(press(start, { place: "mars" }, "go").done.world)[0].leg.then, undefined);
  // On the day it is there it takes aim by itself.
  const there = weaponsPart.onDay(done.world, one.leg.due, { player: HIM }).world, now = weaponsIn(there)[0]; assert.equal(now.leg, undefined); assert.equal(now.by, "mars"); assert.equal(now.aim.place, "mars");
  assert.equal(moverOf(start, HIM, { page: "", pick: "" }, when), null); assert.equal(moverOf(done.world, HIM, { page: "", pick: "weapon-1" }, when).sees({ place: "venus" }).state, "no");
});
test("a second press on the world it stands by goes there on the map, where a region is pressed for the Scythe", () => {
  const scythe = world([gun({ kind: "scythe", name: "The Scythe", by: "mars" })]), land = landsOn("mars")[0].id; assert.equal(press(scythe, { place: "mars" }).its.state, "there"); assert.equal(press(scythe, { place: "venus" }).its.state, "goes");
  assert.deepEqual(press(scythe, { place: "mars", spot: land }).its.acts.map(({ key }) => key), ["do"]); assert.equal(press(world([gun({ kind: "knell", name: "The Knell", by: "mars" })]), { place: "mars" }).its.state, "goes");
});
test("over the Earth it only goes to stand, and he is told why", () => {
  const { its } = press(world([gun({ by: "mars" })]), { place: "orbit" }); assert.deepEqual(its.acts.map(({ key, label }) => [key, label]), [["go", "Fly there"]]); assert.equal(its.note, "The Earth can't be destroyed.");
});
test("where its work can't be done any more once it is there, it stands there and says why", () => {
  const sent = press(world([gun()]), { place: "mars" }).done.world, due = weaponsIn(sent)[0].leg.due; sent.hisSpace.age.gone = { mars: "2070-01-02" };
  const { world: next } = weaponsPart.onDay(sent, due, { player: HIM }); assert.equal(weaponsIn(next)[0].by, "mars"); assert.equal(weaponsIn(next)[0].aim, undefined); assert.match(ageOf(next).told.at(-1).says, /can't do it: It is gone already/);
});
test("in Dev mode it is there the same day and the world is gone, and the map shows the flight first", () => {
  const start = world([gun()], { dev: true }), { its, done } = press(start, { place: "mars" }); assert.equal(its.days, 0); assert.equal(done.problem, undefined); assert.ok(ageOf(done.world).gone.mars);
  const [hop] = hopsBegun(weaponsSeen(start, DAY), weaponsSeen(done.world, DAY)); assert.deepEqual([hop.from, hop.to], [{ star: "sun", by: "" }, { star: "sun", by: "mars" }]);
});
test("a long road ends in a flight in from the stars; one on its road, and one that stays, isn't seen to set off again", () => {
  const seen = (more, day = DAY) => weaponsSeen(world([gun(more)], { tree: WARP }), day), away = seen({ leg: { from: "sun", to: "sirius", left: DAY, due: "2070-09-01", engine: "warp" } }), here = seen({ at: "sirius" });
  const [hop] = hopsBegun(away, here); assert.equal(hop.late, true); assert.deepEqual([hop.from.star, hop.to.star], ["sun", "sirius"]); assert.deepEqual(hopsBegun(seen({}), away), []); assert.deepEqual(hopsBegun(here, here), []);
  const going = seen({ leg: { from: "sun", to: "sun", place: "mars", left: DAY, due: "2070-03-01", engine: "fusion" } }); assert.equal(going.roads.length, 0); assert.equal(going.ships[0].leg.place, "mars"); assert.deepEqual(hopsBegun(seen({}), going), []); assert.equal(hopsBegun(going, seen({ by: "mars" })).length, 1);
});
test("a Long Stone that is used up is still seen to fly to where it struck", () => {
  const start = world([gun({ kind: "stone", name: "The Long Stone" })], { dev: true }), land = "copernicus", { done } = press(start, { place: "moon", spot: land }); assert.equal(done.problem, undefined); assert.deepEqual(weaponsIn(done.world), []);
  const was = weaponsSeen(start, DAY), are = weaponsSeen(done.world, DAY), [hop] = hopsBegun(was, are); assert.equal(hop.used, true); assert.equal(hop.to.by, "moon"); assert.equal(actsBegun(was, are)[0].kind, "stone");
});
test("comets and a Core Thief that do it at once are seen at it all the same", () => {
  for (const kind of ["comets", "thief"]) { const start = world([gun({ kind })], { dev: true }), { done } = press(start, { place: "mars" }); assert.equal(done.problem, undefined); assert.deepEqual(actsBegun(weaponsSeen(start, DAY), weaponsSeen(done.world, DAY)).map((one) => [one.kind, one.place]), [[kind, "mars"]]); }
});
test("no flight is over before it is seen, or keeps him waiting", () => { for (const far of [0, 0.1, 1, 9]) assert.ok(lastsFor(far, false) >= 2.5 && lastsFor(far, false) <= 6); assert.equal(lastsFor(1, true), 7); });
