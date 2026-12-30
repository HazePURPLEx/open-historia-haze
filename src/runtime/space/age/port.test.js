/*! Open Historia — his port on the Earth, and what each of its maps does for space: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf } from "../../character.js";
import { addGameDays } from "../../gameDates.js";
import { gripOf, STEPS as GRIP_STEPS } from "../../grip.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { yourStatRows } from "../../yourStats.js";
import { settleSpace } from "../program.js";
import { freightersLanding, needsFromSpace, partsFromSpace, touchesEarth } from "./aloft.js";
import { EARTH_DIALS } from "./dials.js";
import { fleetsOf, withOrder } from "./fleets.js";
import { BACKS_AT } from "./backers.js";
import { FOR_EARTH } from "./forEarth.js";
import { landOfPort, portOf } from "./port.js";
import { portPart, withPort } from "./portBuilt.js";
import { ageOf } from "./record.js";
import { skiesOf } from "./skies.js";
import { spaceLine } from "./spaceLine.js";

const DAY = "2030-03-01", ME = "Zed Smith", when = { date: DAY, round: 3 }, LISBON = { name: "Lisbon", lng: -9.14, lat: 38.7, country: "Portugal" };
const world = ({ money = 1e9, freighters = 0, space = {}, ...more } = {}) => ({
  person: { name: ME, home: "France", stats: [...yourStatRows(), { key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } },
  hisSpace: { on: DAY, bases: [{ id: "base-1", name: "Dust", place: "mars", since: "2029-01-01", holds: 2 }], ...space, age: { on: DAY, tree: { found: ["Orbital Dock", "Fusion Engine"].map((name) => ({ name, on: "2029-01-01" })) }, ...(freighters ? { fleets: [{ id: "fleet-1", name: "Red Sails", ships: { freighter: freighters }, at: "earth" }] } : {}) } }, ...more,
});
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const skip = (from, at, days) => settleSpace(from, ME, at, addGameDays(at, days)).world;

test("one port, on land, for its price; moving it costs the same, and Undo gives back the port and the money", () => {
  const start = world(), built = ok(withPort(start, ME, LISBON, when));
  assert.deepEqual(portOf(built), { name: "Lisbon", lng: -9.14, lat: 38.7, province: "", country: "Portugal", since: DAY }); assert.equal(landOfPort(built), "Portugal");
  assert.equal(fortuneOf(built, ME), 1e9 - EARTH_DIALS.port);
  const moved = ok(withPort(built, ME, { ...LISBON, name: "Lagos", lng: 3.4, lat: 6.45, country: "Nigeria" }, when)); assert.equal(portOf(moved).country, "Nigeria"); assert.equal(fortuneOf(moved, ME), 1e9 - 2 * EARTH_DIALS.port);
  assert.match(withPort(start, ME, { ...LISBON, country: "" }, when).problem, /on land/); assert.match(withPort(world({ money: 3e6 }), ME, LISBON, when).problem, /costs/);
  assert.equal(portOf(start), null); assert.deepEqual(portPart.moved(ageOf(start), ageOf(built)), ["You built a port at Lisbon, in Portugal"]); assert.deepEqual(portPart.moved(ageOf(built), ageOf(moved)), ["Your port moved from Lisbon to Lagos, in Nigeria"]);
  const kept = withRecordChange(start, built, { source: "You (Space)", date: DAY, round: 3, player: ME }), undone = undoRecordChange(kept, kept.recordChanges.at(-1).id); const back = undone.world || undone;
  assert.equal(portOf(back), null); assert.equal(fortuneOf(back, ME), 1e9); assert.deepEqual(portOf(JSON.parse(JSON.stringify(kept))), portOf(built));
});

test("Freighters that trade with the Earth land there once they have been round: its trade grows and it needs him, and nowhere else", () => {
  const before = world({ freighters: 5 }), sent = ok(withOrder(ok(withPort(before, ME, LISBON, when)), ME, "fleet-1", { do: "trade", from: "earth", to: "mars" }, when)), without = ok(withOrder(before, ME, "fleet-1", { do: "trade", from: "earth", to: "mars" }, when));
  assert.equal(freightersLanding(sent), 0); assert.deepEqual(needsFromSpace(sent, "Portugal", DAY), []);
  const later = skip(sent, DAY, 1000), end = addGameDays(DAY, 1000), other = skip(without, DAY, 1000); assert.equal(freightersLanding(later), 5);
  assert.deepEqual(needsFromSpace(later, "Portugal", end), [{ what: "Goods from space land at your port there", worth: Math.round(EARTH_DIALS.portNeed / 2) }]); assert.deepEqual(needsFromSpace(later, "Spain", end), []); assert.deepEqual(needsFromSpace(other, "Portugal", end), []);
  assert.equal(partsFromSpace(later, "Portugal", end).trade - (partsFromSpace(other, "Portugal", end).trade || 0), EARTH_DIALS.portTrade / 2); assert.ok(touchesEarth(later));
  assert.ok(gripOf(later, "Portugal", { date: end, player: ME }).value > gripOf(other, "Portugal", { date: end, player: ME }).value);
  // Away again sooner, so more journeys in the same time.
  assert.ok(fleetsOf(sent)[0].round < fleetsOf(without)[0].round, `${fleetsOf(sent)[0].round} and ${fleetsOf(without)[0].round}`);
  // And in bits it comes to the same as at once.
  const bits = skip(skip(sent, DAY, 130), addGameDays(DAY, 130), 870); assert.deepEqual(fleetsOf(bits), fleetsOf(later));
  // The AI is told none of it.
  const line = spaceLine(before, ME, { date: DAY }); assert.ok(line); assert.equal(spaceLine(ok(withPort(before, ME, LISBON, when)), ME, { date: DAY }), line);
});

test("each of the Earth's maps says one thing to do for space from the first day, and what he has of it once he has", () => {
  const first = { person: { home: "France" }, hisSpace: {} }, ask = (now, map, near = []) => FOR_EARTH[map]({ world: now, player: ME, date: DAY, home: "France", near: () => near });
  for (const map of Object.keys(FOR_EARTH)) { const row = ask(first, map); assert.equal(row.done, false); assert.ok(row.words && Object.keys(row.go).length, map); }
  assert.deepEqual(ask(first, "political").go, { map: "political", country: "France" }); assert.deepEqual(ask(first, "atlas").go, { map: "atlas", port: true }); assert.deepEqual(ask(first, "net").go, { place: "orbit" });
  const up = { ...first, hisSpace: { craft: [{ id: "craft-1", name: "One", kind: "satellites", job: "weather", count: 1, to: "orbit", engine: "rocket", left: "2029-01-01", due: "2029-01-01" }] } };
  assert.match(ask(up, "net").words, /^Break into the military of the United States .* 17% faster\.$/); assert.deepEqual(ask(up, "net").go, { map: "net", country: "United States" });
  const his = { ...up, net: { countries: [{ name: "United States", held: { military: "siphon" }, coming: [], notice: 0, caught: null }] } }; assert.equal(ask(his, "net").done, true); assert.match(ask(his, "net").words, /17% faster/);
  assert.match(ask(first, "political", [{ country: "Peru", say: 50, may: true, back: null }]).words, /^Peru would back you/); assert.match(ask(first, "political", [{ country: "Peru", say: 50, may: true, back: { sends: "people", since: DAY } }]).words, /^Peru backs you\.$/);
  assert.match(ask(ok(withPort(world(), ME, LISBON, when)), "atlas").words, /will land at your port, Lisbon, Portugal\.$/);
});

test("what it takes to be backed is called on the maps as it is on the Power screen", () => {
  assert.equal(GRIP_STEPS.find(({ title }) => title === "Insider").at, BACKS_AT); assert.match(FOR_EARTH.political({ world: { person: {}, hisSpace: {} }, player: ME, date: DAY, home: "France", near: () => [] }).words, new RegExp(`an Insider there, with a grip of ${BACKS_AT}:`));
});

test("the days of a skip, asked for again: the same as the first time, and worked out anew when the world, a part of it or the days are others", () => {
  const at = addGameDays(DAY, 1000), end = addGameDays(at, 400), middle = addGameDays(at, 200), later = skip(ok(withOrder(ok(withPort(world({ freighters: 5 }), ME, LISBON, when)), ME, "fleet-1", { do: "trade", from: "earth", to: "mars" }, when)), DAY, 1000);
  const anew = (of, to) => skiesOf({ ...of }, at, to), first = skiesOf(later, at, end), again = skiesOf(later, at, end);
  assert.equal(again(end), first(end)); assert.notEqual(anew(later, end)(end), first(end)); for (const day of [at, middle, end]) assert.deepEqual(again(day), anew(later, end)(day));
  assert.deepEqual(skiesOf(later, at, middle)(middle), anew(later, middle)(middle));
  const age = later.hisSpace.age, changed = { ...later }; skiesOf(changed, at, end); changed.hisSpace = { ...later.hisSpace, age: { ...age, fleets: age.fleets.map((fleet) => ({ ...fleet, name: "Blue Sails" })) } };
  assert.equal(skiesOf(changed, at, end)(end).age.fleets[0].name, "Blue Sails"); assert.deepEqual(skiesOf(changed, at, end)(end), anew(changed, end)(end));
});
