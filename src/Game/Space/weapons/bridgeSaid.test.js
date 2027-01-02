/*! Open Historia — what a superweapon does from its bridge, and who can be steered: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { landAt, landsOn } from "../../../runtime/space/age/lands.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { TREE } from "../../../runtime/space/age/techs.js";
import { canTake, FLOWN, weaponHelm } from "../../../runtime/space/age/weaponHelm.js";
import { WEAPONS, weaponsIn, withAim, withDrop, withFlare, withFold, withVeil, withWork } from "../../../runtime/space/age/weapons.js";
import { craftOfWeapon, aimsOf } from "../fly/weaponCraft.js";
import { bridgeOrder, bridgeSaid, doneToday, nearestLand, worksAt } from "./bridgeSaid.js";

const DAY = "2070-01-01", WHEN = { date: DAY, round: 1 }, HIM = "Zed Smith", LAND = landsOn("mars")[2], WAR = { id: "war-1", title: "A war", status: "active", sideA: ["Germany"], sideB: ["France"] };
const world = (kind, more = {}, over = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e13 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Rocketry", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) }, wars: [WAR],
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 1e10, on: DAY, colonies: [], stars: {}, regions: {}, tree: { found: TREE.map(({ name }) => ({ name, on: "2050-01-01" })) }, weapons: [{ id: "w", kind, name: `The ${kind}`, at: "sun", since: "2060-01-01", on: "2061-01-01", by: "mars", ...more }] } }, ...over,
});
const MARS = { place: "mars", on: true, lng: LAND.lng, lat: LAND.lat }, STAR = { star: true, on: true }, LANDS = [{ country: "Germany", lng: 10, lat: 51 }, { country: "France", lng: 2, lat: 47 }];

test("nine of the others can be steered beside the Sunderer, and the two that are places can't, nor the six that came later", () => {
  assert.deepEqual(WEAPONS.map(({ key }) => key).filter((key) => !FLOWN.includes(key)).sort(), ["grasp", "hush", "knell", "maw", "moon", "scythe", "shore", "storm"]);
  for (const kind of FLOWN) { assert.ok(canTake(world(kind), "w", DAY, () => true), kind); assert.equal(weaponHelm("w").round(world(kind)), "mars"); assert.ok(craftOfWeapon(kind).row.room > 0, kind); }
  assert.ok(!canTake(world("moon"), "w", DAY, () => true)); assert.ok(!canTake(world("sunderer", { on: "" }), "w", DAY, () => true));
  // One that is down in a war, or hangs before a world, is called off first.
  assert.ok(!canTake(world("legion", { drop: { country: "Germany", on: DAY } }), "w", DAY, () => true)); assert.ok(!canTake(world("winter", { over: "mars" }), "w", DAY, () => true));
});

test("the order from the bridge is the order of the card", () => {
  const same = (kind, it, card, more) => { const at = world(kind, more); assert.ok(bridgeSaid(at, HIM, "w", it, WHEN, LANDS).may, kind); const { world: got, problem } = bridgeOrder(at, HIM, "w", it, WHEN, LANDS); assert.ok(!problem, problem); assert.deepEqual(got, card(at).world); };
  same("sunderer", MARS, (at) => withAim(at, HIM, "w", "mars", WHEN)); same("winter", MARS, (at) => withVeil(at, "w", "mars", WHEN)); same("comets", MARS, (at) => withWork(at, "w", "mars", WHEN)); same("thief", MARS, (at) => withWork(at, "w", "mars", WHEN));
  same("stone", MARS, (at) => withWork(at, "w", "mars", WHEN, LAND.id)); same("flare", STAR, (at) => withFlare(at, HIM, "w", WHEN)); same("seed", STAR, (at) => withFold(at, "w", WHEN), { at: "tau-ceti", by: "" });
  same("legion", { place: "earth", on: true, lng: 11, lat: 50 }, (at) => withDrop(at, "w", "Germany", WHEN), { by: "orbit" });
});

test("nothing is done to the Earth, to the Sun, past the bow, or twice", () => {
  const may = (kind, it, more) => bridgeSaid(world(kind, more), HIM, "w", it, WHEN, LANDS)?.may ?? false;
  for (const kind of ["sunderer", "winter", "comets", "thief", "stone"]) { const earth = { place: "earth", on: true, lng: 0, lat: 50 }; assert.equal(may(kind, earth, { by: "orbit" }), false, kind); assert.ok(bridgeOrder(world(kind), HIM, "w", earth, WHEN).problem, kind); assert.equal(may(kind, { ...MARS, on: false }), false, kind); }
  assert.equal(may("seed", STAR), false); assert.ok(bridgeOrder(world("seed"), HIM, "w", STAR, WHEN).problem); assert.equal(may("flare", STAR, { flared: DAY }), false); assert.equal(may("legion", MARS), false); assert.equal(may("legion", { place: "earth", on: true, lng: -100, lat: 40 }, { by: "orbit" }), false);
  assert.equal(may("comets", MARS, { work: { place: "mars", since: DAY, ends: "2070-07-01" } }), false); assert.ok(worksAt(world("comets", { work: { place: "mars", since: DAY, ends: "2070-07-01" } }), "w", "mars"));
  // These two have nothing to do to a world.
  for (const kind of ["rookery", "dark"]) { assert.equal(aimsOf(kind), ""); assert.equal(may(kind, MARS), false); assert.ok(bridgeOrder(world(kind), HIM, "w", MARS, WHEN).problem); }
});

test("a Falling Legion comes down on the country at war its bow points nearest to, and a Long Stone on the region under it", () => {
  assert.equal(nearestLand(LANDS, { lng: 1, lat: 44 }).country, "France"); assert.equal(nearestLand(LANDS, {}), null); assert.equal(nearestLand([], MARS), null);
  const thrown = bridgeOrder(world("stone"), HIM, "w", MARS, WHEN).world; assert.equal(landAt("mars", weaponsIn(thrown)[0].work.land).id, LAND.id);
  // What takes months only begins; in Dev mode it is done at once.
  assert.equal(doneToday(world("stone"), "stone"), false); assert.equal(doneToday(world("flare"), "flare"), true); assert.equal(ageOf(thrown).weapons.length, 1);
});
