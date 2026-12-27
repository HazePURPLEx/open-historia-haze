/*! Open Historia — the space age's record, its days and its money © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { fortuneOf, withMoneyIn } from "../../character.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { labsOpening, normalizeSpace, spaceAtWork } from "../atWork.js";
import { monthOn, settleSpace, spaceAYear, spaceMoved, withAdded } from "../program.js";
import { foundChanged, spaceChanged } from "./whatHappened.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { backTo, withMoment } from "../../rewind.js";
import { colonyOf, readyToCarry, withCarried } from "./carry.js";
import { monthOfAge } from "./money.js";
import { partsOf, standInParts } from "./parts.js";
import { ageOf, newAgeId, normalizeAge, told, TOLD_MOST, withAge } from "./record.js";
import { settleAge } from "./settle.js";

const HIM = "Zed Smith", DAY = "2030-01-01", END = "2031-01-01";
const world = (age, { money = 4e9, ...space } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Life Support", "Living off the Land", "Rocketry"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, ...space, ...(age ? { age } : {}) },
});
const json = (value) => JSON.parse(JSON.stringify(value));
const run = (from, cuts, start = DAY, end = END) => { let at = start, next = from, turn = 0; const sums = { in: 0, out: 0 }; while (at < end) { const day = addGameDays(at, Math.min(cuts[turn % cuts.length], diffGameDays(at, end))), done = settleSpace(next, HIM, at, day); next = json(done.world); sums.in += Math.round(done.money.in * 100); sums.out += Math.round(done.money.out * 100); at = day; turn += 1; } return { world: next, sums }; };
afterEach(() => standInParts(null));

// Three stand-ins: a technology that comes a little nearer every day, a ship that goes to and fro, and a town with a birth on the first of each month.
const tech = {
  key: "tech", begin: (now) => ({ pace: Math.round((100 / 77.7) * (ageOf(now).stars.quick ? 2 : 1) * 1e6) / 1e6 }),
  nextDay: (age, from, { pace }) => (age.tree.going.length ? addGameDays(from, Math.ceil((100 - age.tree.going[0].done) / pace)) : ""),
  onDay: (now, day, { from, kept }) => {
    const [one] = ageOf(now).tree.going;
    if (!one) return { world: now };
    const done = Math.min(100, Math.round((one.done + kept.pace * diffGameDays(from, day)) * 1e6) / 1e6), found = done >= 100, row = { on: day, what: "found", id: one.name, says: `${one.name} is found` };
    return { world: withAge(now, (age) => ({ tree: { ...age.tree, going: found ? [{ name: `Next after ${age.tree.found.length + 1}`, since: day, done: 0 }] : [{ ...one, done }], found: found ? [...age.tree.found, { name: one.name, on: day }] : age.tree.found }, ...(found ? told(age, row) : {}) })), happened: found ? [row] : [] };
  },
  month: (now) => ageOf(now).tree.found.map(({ name }) => ({ key: name, name, amount: 100 / 3 })),
};
const ship = {
  key: "ship", nextDay: (age) => age.fleets.map((one) => one.leg.due).sort()[0] || "",
  onDay: (now, day) => ({ world: withAge(now, (age) => ({ fleets: age.fleets.map((one) => (one.leg.due <= day ? { ...one, trips: (one.trips || 0) + 1, leg: { from: one.leg.to, to: one.leg.from, left: day, due: addGameDays(day, one.leg.takes), takes: one.leg.takes } } : one)) })) }),
  month: (now) => ageOf(now).fleets.map((one) => ({ key: one.id, name: one.name, amount: -1234.56789 })),
};
const town = {
  key: "town", nextDay: (age, from) => (age.colonies.length ? `${addGameDays(`${from.slice(0, 7)}-01`, 32).slice(0, 7)}-01` : ""),
  onDay: (now, day) => ({ world: day.endsWith("-01") ? withAge(now, (age) => ({ colonies: age.colonies.map((one) => ({ ...one, people: one.people + Math.floor(one.people / 40) })) })) : now }),
  month: (now) => ageOf(now).colonies.map((one) => ({ key: one.id, name: one.name, amount: one.people * 7.77 })),
};
const BUSY = { tree: { going: [{ name: "Domes", since: DAY, done: 12.5 }] }, fleets: [{ id: "fleet-1", name: "First Fleet", leg: { from: "earth", to: "mars", left: DAY, due: addGameDays(DAY, 13), takes: 13 } }, { id: "fleet-2", name: "Red Sails", leg: { from: "mars", to: "earth", left: DAY, due: addGameDays(DAY, 40), takes: 41 } }], colonies: [{ id: "colony-1", name: "Ares", people: 1200 }] };

test("a year in one skip, in 365 and cut anyhow is the same record and the same money, to the penny", () => {
  standInParts([tech, ship, town]);
  const once = run(world(BUSY), [366]), daily = run(world(BUSY), [1]), odd = run(world(BUSY), [3, 30, 1, 77, 12]);
  assert.deepEqual(daily.world.hisSpace, once.world.hisSpace); assert.deepEqual(odd.world.hisSpace, once.world.hisSpace);
  assert.deepEqual(daily.sums, once.sums); assert.deepEqual(odd.sums, once.sums);
  assert.equal(Math.round(fortuneOf(daily.world, HIM) * 100), Math.round(fortuneOf(once.world, HIM) * 100));
  const age = ageOf(once.world);
  assert.equal(age.on, END); assert.equal(age.fleets[0].trips, 28); assert.ok(age.tree.found.length >= 4); assert.ok(age.colonies[0].people > 1500);
  assert.ok(once.sums.in > 1e6 && once.sums.out > 2e6);
});

test("what is read when a skip begins stands for all of it, and no day is worked out twice", () => {
  standInParts([tech]);
  const start = world({ tree: { going: [{ name: "Domes", since: DAY, done: 0 }] } }), quick = withAge(start, () => ({ stars: { quick: {} } }));
  assert.equal(settleAge(start, HIM, DAY, "2030-03-01").happened.length, 0); assert.equal(settleAge(quick, HIM, DAY, "2030-03-01").happened.length, 1);
  const half = settleAge(start, HIM, DAY, "2030-02-01").world;
  assert.deepEqual(settleAge(half, HIM, DAY, "2030-02-01"), { world: half, money: { in: 0, out: 0 }, happened: [] });
  assert.deepEqual(settleAge(half, HIM, DAY, "2030-03-01").world.hisSpace, settleAge(start, HIM, DAY, "2030-03-01").world.hisSpace);
});

test("something overdue is done the day after, and never missed", () => {
  standInParts([ship]);
  const late = world({ fleets: [{ id: "fleet-1", name: "Late", leg: { from: "earth", to: "mars", left: "2029-01-01", due: "2029-02-01", takes: 500 } }] });
  assert.equal(ageOf(settleAge(late, HIM, DAY, END).world).fleets[0].leg.left, "2030-01-02");
});

test("a game with nothing of it has no such record, and is saved as it was", () => {
  const craft = [{ id: "a", name: "A", kind: "satellites", job: "internet", count: 20, to: "orbit", engine: "rocket", from: null, left: DAY, due: DAY }], old = { site: null, craft, bases: [], jobs: {}, business: null, on: DAY };
  assert.equal(JSON.stringify(normalizeSpace(old)), JSON.stringify(old));
  for (const age of [null, {}, [], "x", { on: DAY, pence: { in: 5 } }, { tree: { found: [], going: [] }, fleets: [], worlds: {}, towards: "" }]) assert.equal("age" in normalizeSpace({ ...old, age }), false);
  standInParts([tech, ship, town]);
  const after = settleSpace(world(null, { craft }), HIM, DAY, END).world;
  assert.equal("age" in after.hisSpace, false);
  assert.deepEqual(ageOf({}), ageOf(after)); assert.deepEqual([ageOf({}).tree.going, ageOf({}).him], [[], null]);
  // And one that has had something and has it no longer.
  assert.equal("age" in withAge(withAge(after, () => ({ fleets: [{ id: "fleet-1" }] })), () => ({ fleets: [] })).hisSpace, false);
});

test("a part nobody has built yet, and what a row came with, are kept; what makes no sense is left out", () => {
  const raw = { on: DAY, later: { some: ["thing"] }, vault: { place: "moon", lng: 1, lat: 2 }, tree: { found: [{ name: "Domes", on: DAY }, { name: "Domes", on: END }, { name: "Shields", on: "soon" }], funding: 2, odd: 1 }, fleets: [{ id: "fleet-1", odd: { more: true } }, { id: "fleet-1" }, { name: "No id" }, null], told: [{ on: DAY, what: "found", id: "Domes" }, { on: "x", what: "found" }] };
  const kept = normalizeAge(raw);
  assert.deepEqual(kept, { on: DAY, later: raw.later, vault: raw.vault, tree: { odd: 1, found: [{ name: "Domes", on: DAY }], funding: 2 }, fleets: [{ id: "fleet-1", odd: { more: true } }], told: [{ on: DAY, what: "found", id: "Domes" }] });
  assert.equal(normalizeAge(kept), kept); assert.deepEqual(json(kept), normalizeAge(json(kept)));
  assert.equal(ageOf(world({ told: Array.from({ length: 260 }, (_, n) => ({ on: DAY, what: "x", id: `${n}` })) })).told.length, TOLD_MOST);
});

test("ids are never given twice while the old one is still told of", () => {
  assert.equal(newAgeId(world(), "fleet"), "fleet-1");
  const some = world({ fleets: [{ id: "fleet-3" }], told: [{ on: DAY, what: "gone", id: "fleet-7" }], colonies: [{ id: "colony-2" }] });
  assert.deepEqual([newAgeId(some, "fleet"), newAgeId(some, "colony"), newAgeId(some, "yard")], ["fleet-8", "colony-3", "yard-1"]);
});

test("its money is in the month's and the year's sums, and beside what he had there already", () => {
  standInParts([ship, town]);
  const his = world(BUSY, { craft: [{ id: "a", name: "A", kind: "satellites", job: "internet", count: 20, to: "orbit", left: DAY, due: DAY }] }), alone = monthOn(world(null, { craft: his.hisSpace.craft }), DAY);
  assert.deepEqual(monthOn(his, DAY), [...alone, ...monthOfAge(his, DAY)]); assert.equal(monthOfAge(his, DAY).length, 3);
  assert.equal(Math.round(spaceAYear(his, DAY).out), Math.round(1234.56789 * 24));
  const done = settleSpace(his, HIM, DAY, "2030-01-31"), before = settleSpace(world(null, { craft: his.hisSpace.craft }), HIM, DAY, "2030-01-31");
  assert.ok(Math.abs(done.money.in - before.money.in - (1200 * 7.77 * 30) / (365 / 12)) < 0.02);
});

test("where he can't pay, nothing of his stops", () => {
  standInParts([ship]);
  const poor = settleSpace(world({ fleets: BUSY.fleets }, { money: 10 }), HIM, DAY, END);
  assert.ok(poor.unpaid > 1000); assert.equal(fortuneOf(poor.world, HIM), 0); assert.equal(poor.money.out, 10); assert.equal(ageOf(poor.world).fleets[0].trips, 28);
});

test("money past £90 trillion is in whole pounds, and none of it goes astray", () => {
  let rich = world(null, { money: 9e13 - 1.25 });
  rich = withMoneyIn(rich, HIM, { amount: 1.13, text: "A little", date: DAY }).world; assert.equal(fortuneOf(rich, HIM), 9e13 - 0.12);
  for (let turn = 0; turn < 50; turn += 1) rich = withMoneyIn(rich, HIM, { amount: 1000001, text: "More", date: DAY }).world;
  assert.equal(fortuneOf(rich, HIM), 9e13 + 50 * 1000001);
  const vast = withMoneyIn(world(null, { money: 5e15 }), HIM, { amount: 3, text: "Three pounds", date: DAY }).world;
  assert.equal(fortuneOf(vast, HIM), 5e15 + 3);
});

const BASE = { id: "ares", name: "Ares", place: "mars", site: "Gale Crater", left: "2028-01-01", since: "2028-09-01", people: 6, engine: "rocket", adds: [{ what: "homes", count: 1, left: "2028-06-01", on: "2028-12-01" }, { what: "works", count: 1, left: "2028-06-01", on: "2029-01-01" }, { what: "lab", count: 1, left: "2029-06-01", on: "2030-03-01" }, { what: "people", count: 4, left: "2028-06-01", on: "2029-01-01" }, { what: "people", count: 5, left: "2029-12-01", on: "2030-02-01" }] };
test("a base carried into a colony takes everything with it, and is never counted by both", () => {
  const his = world(null, { bases: [BASE, { ...BASE, id: "one", name: "Station One", place: "orbit", site: "Earth orbit", adds: [] }] });
  assert.deepEqual(readyToCarry(his, DAY).map(({ id }) => id), ["ares"]); assert.ok(withCarried(his, "one", DAY).problem);
  const { world: next, id } = withCarried(his, "ares", DAY), [colony] = ageOf(next).colonies;
  assert.deepEqual([colony.id, colony.name, colony.place, colony.base, colony.people, colony.since], [id, "Ares", "mars", "ares", 10, "2028-09-01"]);
  assert.deepEqual(colony.plots.map(({ at, what, on }) => [at, what, on]), [[0, "homes", "2028-12-01"], [1, "works", "2029-01-01"], [2, "lab", "2030-03-01"]]);
  assert.deepEqual(colony.coming, [{ people: 5, on: "2030-02-01" }]); assert.deepEqual(colony.spot, { lng: 137.8, lat: -5.4 });
  const saved = json(next);
  assert.deepEqual(normalizeSpace(saved.hisSpace).bases[0], { ...BASE, colony: id, handed: DAY });
  // The day before it was the base's, and from that day it is the colony's.
  const rows = (now, date) => monthOn(now, date).filter((row) => row.base === "ares").length;
  assert.deepEqual([rows(his, DAY), rows(saved, addGameDays(DAY, -1)), rows(saved, DAY)], [2, 2, 0]);
  assert.deepEqual([labsOpening(his, DAY, END), labsOpening(saved, DAY, END)], [["2030-03-01"], ["2030-03-01"]]);
  for (const date of [DAY, addGameDays(DAY, -1), END]) assert.equal(spaceAtWork(his, date).learning, spaceAtWork(saved, date).learning);
  assert.ok(withAdded(saved, HIM, { base: "ares", what: "homes" }, { date: DAY }).problem); assert.ok(withCarried(saved, "ares", DAY).problem);
  assert.equal(colonyOf(BASE, "2030-02-01").people, 15);
});

test("what happened is said after a skip and in the history of changes", () => {
  standInParts([{ ...tech, moved: (was, now) => now.tree.found.slice(was.tree.found.length).map(({ name }) => `Found: ${name}`) }]);
  const before = world({ tree: { going: [{ name: "Domes", since: DAY, done: 50 }] } }), after = settleSpace(before, HIM, DAY, "2030-02-20");
  assert.deepEqual(after.ofAge.map(({ id }) => id), ["Domes"]); assert.deepEqual(foundChanged(before, after.world, { from: DAY, to: "2030-02-20" }), ["Domes: Towns under glass: seven districts become nineteen."]); assert.deepEqual(spaceChanged(before, after.world, { from: DAY, to: "2030-02-20" }), []);
  assert.deepEqual(spaceMoved(before.hisSpace, after.world.hisSpace), ["Found: Domes"]);
});

test("Undo and Rewind take it back whole", () => {
  const before = world({ fleets: [{ id: "fleet-1", name: "First Fleet" }] }), after = withAge(before, () => ({ fleets: [{ id: "fleet-1", name: "Red Sails" }, { id: "fleet-2" }], towards: "orion" }));
  const changed = withRecordChange(before, after, { id: "c1", source: "player", date: DAY, player: HIM });
  const undone = undoRecordChange(changed, "c1");
  assert.equal(undone.blocked, ""); assert.deepEqual(ageOf(undone.world), ageOf(before));
  const marked = withMoment({ ...before, character: { ...before.character, powers: [{ name: "Rewind", act: "back" }] } }, { id: "m1", text: "Then", date: DAY }), back = backTo({ ...marked, hisSpace: after.hisSpace }, "m1");
  assert.deepEqual(ageOf(back.world), ageOf(before));
});

test("a very big game is well under 200 KB more, and ten years of it are worked out in seconds", () => {
  standInParts([tech, ship, town]);
  const many = (length, make) => Array.from({ length }, (_, n) => make(n));
  const age = {
    colonies: many(60, (n) => ({ id: `colony-${n}`, name: "Tranquility", place: "p:tau-ceti:3", since: "2031-04-02", run: "person-120", calling: "science", people: 1250000, plots: many(61, (at) => ({ at, what: "homes" })) })),
    fleets: many(40, (n) => ({ id: `fleet-${n}`, name: "First Fleet", lead: "person-31", ships: { scout: 4, freighter: 30, builder: 10, cruiser: 20, ark: 10 }, at: "mars", order: { do: "trade", from: "earth", to: "mars" }, leg: { from: "earth", to: "mars", left: DAY, due: addGameDays(DAY, 3 + (n % 9)), takes: 3 + (n % 9) } })),
    stars: Object.fromEntries(many(600, (n) => [`s:${n}:41`, { seen: "2041-05-01", people: 3 }])), regions: Object.fromEntries(many(480, (n) => [n, { begun: "2044-01-01", share: 3, run: "person-88" }])), tree: { going: [{ name: "Domes", since: DAY, done: 1 }], found: many(64, (n) => ({ name: `Technology ${n}`, on: "2030-01-01" })) },
  };
  const his = world(age), size = JSON.stringify(normalizeSpace(his.hisSpace).age).length / 1024;
  assert.ok(size < 180, `${size} KB`);
  const start = Date.now(); settleSpace(his, HIM, DAY, "2040-01-01"); const took = Date.now() - start;
  assert.ok(took < 6000, `${took} ms`);
  if (process.env.SAY) console.log(size, "KB", took, "ms");
});

test("today's own list holds together: every part has a name of its own", () => { const keys = partsOf().map(({ key }) => key); assert.equal(new Set(keys).size, keys.length); });
