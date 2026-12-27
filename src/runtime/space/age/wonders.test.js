/*! Open Historia — the wonders: what there are, how they are found, what they give © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { soldiersEach } from "./aloft.js";
import { growthOf } from "./colony.js";
import { WONDER_DIALS } from "./dials.js";
import { starsIn } from "./farStars.js";
import { priceOfShip, withOrder } from "./fleets.js";
import { ALL_REGIONS } from "./galaxies.js";
import { doorPrice, galaxyLearns, GALAXY, REGIONS, withDoor } from "./galaxy.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { FULL, foundAt, giftOf, giftsSaid, MILLION, wonderFound, wondersFound, wondersOf } from "./gifts.js";
import { paceOf } from "./green.js";
import { ageOf, withAge } from "./record.js";
import { spaceLine } from "./spaceLine.js";
import { coloniesOf } from "./standing.js";
import { regionOfStar, worldsRound } from "./stars.js";
import { TREE } from "./tree.js";
import { GIVES, KINDS, wonderAt, wondersIn } from "./wonders.js";

const DAY = "2030-01-01", HIM = "Rowan Marsh", when = { date: DAY, round: 3 }, json = (value) => JSON.parse(JSON.stringify(value)), NAMES = TREE.map((one) => one.name);
const world = (found = NAMES, more = {}) => ({ person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e12 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: [] }, hisSpace: { on: DAY, age: { tree: { found: found.map((name) => ({ name, on: "2029-01-01" })) }, ...more } } });
const run = (from, days, step = days) => { let at = DAY, next = from; const end = addGameDays(DAY, days); while (at < end) { const to = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = json(settleSpace(next, HIM, at, to).world); at = to; } return next; };
const near = REGIONS.filter(({ fromSun }) => fromSun > 0).sort((a, b) => a.fromSun - b.fromSun).map(({ n }) => n);
// Regions that have been filling for so long: [n, how far along, 0 to 12].
const held = (...rows) => ({ regions: Object.fromEntries(rows.map(([n, u]) => [n, { begun: "2020-01-01", at: 12e6 - Math.round(u * 1e6), sent: 1 }])), galaxy: { grown: 12e6, pace: 1, wait: 1, to: 0, brings: 0 } });
// As many regions as it takes to hold so many wonders of a kind.
const with_ = (gives, many = 1) => { const rows = []; let left = many; for (const { n } of REGIONS) { if (left <= 0) break; const has = wondersIn(n).filter((one) => one.gives === gives).length; if (has) { rows.push([n, 12]); left -= has; } } return held(...rows); };

test("three to six in every region, at stars of its own, no two of a kind there and no two of one name anywhere", () => {
  const all = ALL_REGIONS.map(({ n }) => wondersIn(n)), flat = all.flat();
  for (const some of all) { assert.ok(some.length >= WONDER_DIALS.least && some.length <= WONDER_DIALS.most); assert.equal(new Set(some.map((one) => one.kind)).size, some.length); assert.equal(new Set(some.map((one) => one.key)).size, some.length); }
  assert.deepEqual([3, 4, 5, 6].map((many) => all.some((some) => some.length === many)), [true, true, true, true]); assert.equal(new Set(flat.map((one) => one.name)).size, flat.length); assert.equal(new Set(flat.map((one) => one.gives)).size, Object.keys(GIVES).length); assert.equal(new Set(flat.map((one) => one.kind)).size, KINDS.length);
  // Hardly any two read the same.
  assert.ok(new Set(flat.map((one) => `${one.says} ${one.odd}`)).size > 230); for (const one of flat) for (const text of [one.says, one.odd, one.made, GIVES[one.gives].says]) assert.ok(/[.!?]$/.test(text) && text.length < 130, text);
  for (const one of flat.slice(0, 200)) { assert.equal(wonderAt(one.key), one); assert.equal(starsIn(one.region).find(({ key }) => key === one.key).name, one.star); } assert.equal(wonderAt("vega"), null); assert.equal(wonderAt(starsIn(7).find(({ key }) => !wondersIn(7).some((one) => one.key === key)).key), null);
  // (This may change only while nobody has a game with them: he has read their names.)
  assert.equal(createHash("sha256").update(flat.map((one) => [one.key, one.name, one.says, one.odd, one.made, one.gives].join()).join("\n")).digest("hex").slice(0, 16), "b1ed3525969d802f");
});

test("his people come upon them one after another as a region fills, and it is told; a ship finds one at once", () => {
  const n = near[3], all = wondersIn(n), none = world(); assert.equal(wondersFound(none), 0); assert.ok(wondersOf(none, n).every((one) => !one.found));
  const open = withDoor(none, HIM, n, when).world; assert.deepEqual(wondersOf(open, n).map((one) => one.found), all.map((_, k) => k === 0)); assert.ok(ageOf(open).told.some((row) => row.what === "wonder" && row.says.includes(all[0].name)));
  const later = run(open, 24000), rows = ageOf(later).told.filter((row) => row.what === "wonder" && all.some(({ key }) => key === row.id)); assert.ok(wondersOf(later, n).every((one) => one.found)); assert.deepEqual(rows.map((row) => row.id), all.map(({ key }) => key)); assert.equal(new Set(rows.map(({ on }) => on)).size, all.length);
  // A ship, where nobody of his lives: found that day, and not told a second time as people come.
  const far = near[40], last = wondersIn(far).at(-1), place = worldsRound(last.key)[0].key, sent = withOrder(world(NAMES, { fleets: [{ id: "fleet-1", name: "New Hope", colour: "gold", ships: { scout: 1 }, at: "earth" }] }), HIM, "fleet-1", { do: "go", to: place }, when); assert.equal(sent.problem, undefined);
  const there = run(sent.world, 3); assert.ok(wonderFound(there, last.key)); assert.equal(wondersFound(there), 1); assert.match(ageOf(there).told.find((row) => row.what === "wonder").says, /^New Hope has found /);
  const filled = run(withDoor(there, HIM, far, { date: addGameDays(DAY, 3), round: 3 }).world, 24000); assert.equal(ageOf(filled).told.filter((row) => row.id === last.key && row.what === "wonder").length, 1); assert.ok(wondersFound(filled) >= wondersIn(far).length);
});

test("what each gives moves the sum it says, a hundredth at a time", () => {
  const base = world(), has = (gives, many = 3) => world(NAMES, with_(gives, many)), by = (gives, one) => giftOf(one, gives);
  for (const gives of Object.keys(GIVES).filter((one) => one !== "visitors")) { const one = has(gives), kinds = wondersOf(one, Number(Object.keys(ageOf(one).regions)[0])); assert.ok(kinds.length && by(gives, one) >= 1.03 - 1e-9, gives); assert.ok(Math.abs(by(gives, one) - 1 - WONDER_DIALS[gives] * Object.keys(ageOf(one).regions).flatMap((n) => wondersIn(Number(n))).filter((each) => each.gives === gives).length) < 1e-9); }
  const ships = has("ships", 10); assert.ok(Math.abs(priceOfShip(base, "cruiser", DAY) / priceOfShip(ships, "cruiser", DAY) - by("ships", ships)) < 0.02);
  const cruisers = has("soldiers", 10); assert.equal(soldiersEach(cruisers, DAY), Math.round(soldiersEach(base, DAY) * by("soldiers", cruisers)));
  const learns = has("research"); assert.ok(galaxyLearns(learns, DAY) >= by("research", learns));
  const doors = has("doors"), held_ = Object.keys(ageOf(doors).regions).length; assert.ok(Math.abs(doorPrice(doors, 480, DAY) * by("doors", doors) - 1e10 * (held_ + 1) ** 2 * (doorPrice(doors, 480, DAY) * by("doors", doors) < 1e10 * (held_ + 1) ** 2 * 0.9 ? 0.75 : 1)) < 10);
  const mars = { id: "colony-1", name: "Ares", place: "mars", since: "2029-01-01", people: 5000, plots: [{ at: 0, what: "park", on: "2029-02-01" }, { at: 1, what: "air", on: "2029-02-01" }] }, both = [base, has("settlers")].map((one) => withAge(one, () => ({ colonies: [mars] }))), come = both.map((one) => growthOf(one, coloniesOf(one, DAY)[0], DAY).come); assert.ok(come[0] > 0 && Math.abs(come[1] / come[0] - by("settlers", both[1])) < 1e-9);
  const green = [base, has("green")].map((one) => withAge(one, () => ({ colonies: [mars] }))), pace = green.map((one) => paceOf(one, "mars", DAY)[0]); assert.ok(pace[0] > 0 && Math.abs(pace[1] / pace[0] - by("green", green[1])) < 0.001);
  // Two that differ only in one that people pay to see.
  const seer = REGIONS.map(({ n }) => wondersIn(n)).find((some) => some.some((one) => one.gives === "visitors") && !some.some((one) => one.gives === "filling")), only = (stars) => run(world(NAMES, { ...held([near[0], 12]), stars }), 40), one = seer.find(({ gives }) => gives === "visitors"); assert.ok(ageOf(only({ [one.key]: { seen: "2029-05-01" } })).galaxy.brings > ageOf(only({})).galaxy.brings);
  const said = giftsSaid(world(NAMES, held([near[0], 12], [near[1], 12])), (value) => `£${value}`); assert.equal(said.reduce((sum, row) => sum + row.many, 0), wondersIn(near[0]).length + wondersIn(near[1]).length); for (const row of said) assert.match(row.says, /\d/);
});

test("a year in one skip is 365 days with wonders found on the way, in green worlds and research too", () => {
  const regions = near.slice(0, 12), start = world(NAMES.filter((name) => !["Second Earths", "Star Harvest", "A Thousand Doors", "The Far Door"].includes(name)), { ...held(...regions.map((n, k) => [n, foundAt(1 + (k % 2), wondersIn(n).length) / MILLION - 0.02 * (k + 1)])), colonies: [{ id: "colony-1", name: "Ares", place: "mars", since: "2029-01-01", people: 5000, plots: [{ at: 0, what: "park", on: "2029-02-01" }, { at: 1, what: "air", on: "2029-02-01" }] }], tree: { found: NAMES.filter((name) => !["Second Earths", "Star Harvest", "A Thousand Doors", "The Far Door"].includes(name)).map((name) => ({ name, on: "2029-01-01" })), going: [{ name: "Star Harvest", since: "2029-01-01", done: 10 }], funding: "crash" } });
  const one = run(start, 1500), many = run(start, 1500, 1), some = run(start, 1500, 41); assert.ok(wondersFound(one) > wondersFound(start) + 4, `${wondersFound(start)} to ${wondersFound(one)}`); assert.deepEqual(many.hisSpace, one.hisSpace); assert.deepEqual(some.hisSpace, one.hisSpace); assert.ok(Math.abs(many.person.values.fortune - one.person.values.fortune) < 2);
});

test("nothing of them is in a save but what is told, of which the last two dozen; a galaxy that is full already has all of its own, untold", () => {
  const full = world(NAMES, { regions: Object.fromEntries(REGIONS.map(({ n }) => [n, { begun: "2020-01-01", at: 0, sent: 1 }])), galaxy: { grown: 13e6, pace: 650, wait: 7e6, to: 1, brings: 1e11 } }), next = run(full, 400); assert.equal(wondersFound(full), REGIONS.reduce((sum, { n }) => sum + wondersIn(n).length, 0)); assert.equal(ageOf(next).told.filter((row) => row.what === "wonder").length, 0);
  const filling = run(world(NAMES, held(...near.slice(0, 60).map((n, k) => [n, (k % 10) / 10]))), 24000); const kept = ageOf(filling).told.filter((row) => row.what === "wonder"); assert.equal(kept.length, 24); assert.ok(kept.every((row, at) => !at || row.on >= kept[at - 1].on)); assert.deepEqual(Object.keys(filling.hisSpace.age).filter((key) => /wonder|gift/.test(key)), []);
  const none = run(world(["Warp Two"]), 400); assert.equal(giftOf(none, "research"), 1); assert.equal(JSON.stringify(none.hisSpace).includes("wonder"), false);
  assert.equal(foundAt(0, 5), 0); assert.ok(foundAt(4, 5) < FULL * MILLION); assert.equal(GALAXY.key, "galaxy"); assert.equal(regionOfStar(wondersIn(12)[0].key), 12);
});

test("the AI is told nothing of them", () => {
  const open = withDoor(world(), HIM, near[3], when).world, later = run(open, 300), with_ = [spaceLine(later, HIM, { date: addGameDays(DAY, 300), from: DAY }), sheetOf(later, HIM, addGameDays(DAY, 1))], quiet = withAge(later, (age) => ({ told: age.told.filter((row) => row.what !== "wonder") }));
  assert.ok(ageOf(later).told.length > ageOf(quiet).told.length); assert.deepEqual(with_, [spaceLine(quiet, HIM, { date: addGameDays(DAY, 300), from: DAY }), sheetOf(quiet, HIM, addGameDays(DAY, 1))]);
});
