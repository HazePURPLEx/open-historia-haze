/*! Open Historia — what he does on foot in a colony of his, kept in the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { chooses, colonyBy, doesOf, moneyOf, withColony, withDistrict } from "./colony.js";
import { factionAt } from "./factions.js";
import { airlessIn, leakRules, withAirLost, withFoughtOn, withKilled } from "./onFoot.js";
import { ageOf, withAge } from "./record.js";

const HIM = "Zed Smith", DAY = "2030-01-15", when = { date: DAY }, TECHS = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine", "Domes"];
const card = (name, more = {}) => ({ id: name.toLowerCase().replace(/ /g, "-"), name, group: "people", status: "active", ...more });
const start = ({ people = 800, factions = [], rules = null } = {}) => {
  const { world, id } = withColony({ person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 4e12 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: TECHS.map((name) => ({ name, date: "2020-01-01" })) }, hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [] }, circle: { people: [card("Hana Kim"), card("Marek Wolny")] } }, { name: "Ares", place: "mars", site: "Gale Crater" }, "2029-01-01");
  const plots = ["homes", "works", "farm", "water"].map((what, at) => ({ at, what, since: "2029-01-01", on: "2029-06-01" }));
  return { id, world: { ...withAge(world, (age) => ({ colonies: age.colonies.map((one) => ({ ...one, people, plots })), ...(factions.length ? { factions: factions.map((one) => ({ ...one, of: [id] })) } : {}) })), ...(rules ? { builtInRules: rules } : {}) } };
};
const CITY = [{ id: "f1", kind: "city", name: "The people of Ares", since: "2029-06-01", mood: 60, has: [], no: [] }];

test("whoever he shoots is dead, on their card too, and one fewer lives there", () => {
  const { world, id } = start(), one = withKilled(world, { colony: id, name: "Hana Kim" }, when).world, two = withKilled(one, { colony: id }, when).world, three = withKilled(two, { colony: id, name: "Marek Wolny", lives: false }, when).world;
  assert.equal(colonyBy(one, id).people, 799); assert.equal(one.circle.people[0].status, "dead"); assert.equal(one.circle.people[0].died, DAY); assert.equal(one.circle.people[1].status, "active"); assert.equal(colonyBy(two, id).people, 798); assert.equal(colonyBy(three, id).people, 798, "a guest never lived there"); assert.equal(three.circle.people[1].status, "dead");
  assert.equal(withKilled(three, { colony: id, name: "Hana Kim" }, when).world, three, "nobody dies twice"); assert.equal(world.circle.people[0].status, "active");
  const rows = ageOf(three).told.filter(({ what }) => what === "shot"); assert.equal(rows.length, 1, "one line for the day"); assert.equal(rows[0].says, "Hana Kim, Marek Wolny and 1 more were shot dead in Ares"); assert.equal(ageOf(one).told.at(-1).says, "Hana Kim was shot dead in Ares");
});
test("a dome that lost its air has its dead and gives nothing until it is mended, by itself and for nothing", () => {
  const { world, id } = start(), had = colonyBy(world, id), done = withAirLost(world, { colony: id, at: 1, names: ["Hana Kim"] }, when), now = colonyBy(done.world, id);
  assert.equal(done.dead, 100, "half of a quarter of 800"); assert.equal(now.people, 700); assert.equal(done.world.circle.people[0].status, "dead"); assert.ok(done.on > DAY); assert.deepEqual(airlessIn(now, DAY), [1]);
  assert.ok(doesOf(had, "works", DAY) > 0); assert.equal(doesOf(now, "works", DAY), 0); assert.ok(doesOf(now, "homes", DAY) > 0); assert.ok(moneyOf(done.world, now, DAY).makes < moneyOf(world, had, DAY).makes);
  assert.match(withDistrict(done.world, HIM, { colony: id, at: 1, what: "park" }, when).problem, /being mended/); assert.notEqual(chooses(done.world, now, DAY)?.at, 1);
  assert.ok(ageOf(done.world).told.some(({ says }) => says === "The dome of the works in Ares lost its air. 100 people died")); assert.equal(done.world.person.values.fortune, world.person.values.fortune);
  const later = settleSpace(done.world, HIM, DAY, addGameDays(done.on, 1)), then = colonyBy(later.world || later, id); assert.equal(ageOf(later.world || later).on, addGameDays(done.on, 1)); assert.ok(doesOf(then, "works", addGameDays(done.on, 1)) > 0); assert.deepEqual(airlessIn(then, addGameDays(done.on, 1)), []);
});
test("where they speak for themselves they hold it against him; his own numbers for it count", () => {
  const { world, id } = start({ factions: CITY }), mood = (all) => factionAt(all, id).mood; assert.equal(mood(world), 60); assert.equal(mood(withKilled(world, { colony: id }, when).world), 55); assert.equal(mood(withAirLost(world, { colony: id, at: 2 }, when).world), 35);
  assert.deepEqual([leakRules(world, { shuts: 1, thin: 1, pane: 100 }).shuts, leakRules(world, { thin: 1 }).thin], [0.6, 0.35]); assert.deepEqual(leakRules(world, {}).rocket, { harm: 300, bursts: 6 });
});
test("nothing happens where there is nothing, and the last of them can go", () => {
  const { world, id } = start({ people: 1 }); assert.equal(withKilled(world, { colony: "nowhere" }, when).world, world); assert.equal(withAirLost(world, { colony: id, at: 9 }, when).world, world);
  const none = withKilled(withKilled(world, { colony: id }, when).world, { colony: id }, when).world; assert.equal(colonyBy(none, id).people, 0); assert.equal(withAirLost(none, { colony: id, at: 0 }, when).dead, 0);
});
test("a whole spree is one change with one Undo, which gives everybody back", () => {
  const { world, id } = start({ factions: CITY }), done = withFoughtOn(world, { colony: id, killed: [{ name: "Hana Kim" }, { name: "" }, { name: "" }], lost: [{ at: 1, names: ["Marek Wolny"] }] }, when); assert.equal(done.dead, 103); assert.equal(withFoughtOn(done.world, { colony: id, killed: [{ name: "Hana Kim", counted: true }] }, when).dead, 0);
  const kept = withRecordChange(world, done.world, { source: "You (On foot)", date: DAY, round: 1, player: HIM }), [entry, more] = kept.recordChanges; assert.ok(entry && !more); assert.ok(entry.notes.some((one) => one.includes("shot dead in Ares")), entry.notes.join(" | ")); assert.ok(entry.notes.some((one) => one.includes("lost its air. 100 people died")), entry.notes.join(" | "));
  const back = undoRecordChange(kept, entry.id), now = back.world || back; assert.equal(colonyBy(now, id).people, 800); assert.deepEqual(airlessIn(colonyBy(now, id), DAY), []); assert.ok(now.circle.people.every(({ status }) => status === "active")); assert.equal(factionAt(now, id).mood, 60);
});
