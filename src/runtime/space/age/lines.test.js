/*! Open Historia — the lines every place in space makes and needs: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { PLACE_KEYS } from "../places.js";
import { settleSpace } from "../program.js";
import { coloniesOf, withColony } from "./colony.js";
import { LINE_DIALS } from "./dials.js";
import { barsAt, goodAt, goodsOpenedBy, goodsToCome, LINE_STAGES, LINES, richOf, richSaid, sortOf } from "./lines.js";
import { NOVA } from "./novaWorld.js";
import { KINDS, STARS, worldsRound } from "./stars.js";
import { techNamed } from "./techs.js";

const { rich: R, fair: F, poor: P, brightest } = LINE_DIALS, DAY = "2030-01-01", HIM = "Zed Smith";
const word = (key) => { const rich = richOf(key); return ["people", "building", "ships"].map((line) => richSaid(rich[line])[0]).join(""); };
// One more line, with a sum of its own, and one more stage: nothing else is told of either.
const MORE = [...LINES, Object.freeze({ key: "joy", name: "Joy", goods: ["Songs"], opens: [""], rich: { cloud: R }, sum: (world, key) => (key === "mars" ? { made: 30, need: 40 } : null) })], STAGES = [...LINE_STAGES, { key: "beyond", name: "Beyond" }];
const older = () => withColony({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e9 } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Life Support", "Living off the Land", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) }, hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true } },
}, { name: "Ares", place: "mars", site: "Gale Crater" }, "2029-01-01").world;

test("four lines of four stages, each good its own, and each stage opened by a find there is", () => {
  assert.deepEqual(LINES.map((one) => one.name), ["People", "Building", "Ships", "Energy"]); assert.equal(LINE_STAGES.length, 4);
  const goods = LINES.flatMap((one) => one.goods); assert.equal(new Set(goods).size, 16);
  for (const line of LINES) { assert.equal(line.opens[0], ""); let last = 0; for (const name of line.opens.slice(1)) { const { level } = techNamed(name); assert.ok(level > last, name); last = level; } }
});

test("the Sun's worlds are as good as the design says, and no world is good at everything or at nothing", () => {
  assert.deepEqual(Object.fromEntries(PLACE_KEYS.filter((key) => key !== "orbit").map((key) => [key, word(key)])), { moon: "PRF", mercury: "PRF", venus: "RPF", mars: "RFP", ceres: "PRF", jupiter: "FPR", saturn: "FPR", uranus: "PFR", neptune: "PFR", pluto: "PFR" });
  for (const key of [...PLACE_KEYS.filter((one) => one !== "orbit"), ...STARS.flatMap((one) => worldsRound(one.key).map(({ key: its }) => its)), NOVA, "p:r1-1:1", "p:r480-12:1"]) { const rich = richOf(key), three = [rich.people, rich.building, rich.ships]; assert.deepEqual([...three].sort(), [P, F, R].sort(), key); assert.ok(rich.energy >= 0 && rich.energy <= brightest, key); }
});

test("one rule for every star's worlds, by what they are: green for people, rock and lava for building, ice and gas for ships", () => {
  for (const kind of Object.keys(KINDS)) assert.ok(STARS.some((one) => worldsRound(one.key).some((world) => world.kind === kind && sortOf(world.key))) || kind === "green", kind);
  const best = { green: "people", sea: "people", rock: "building", lava: "building", ice: "ships", giant: "ships" };
  for (const one of STARS.flatMap(({ key }) => worldsRound(key))) assert.equal(richOf(one.key)[best[one.kind]], R, one.key);
  assert.equal(richOf(NOVA).people, R);
});

test("light: the Moon as the Earth, the strongest at Mercury, and less with every planet further out", () => {
  const light = ["mercury", "venus", "moon", "mars", "ceres", "jupiter", "saturn", "uranus", "neptune", "pluto"].map((key) => richOf(key).energy);
  assert.deepEqual(light, [...light].sort((a, b) => b - a)); assert.equal(light[2], 1); assert.equal(light[0], brightest); assert.ok(light.at(-1) > 0);
  const round = worldsRound("trappist-1").map((one) => richOf(one.key).energy); assert.deepEqual(round, [...round].sort((a, b) => b - a));
});

test("a star is as good as the best of its worlds, and what nobody can land on is nothing", () => {
  assert.deepEqual(richOf("sun"), { people: R, building: R, ships: R, energy: brightest }); const all = worldsRound("trappist-1").map((one) => richOf(one.key)); for (const { key } of LINES) assert.equal(richOf("trappist-1")[key], Math.max(...all.map((one) => one[key])));
  for (const key of ["orbit", "earth", "", undefined, "nowhere", "p:trappist-1:99"]) assert.equal(richOf(key), null, key);
});

test("a bar is there only where something of his is, and is the same for one colony, its world and its star", () => {
  const world = older(); for (const key of ["moon", "trappist-1", "2", 2, "", undefined]) { assert.equal(barsAt(world, key, DAY), null, String(key)); assert.equal(barsAt(undefined, key, DAY), null); }
  const bars = barsAt(world, "mars", DAY); assert.deepEqual(bars.map((one) => one.name), ["People", "Building", "Ships", "Energy"]); for (const key of ["sun", "colony-1"]) assert.deepEqual(barsAt(world, key, DAY), bars);
  assert.deepEqual([[0, 0], [5, 0], [0, 5], [5, 5], [10, 5]].map(([made, need]) => barsAt({}, "x", DAY, [{ key: "a", name: "A", sum: () => ({ made, need }) }])[0].has), [0, 1, -1, 0, 0.5]);
});

test("one more line and one more stage are one entry each, and an older save opens with them and plays on the same", () => {
  const save = JSON.stringify(older()), world = JSON.parse(save);
  const joy = [{ key: "joy", name: "Joy", made: 30, need: 40, has: -0.25 }], more = (now) => barsAt(now, "mars", DAY, MORE).slice(4); assert.deepEqual(more(world), joy); assert.equal(barsAt(world, "moon", DAY, MORE), null);
  // (One made by a district it names, as the four are.)
  assert.ok(barsAt(world, "mars", DAY, [Object.freeze({ key: "joy", name: "Joy", goods: ["Songs"], opens: [""], from: { park: 1 } })])[0].made === 0);
  assert.deepEqual([richOf("venus", MORE).joy, richOf("mars", MORE).joy], [R, F], "fair where nothing is said"); assert.equal(richOf("sun", MORE).joy, R);
  assert.deepEqual(STAGES.map((_, at) => goodAt(LINES[0], at)), ["Crops", "Hydroponics", "Cultured food", "Replicated food", "Replicated food"]); assert.equal(goodAt(MORE[4], 3), "Songs");
  // Read, it is as it was; and what is kept of a line is a number under its key, so one more needs nothing mended.
  assert.equal(JSON.stringify(world), save); const { world: later } = settleSpace(world, HIM, DAY, addGameDays(DAY, 365)); assert.ok(coloniesOf(later)[0].people >= coloniesOf(world)[0].people); assert.deepEqual(more(later), joy);
  assert.doesNotMatch(JSON.stringify(later.hisSpace), /"(people|building|ships|energy|joy)":\{/);
});

test("a find says which goods it opens, and what a colony can grow into with them", () => {
  assert.deepEqual(goodsOpenedBy("Orbital Works"), [{ line: "Building", good: "Titanium", instead: "Steel", times: 1.5, where: "", size: "city" }]);
  assert.deepEqual(goodsOpenedBy("Fusion Engine").map(({ line, good }) => [line, good]), [["Ships", "Fusion fuel"], ["Energy", "Fusion power"]]);
  assert.deepEqual(goodsOpenedBy("Star Harvest").map(({ good, times, where }) => [good, times, where]), [["Neutronium", 3.4, "galaxy"], ["Black hole power", 3.4, "galaxy"]]);
  // What is still to come of each line, by what he has: the next one of each, and nothing of a line he has all of.
  assert.deepEqual(goodsToCome(() => false).map(({ good, instead, find }) => [good, instead, find]), LINES.map((line) => [line.goods[1], line.goods[0], line.opens[1]]));
  assert.deepEqual(goodsToCome((name) => name !== "City Gardens").map(({ key, good }) => [key, good]), [["people", "Cultured food"]]); assert.deepEqual(goodsToCome(() => true), []);
  assert.equal(goodsOpenedBy("City Gardens")[0].size, "world"); assert.deepEqual(goodsOpenedBy("Rocketry"), []); assert.deepEqual(goodsOpenedBy(""), []);
  // Every stage past the first is opened by something in the tree.
  for (const line of LINES) for (const name of line.opens.slice(1)) assert.ok(techNamed(name), name);
});
