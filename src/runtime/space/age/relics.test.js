/*! Open Historia — tests of the star charts, relics, luxuries, feast food and starlight fuel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { countriesFromSpace, needsFromSpace } from "./aloft.js";
import { asksFor } from "./economy.js";
import { factionsOf } from "./factions.js";
import { luxuriesFor, luxuriesOn, luxuryOf, luxuryPull } from "./luxuries.js";
import { spaceHolds } from "./credits.js";
import { ageOf } from "./record.js";
import { bidsFor, chartPrice, nextChart, nextRelic, relicPlaces, relicsOf, relicsPart, relicWorld, showrooms, withChart, withRelicShown, withRelicSold } from "./relics.js";
import { canMake, fuelBuyers, fuelPays, sparePart, wantFuel, withFeast, withFuelSold, withFuelStopped, withMade } from "./spareGoods.js";
import { hasOf } from "./wares.js";

const ME = "Zed Smith", DAY = "2060-01-15", when = { date: DAY, round: 3 };
const plots = (...what) => what.map((one, at) => ({ at, what: one, on: "2040-01-01" }));
const colony = (id, place, people) => ({ id: `colony-${id}`, name: `Home ${id}`, place, spot: 0, since: "2040-01-01", people, plots: plots("homes", "farm", "power", "mine", "water") });
const world = ({ age = {}, homes = [colony(1, "mars", 9e4)], rules = "" } = {}) => ({
  person: { name: ME, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e13 } }, ...(rules ? { builtInRules: rules } : {}),
  character: { settings: { fortuneStat: "fortune" }, businesses: [], possessions: [{ id: "item-1", name: "Mill House", category: "Properties", value: 4e5 }] },
  hisSpace: { on: DAY, age: { credits: 1e13 / 1000, on: DAY, tree: { found: ["Domes", "Fusion Engine", "Star Gates", "First Wormhole"].map((name) => ({ name, on: "2040-01-01" })) }, colonies: homes, ...age } },
});
const play = (start, cuts) => { let now = start, at = DAY; for (const days of cuts) { const to = addGameDays(at, days); now = JSON.parse(JSON.stringify(settleSpace(now, ME, at, to).world)); at = to; } return now; };
const fortune = (one) => one.person.values.fortune;

test("each chart leads to the next world with relics, further out and dearer than the last", () => {
  let now = world(), last = 0; assert.deepEqual(relicPlaces(now, DAY), []);
  for (let n = 0; n < 4; n += 1) {
    const costs = chartPrice(now), had = spaceHolds(now, ME), star = nextChart(now, DAY), done = withChart(now, ME, when); assert.equal(done.star, star); assert.equal(costs, (10 + 5 * n) * 1e9); assert.equal(had - spaceHolds(done.world, ME), costs);
    now = done.world; const places = relicPlaces(now, DAY); assert.equal(places.length, n + 1); assert.ok(places.at(-1).ly >= last); last = places.at(-1).ly; assert.equal(places.at(-1).place, relicWorld(star));
  }
  assert.equal(relicsPart.moved(ageOf(world()), ageOf(now)).length, 4);
});
test("people of his on such a world dig one up every three months, and cut-up skips leave the same", () => {
  const place = relicWorld(nextChart(world(), DAY)), start = world({ homes: [colony(1, "mars", 9e4), colony(2, place, 500)] });
  assert.equal(nextRelic(start, place, DAY), "2060-04-01");
  const long = play(start, [400]); assert.deepEqual(relicsOf(long).map(({ on }) => on), ["2061-01-01", "2060-10-01", "2060-07-01", "2060-04-01"]);
  for (const cuts of [[77, 323], [76, 1, 100, 223], Array(40).fill(10)]) assert.deepEqual(ageOf(play(start, cuts)), ageOf(long));
  assert.equal(relicsOf(play(world(), [400])).length, 0);
});
test("three bid for a relic, others the next month; one is sold for what was bid, or stands in a home of his", () => {
  const place = relicWorld(nextChart(world(), DAY)), id = `${place}#2060-01-01`, start = world({ age: { relics: { [id]: { on: "2060-01-01" } } } }), bids = bidsFor(start, id, DAY);
  assert.equal(bids.length, 3); assert.deepEqual(bidsFor(start, id, "2060-01-30"), bids); assert.notDeepEqual(bidsFor(start, id, "2060-02-01"), bids); assert.ok(bids.every(({ amount }) => amount >= 2e9 && amount <= 12e9));
  const sold = withRelicSold(start, ME, id, bids[0].key, when); assert.equal(fortune(sold.world) - fortune(start), bids[0].amount); assert.equal(relicsOf(sold.world).length, 0); assert.ok(withRelicSold(sold.world, ME, id, bids[0].key, when).problem);
  const [room] = showrooms(start), shown = withRelicShown(start, id, room.id, when).world; assert.equal(relicsOf(shown)[0].home, "item-1"); assert.equal(relicsOf(withRelicShown(shown, id, "", when).world)[0].home, ""); assert.ok(withRelicShown(start, id, "item-9", when).problem);
});
test("a great city has the luxuries of his other worlds, never its own, and more people move there", () => {
  const homes = [colony(1, "mars", 2e6), colony(2, "moon", 2e4), colony(3, "venus", 900), colony(4, "ceres", 5e4)], now = world({ homes }), [mars, moon] = homes;
  assert.deepEqual(luxuriesOn(now, DAY).map(({ name }) => name), ["Mars wine", "Moon glass", "Ceres salt"]); assert.equal(luxuryOf("p:alpha-centauri:4"), "Alpha Centauri IV pearls");
  assert.deepEqual(luxuriesFor(now, mars, DAY).map(({ place }) => place), ["moon", "ceres"]); assert.deepEqual(luxuriesFor(now, moon, DAY), []); assert.equal(luxuryPull(now, mars, DAY), 1.04);
  const without = world({ homes, rules: JSON.stringify({ "g-lux-more": "0" }) }); assert.ok(Math.abs(asksFor(now, mars, DAY) / asksFor(without, mars, DAY) - 1.04) < 1e-9);
});
test("feast food takes spare food, and those it is sent to think better of him", () => {
  const start = world({ age: { goods: { all: { people: 35000, ships: 25000 } }, factions: [{ id: "faction-1", kind: "city", name: "Home 1", since: "2050-01-01", of: ["colony-1"], mood: 50 }] } });
  const can = canMake(start, "feast", DAY); assert.ok(can >= 1 && can <= 3); const made = withMade(start, "feast", can, when).world; assert.equal(hasOf(made, "feast"), can); assert.equal(ageOf(made).goods.all.people, 35000 - 10000 * can); assert.ok(withMade(made, "feast", 1, when).problem || can < 3);
  const sent = withFeast(made, "faction-1", when).world; assert.equal(factionsOf(sent)[0].mood, 60); assert.equal(hasOf(sent, "feast"), can - 1); assert.ok(withFeast(start, "faction-1", when).problem);
});
test("a country takes a load of starlight fuel a month, pays for it and needs him, for as long as there is any", () => {
  const start = world({ age: { wares: { fuel: 3 } } }), one = wantFuel(start, DAY)[0], done = withFuelSold(start, one, when).world;
  assert.equal(hasOf(done, "fuel"), 2); assert.equal(needsFromSpace(done, one, DAY)[0].worth, 14); assert.ok(countriesFromSpace(done, DAY).includes(one)); assert.equal(sparePart.month(done, DAY)[0].amount, fuelPays(done));
  const long = play(done, [120]); assert.equal(hasOf(long, "fuel"), 0); assert.equal(fuelBuyers(long, "2060-05-14")[0].sent, false); assert.deepEqual(needsFromSpace(long, one, "2060-05-14"), []); assert.deepEqual(sparePart.month(long, "2060-05-14"), []);
  for (const cuts of [[17, 103], [1, 50, 69], Array(120).fill(1)]) { const cut = play(done, cuts); assert.deepEqual(ageOf(cut), ageOf(long)); assert.ok(Math.abs(fortune(cut) - fortune(long)) < 0.02); }
  assert.deepEqual(fuelBuyers(withFuelStopped(done, one, when).world, DAY), []);
});
test("a world he has destroyed has no relics to go to, and no chart leads there", () => {
  const star = nextChart(world(), DAY), place = relicWorld(star), gone = { [place]: "2059-01-01" };
  assert.notEqual(nextChart(world({ age: { gone } }), DAY), star);
  assert.deepEqual(relicPlaces(world({ age: { gone, charts: { [star]: "2058-01-01" } } }), DAY), []);
});
test("no country pays for starlight fuel where the rule for how much it takes is gone", () => {
  const now = world({ age: { fuels: { France: { since: "2059-12-01", paid: "" } } }, rules: { "g-fuel-each": "" } });
  assert.equal(fuelBuyers(play(now, [60]), "2060-03-15")[0].sent, false);
});
