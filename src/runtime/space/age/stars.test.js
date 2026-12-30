/*! Open Historia — the near stars, their worlds, and his ships among them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { SKIN_KEYS } from "../../../Game/Space/globes.js";
import { PLACES, placeAt, placeName, placeSaid } from "../places.js";
import { settleSpace } from "../program.js";
import { coloniesOf, colonyOn, priceOfDistrict, withDistrict } from "./colony.js";
import { fleetAt, fleetNamed, withOrder } from "./fleets.js";
import { barsOf, canGreen, giftsAt, worldTech } from "./green.js";
import { ageOf } from "./record.js";
import { roadOn, whereSaid } from "./roads.js";
import { GOODS, spotsOn } from "./spots.js";
import { gateOpen, hisStars, engineNeeds, goodKnown, seenOn, withGate, wondersSeen } from "./starMap.js";
import { KINDS, lightYears, STARS, starOf, starWorld, worldsRound } from "./stars.js";
import { paceOfLine } from "./tree.js";

const HIM = "Zed Smith", DAY = "2040-01-01", when = { date: DAY, round: 3 }, json = (value) => JSON.parse(JSON.stringify(value));
const world = (found = [], fleets = [], age = {}) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e11 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: [] },
  hisSpace: { on: DAY, age: { credits: 9e11 / 1000, tree: { found: ["Orbital Dock", "Ark Ships", "Domes", ...found].map((name) => ({ name, on: "2030-01-01" })) }, fleets, ...age } },
});
const fleet = (ships, more = {}) => ({ id: "fleet-1", name: "Red Sails", colour: "red", ships, at: "earth", ...more });
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const run = (from, days, step) => { let at = DAY, next = from; const end = addGameDays(DAY, days); while (at < end) { const to = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = json(settleSpace(next, HIM, at, to).world); at = to; } return next; };

test("forty stars where they stand, and every world the same as it was in every game before", () => {
  assert.equal(STARS.length, 40); assert.equal(new Set(STARS.map(({ key }) => key)).size, 40);
  const all_ = STARS.flatMap(({ key }) => worldsRound(key)), worlds = all_.filter(({ twinOf }) => !twinOf), said = worlds.map((one) => [one.key, one.name, one.kind, one.good].join()).join("\n");
  // (This may never change: a save knows a world only by its key.)
  assert.equal(createHash("sha256").update(said).digest("hex").slice(0, 16), "a99e8a0196ff976a");
  assert.equal(new Set(all_.map(({ name }) => name)).size, all_.length);
  // The real planets are all there, by their own letters; a made one never has a letter.
  assert.equal(worlds.filter(({ real }) => real).length, STARS.reduce((sum, one) => sum + one.real.length, 0));
  assert.deepEqual(worldsRound("trappist-1").map(({ name }) => name.at(-1)), ["b", "c", "d", "e", "f", "g", "h"]);
  assert.ok(worlds.every((one) => one.real === / [b-h]$/.test(one.name)));
  for (const { key } of STARS) { const all = worldsRound(key).filter(({ twinOf }) => !twinOf); assert.ok(all.length >= 3 && all.length <= 9, `${key}: ${all.length}`); assert.ok(all.every((one, at) => !at || all[at - 1].year < one.year)); }
  assert.ok(Math.abs(lightYears("", "vega") - 25.05) < 0.01); assert.equal(lightYears("", "nowhere"), null); assert.equal(lightYears("sirius", "sirius"), 0);
});

test("a world round another star is a place like any other", () => {
  for (const { key } of STARS) for (const one of worldsRound(key)) {
    const place = placeAt(one.key);
    assert.equal(place, one); assert.equal(starOf(one.key), key); assert.equal(starWorld(one.key), one);
    for (const has of Object.keys(PLACES.mars)) assert.ok(place[has] !== undefined, `${one.key} has no ${has}`);
    assert.ok(GOODS[place.good] && KINDS[place.kind] && PLACES[place.soil] && SKIN_KEYS.includes(place.skin) && SKIN_KEYS.includes(place.globe), one.key);
    assert.ok(place.bars.length === 4 && place.bars.every((bar) => bar >= 0 && bar <= 100)); assert.equal(spotsOn(one.key)[0].good, place.good); assert.equal(spotsOn(one.key)[0].name, place.lands);
    assert.equal(canGreen(one.key), ["green", "sea"].includes(one.kind)); assert.deepEqual(barsOf({}, one.key), place.bars); assert.equal(worldTech(one.key), "");
  }
  assert.equal(placeName("p:tau-ceti:3"), "Tau Ceti III"); assert.equal(placeSaid("p:proxima-centauri:2"), "Proxima Centauri b"); assert.equal(whereSaid({}, "p:tau-ceti:3"), "Tau Ceti III");
  assert.equal(giftsAt(world(), "p:tau-ceti:3", DAY).room, 2);
  for (const none of ["p:tau-ceti:99", "p:nowhere:1", "p::", "tau-ceti", ""]) { assert.equal(placeAt(none), null); assert.equal(roadOn(world(["Warp One"]), "earth", none, DAY), null); }
});

test("a ship leaves for a star with the engine for it, and the Star Map tells what every world is good for", () => {
  assert.equal(engineNeeds(world(), DAY), "Antimatter Engine"); assert.equal(engineNeeds(world(["Star Map"]), DAY), "Antimatter Engine"); assert.equal(engineNeeds(world(["Torch Engine"]), DAY), "Antimatter Engine"); assert.equal(engineNeeds(world(["Antimatter Engine"]), DAY), "");
  assert.equal(goodKnown(world(), "tau-ceti", DAY), false); assert.equal(goodKnown(world(["Star Map"]), "tau-ceti", DAY), true);
  const years = (found, place = "p:proxima-centauri:2") => { const road = roadOn(world(found), "earth", place, DAY); return road && diffGameDays(DAY, road.arrives) / 365.25; };
  assert.equal(years([]), null); assert.ok(Math.abs(years(["Torch Engine"]) - 42.5) < 2); assert.ok(Math.abs(years(["Torch Engine", "Antimatter Engine"]) - 9.4) < 0.6); assert.ok(Math.abs(years(["Warp One"]) - 0.425) < 0.03);
  assert.equal(withOrder(world(["Warp One"], [fleet({ scout: 1 })]), HIM, "fleet-1", { do: "go", to: "p:nowhere:1" }, when).problem, "Choose where.");
});

test("a Scout sees what is there, and Arks found a colony where nobody lives", () => {
  const scout = run(ok(withOrder(world(["Warp One"], [fleet({ scout: 1 })]), HIM, "fleet-1", { do: "go", to: "p:tau-ceti:3" }, when)), 460, 460);
  assert.ok(seenOn(scout, "tau-ceti") > DAY); assert.equal(ageOf(scout).told.filter(({ what }) => what === "star").length, 1); assert.match(ageOf(scout).told.find(({ what }) => what === "star").says, /^Red Sails is the first ship at Tau Ceti: five worlds, and Tau Ceti III has air, seas and forests$/);
  assert.equal(fleetAt(scout, "fleet-1", addGameDays(DAY, 460)).from, "p:tau-ceti:3"); assert.deepEqual(hisStars(scout, addGameDays(DAY, 460))["tau-ceti"].fleets.map(({ id }) => id), ["fleet-1"]);
  const ark = run(ok(withOrder(world(["Warp One"], [fleet({ ark: 2 })]), HIM, "fleet-1", { do: "carry", from: "earth", to: "p:tau-ceti:3" }, when)), 460, 460), [colony] = coloniesOf(ark);
  assert.equal(colony.name, "Tau Ceti III"); assert.equal(colony.place, "p:tau-ceti:3"); assert.equal(colony.good, "flat"); assert.ok(colony.people >= 2000); assert.equal(fleetNamed(ark, "fleet-1").brought, 2000);
  // And it is a colony like any other: it grows, and he builds on it.
  const day = addGameDays(DAY, 460), on = colonyOn(ark, colony, day); assert.ok(on.free.length > 0 && priceOfDistrict(ark, colony, "homes", day) > 0); ok(withDistrict(ark, HIM, { colony: colony.id, at: on.free[0], what: "homes" }, { date: day, round: 9 }));
  // The next load goes to the same one.
  assert.equal(coloniesOf(run(ark, 0, 1)).length, 1);
});

test("a gate at both ends is one step, and one still on its way is fetched on", () => {
  const found = ["Warp Two", "Star Gates"], far = "p:trappist-1:4", there = world(found, [fleet({ scout: 1 }, { at: far }), fleet({ ark: 1 }, { id: "fleet-2", name: "New Hope", order: { do: "go", to: far }, leg: { from: "earth", to: far, left: DAY, due: addGameDays(DAY, 900), engine: "warp1" }, knew: "warp2" })]);
  assert.equal(withGate(there, HIM, "vega", when).problem, "A fleet of yours has to bring the ring there first."); assert.equal(withGate(world([], [fleet({ scout: 1 }, { at: far })]), HIM, "trappist-1", when).problem, "You need Star Gates first.");
  const both = ok(withGate(ok(withGate(there, HIM, "sun", when)), HIM, "trappist-1", when)), day = addGameDays(DAY, 30); assert.equal(withGate(both, HIM, "sun", when).problem, "It is being built.");
  assert.ok(roadOn(both, "earth", far, DAY).arrives > DAY); assert.equal(roadOn(both, "earth", far, day).arrives, day); assert.ok(gateOpen(both, "sun", day));
  const after = run(both, 31, 31); assert.equal(fleetAt(after, "fleet-2", addGameDays(DAY, 31)).from, far); assert.equal(ageOf(after).told.filter(({ what }) => what === "gate").length, 2);
  // Taken in pieces it is the same.
  const slow = run(both, 31, 1); assert.deepEqual(slow.hisSpace.age.fleets, after.hisSpace.age.fleets); assert.deepEqual(slow.hisSpace.age.stars, after.hisSpace.age.stars);
});

test("a star there is only one of makes his research faster, and a year comes to the same however it is cut", () => {
  const start = world(["Warp Two"], [fleet({ scout: 1 }), fleet({ ark: 1 }, { id: "fleet-2", name: "New Hope" })], { }), sent = ok(withOrder(ok(withOrder(start, HIM, "fleet-1", { do: "go", to: "p:alpha-centauri:4" }, when)), HIM, "fleet-2", { do: "carry", from: "earth", to: "p:kapteyns-star:3" }, when));
  sent.hisSpace.age.tree.going = [{ name: "Great Telescope", since: DAY, done: 0 }]; sent.hisSpace.age.tree.funding = "low";
  const once = run(sent, 365, 365), daily = run(sent, 365, 1), odd = run(sent, 365, 17);
  assert.equal(wondersSeen(once, addGameDays(DAY, 365)), 2);
  assert.ok(Math.abs(paceOfLine(once, HIM, "Stars", addGameDays(DAY, 365)) / paceOfLine({ ...once, hisSpace: { ...once.hisSpace, age: { ...once.hisSpace.age, stars: {} } } }, HIM, "Stars", addGameDays(DAY, 365)) - 1.2) < 1e-9);
  for (const other of [daily, odd]) assert.deepEqual(other.hisSpace, once.hisSpace);
});
