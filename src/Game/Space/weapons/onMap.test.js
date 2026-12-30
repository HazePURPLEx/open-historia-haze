/*! Open Historia — the superweapons on the map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { ACTED } from "./acts.js";
import { actsBegun, falling, HANGS, NEARER, weaponsSeen } from "./onMap.js";

const DAY = "2070-01-01", one = (kind, more = {}) => ({ id: kind, kind, name: kind, at: "sun", since: "2060-01-01", on: "2061-01-01", ...more });
test("each superweapon is drawn over the world it is at work on, and beside its star when it isn't", () => {
  const seen = weaponsSeen({ hisSpace: { on: DAY, age: { on: DAY, holes: { sirius: DAY }, craters: { moon: { copernicus: DAY, nowhere: DAY } }, weapons: [one("comets", { work: { place: "mars", since: DAY, ends: DAY } }), one("legion", { drop: { country: "India", on: DAY } }), one("flare", { flared: DAY }), one("thief"), one("winter", { over: "venus" }), one("seed", { leg: { from: "sun", to: "sirius", left: DAY, due: "2071-01-01" } }), { ...one("dark"), on: undefined }] } } }, DAY);
  // (The Earth's own place on the map is "orbit".)
  assert.deepEqual(seen.ships.map(({ kind, place, flared }) => [kind, place, flared]), [["comets", "mars", false], ["legion", "orbit", false], ["flare", "", true], ["thief", "", false], ["winter", "venus", false]]);
  assert.deepEqual(seen.roads.map(({ kind }) => kind), ["seed"]); assert.deepEqual(Object.keys(seen.holes), ["sirius"]); assert.equal(seen.craters.moon.length, 1); assert.ok(Number.isFinite(seen.craters.moon[0].lng));
});

test("those over a world lie clear of it, and the comets come down onto it", () => {
  for (const [kind, { size, high, way }] of Object.entries(HANGS)) { assert.ok(high > 1 + 0.4 * size, kind); assert.ok(Math.abs(Math.hypot(...way) - 1) < 1e-9, kind); }
  const all = Array.from({ length: 260 }, (_, n) => falling(n / 10)); assert.ok(all.every(({ high, much }) => high >= 1 && high < 2.5 && much >= 0 && much <= 1)); assert.ok(falling(0).much > 0.9);
});

test("what begins while he has the map open is seen once: the blow, the star, those set to work on a world, and a flare", () => {
  const none = { ships: [], craters: {}, holes: {} }, land = { lng: 1, lat: 2 }, ship = (kind, more) => ({ id: kind, kind, star: "sun", place: "", flared: false, ...more });
  const was = { ...none, ships: [ship("comets"), ship("flare"), ship("winter", { place: "mars" }), ship("rookery"), ship("sunderer")] }, are = { craters: { moon: [land] }, holes: { sirius: DAY }, ships: [ship("comets", { place: "mars" }), ship("flare", { flared: true }), ship("winter", { place: "mars" }), ship("rookery"), ship("sunderer", { place: "mars" })] };
  assert.deepEqual(actsBegun(was, are).map(({ kind, star, place }) => [kind, star, place]), [["stone", "", "moon"], ["seed", "sirius", ""], ["comets", "sun", "mars"], ["flare", "sun", ""]]);
  assert.deepEqual(actsBegun(are, are), []); assert.deepEqual(actsBegun(are, was), []);
});
test("a Falling Legion that is dropped comes down on the country it was sent to", () => {
  const at = (more) => weaponsSeen({ hisSpace: { on: DAY, age: { on: DAY, weapons: [one("legion", more)] } } }, DAY), up = at({}), down = at({ drop: { country: "India", on: DAY } });
  assert.deepEqual(actsBegun(up, down), [{ kind: "legion", star: "sun", place: "orbit", country: "India" }]); assert.deepEqual(actsBegun(down, up), []);
  // (On one that only fights a movement it is up again the same day: it is seen to land all the same, each time.)
  const told = (...landed) => weaponsSeen({ hisSpace: { on: DAY, age: { on: DAY, weapons: [one("legion")], told: landed.map((country) => ({ on: DAY, what: "weaponat", id: "legion", place: "sun", landed: country })) } } }, DAY), its = { kind: "legion", star: "sun", place: "orbit", id: "legion" };
  assert.deepEqual(actsBegun(up, told("Yemen")), [{ ...its, country: "Yemen" }]); assert.deepEqual(actsBegun(told("Yemen"), told("Yemen", "Libya")), [{ ...its, country: "Libya" }]); assert.deepEqual(actsBegun(told("Yemen"), told("Yemen")), []); assert.deepEqual(actsBegun(told("Yemen"), up), []);
});

test("the six of 29 December: those over a country are seen as they come there, the others the day they strike", () => {
  const seen = (weapon, more = {}) => weaponsSeen({ hisSpace: { on: DAY, age: { on: DAY, weapons: [weapon], ...more } } }, DAY), did = (kind, more) => ({ told: [{ on: DAY, what: "weaponat", id: kind, did: kind, ...more }] });
  for (const kind of ["storm", "hush"]) assert.deepEqual(actsBegun(seen(one(kind)), seen(one(kind, { by: "orbit", drop: { country: "India", on: DAY } }))), [{ kind, star: "sun", place: "orbit", country: "India" }]);
  assert.deepEqual(actsBegun(seen(one("storm")), seen(one("storm"), { told: [{ on: DAY, what: "weaponat", id: "storm", place: "sun", landed: "Yemen" }] })), [{ kind: "storm", star: "sun", place: "orbit", country: "Yemen", id: "storm" }]);
  const works = (kind, more = {}) => seen(one(kind, { work: { place: "mars", since: DAY, ends: DAY, ...more } })); assert.deepEqual(works("knell").ships[0].place, "mars"); assert.equal(works("maw").ships[0].place, "");
  assert.deepEqual(actsBegun(seen(one("knell")), works("knell")), []); assert.deepEqual(actsBegun(works("knell"), seen(one("knell"), did("knell", { place: "mars" }))), [{ kind: "knell", star: "sun", place: "mars" }]);
  const [cut] = actsBegun(works("scythe"), seen(one("scythe"), did("scythe", { place: "moon", land: "copernicus" }))); assert.equal(cut.kind, "scythe"); assert.ok(Number.isFinite(cut.land.lng)); assert.ok(NEARER.scythe && NEARER.storm && NEARER.hush);
  assert.equal(actsBegun(works("grasp"), seen(one("grasp"), did("grasp", { place: "mars" })))[0].how, "carry"); assert.equal(actsBegun(works("grasp"), seen(one("grasp"), did("grasp", { place: "mars", how: "drop" })))[0].how, "drop"); assert.ok(ACTED.carry.lasts > 5);
  assert.deepEqual(actsBegun(works("maw"), seen(one("maw"), { ...did("maw", { place: "f:sun:2" }), eaten: { "f:sun:2": DAY } })), [{ kind: "maw", star: "sun", place: "" }]); assert.deepEqual(seen(one("maw"), { eaten: { "f:sun:2": DAY } }).eaten, { "f:sun:2": DAY });
});
