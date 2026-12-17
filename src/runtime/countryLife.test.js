/*! Open Historia — moving to another country: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/countryLife.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { cityOf, marketOf, taxOfCountry } from "./countryLife.js";
import { homeOf, readPersonLines, skipPersonBlock, withHomeSettled } from "./person.js";
import { fileCharacterReply, livingHomeOf, normalizeCharacter, taxRates } from "./character.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { boostOf, venturesOwners } from "./ventures.js";
import { momentTitle } from "./moments.js";
import { momentComing, normalizePress } from "./press.js";

const D = "2016-03-01";
const world = (extra = {}) => ({
  ownerCodes: ["United Kingdom", "United States", "France"],
  person: { home: "United Kingdom", stats: [{ key: "publicProfile", label: "Public profile", kind: "index", minimum: 0, maximum: 100 }], values: { publicProfile: 22 } },
  schedule: { settings: { home: "London" } },
  character: normalizeCharacter({ possessions: [{ name: "Room in Hackney", category: "Properties", location: "London", home: true }], builds: [{ id: "r", name: "Regent", size: "robot", mark: 1, status: "ready" }] }), ...extra,
});
const told = (w, text) => readPersonLines(w, text, { date: D, player: "Zandar" }).world;

test("told he moves, all of him goes: his days, his home, his tax", () => {
  const there = told(world(), "[HOME] United States | a fresh start");
  assert.deepEqual([there.person.home, homeOf(there), there.schedule.settings.home, livingHomeOf(there.character)], ["United States", "United States", "United States", null]);
  assert.equal(there.character.possessions.length, 1, "his old room is his still");
  assert.deepEqual(taxRates(there.character), { company: 38, personal: 30 });
  const city = told(world(), "[HOME] United States | in: New York | a fresh start");
  assert.deepEqual([homeOf(city), city.person.moves.at(-1).note], ["New York", "a fresh start"]);
  assert.deepEqual(taxRates(world().character), { company: 20, personal: 30 }, "Britain's as they were");
  assert.equal(taxRates({ settings: { country: "France", taxCompany: 5 } }).company, 5, "a rate of his own stays his");
});

test("undone, all of it comes back", () => {
  const before = world();
  const back = undoRecordChange(withRecordChange(before, told(before, "[HOME] United States | in: New York"), { id: "m", player: "Zandar" }), "m").world;
  assert.deepEqual([homeOf(back), back.person.home, livingHomeOf(back.character)?.name, taxRates(back.character).company], ["London", "United Kingdom", "Room in Hackney", 20]);
  assert.match(skipPersonBlock(told(before, "[HOME] United States | in: New York"), { player: "Zandar" }), /Zandar lives in New York, United States/);
});

test("a home bought there in the same breath is the one he lives in", () => {
  const bought = fileCharacterReply(world(), "[CHARACTER] item add | name: Loft in Manhattan | category: Properties | location: New York | value: 900000 | home: yes", { player: "Zandar", date: D }).world;
  const there = told(bought, "[HOME] United States | a fresh start");
  assert.deepEqual([homeOf(there), livingHomeOf(there.character).name], ["New York", "Loft in Manhattan"]);
  // Nobody wrote the move: the skip finds his home is in another country, once.
  const found = withHomeSettled(bought, "United States", { date: D });
  assert.deepEqual([found.world.person.home, homeOf(found.world), livingHomeOf(found.world.character).name, taxRates(found.world.character).company], ["United States", "New York", "Loft in Manhattan", 38]);
  assert.equal(withHomeSettled(found.world, "United States", { date: D }).note, "");
  const back = told(found.world, "[HOME] United Kingdom | in: London");
  assert.equal(homeOf(back), "London");
  assert.equal(withHomeSettled(back, "Canada", { date: D }).world.person.home, "United Kingdom", "a city the map finds elsewhere moves nobody");
});

test("a game a few days old, with no schedule yet, goes the same way", () => {
  const { schedule: _none, ...fresh } = world();
  assert.equal(homeOf(told(fresh, "[HOME] United States | in: New York")), "New York");
  const bought = fileCharacterReply(fresh, "[CHARACTER] item add | name: Loft in Manhattan | category: Properties | location: New York | value: 900000 | home: yes", { player: "Zandar", date: D }).world;
  const found = withHomeSettled(bought, "United States", { date: D }).world;
  assert.deepEqual([homeOf(bought), found.person.home, homeOf(found), livingHomeOf(found.character).name], ["New York", "United States", "New York", "Loft in Manhattan"]);
});

test("a save stuck halfway is finished, not sent back", () => {
  const stuck = world({ person: { home: "United States", moves: [{ date: D, from: "United Kingdom", to: "United States" }] } });
  const done = withHomeSettled(stuck, "United Kingdom", { date: D }).world;
  assert.deepEqual([done.person.home, homeOf(done), done.person.moves.length], ["United States", "United States", 1]);
  const still = withHomeSettled(world(), "United Kingdom", { date: D }).world;
  assert.deepEqual([homeOf(still), still.character.settings.country, taxRates(still.character).company], ["London", "United Kingdom", 20]);
});

test("a bigger country finds his apps more people, and none finds them fewer", () => {
  const app = { name: "Z-Call", kind: "app", stage: "launched", owner: "him" };
  const growth = (country, venture = app) => boostOf(venture, venturesOwners({ character: { settings: { country } } }, "Zandar")).growth;
  assert.equal(growth("United Kingdom"), 1);
  assert.equal(growth("Monaco"), 1);
  assert.ok(growth("United States") > 1.5 && growth("United States") < 1.7, String(growth("United States")));
  assert.equal(growth("United States", { ...app, kind: "cafe" }), 1, "a café has its street");
  assert.equal(marketOf("China"), 2);
  assert.deepEqual(taxOfCountry("the USA"), taxOfCountry("United States"));
  assert.equal(taxOfCountry("Atlantis"), null);
});

test("what he is asked to is named for where he lives", () => {
  assert.equal(momentComing(world(), { player: "Zandar", date: D }).outlet, "London Young Inventor of the Year");
  const there = told(world(), "[HOME] United States | in: New York");
  const asked = momentComing(there, { player: "Zandar", date: D });
  assert.equal(asked.outlet, "New York Young Inventor of the Year");
  assert.equal(normalizePress([asked])[0].outlet, "New York Young Inventor of the Year", "and kept so");
  assert.equal(momentTitle("talk", { country: "France" }), "The Future Stage in France");
  assert.equal(cityOf("United States", "United States"), "");
});
