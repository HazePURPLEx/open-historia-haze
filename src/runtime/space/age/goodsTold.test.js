/*! Open Historia — tests of what the galaxy Advisor is told of his rare goods, and of the orders for them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { galaxyPrompt, rulesFor, sheetOf } from "./galaxyAdvisor.js";
import { GOODS_MOST, goodsCount, GOODS_ORDERS } from "./goodsTold.js";
import { HOLES } from "./holes.js";
import { readOrders, withOrders } from "./orders.js";
import { bidsFor, nextChart, relicsOf, relicWorld, withChart, withRelicShown, withRelicSold } from "./relics.js";
import { wantFuel, withFeast, withFuelSold, withFuelStopped, withMade } from "./spareGoods.js";
import { seedsFor, withCrystals, withCrystalWorks, withSown } from "./wares.js";
import { withResearch } from "./tree.js";

const HIM = "Zed Smith", DAY = "2060-01-15", when = { date: DAY, round: 3 };
const plots = ["homes", "farm", "power", "mine", "water"].map((what, at) => ({ at, what, on: "2040-01-01" })), great = HOLES.find((one) => one.great);
const world = (age = {}, homes = [{ id: "item-1", name: "Mill House", category: "Properties", value: 4e5 }]) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e13 } },
  character: { settings: { fortuneStat: "fortune" }, businesses: [], possessions: homes },
  hisSpace: { on: DAY, age: { credits: 1e13 / 1000, on: DAY, tree: { found: ["Orbital Dock", "Domes", "Air Makers", "Sky Mirrors", "Ice Steering", "First Green", "Cool Skies", "Lift Engine", "Fusion Engine", "Star Gates", "First Wormhole"].map((name) => ({ name, on: "2040-01-01" })) },
    colonies: [{ id: "colony-1", name: "Ares", place: "mars", spot: 0, since: "2040-01-01", people: 9e4, plots }, { id: "colony-2", name: "Hope", place: "venus", spot: 0, since: "2040-01-01", people: 9e4, plots: ["air", "air", "power", "power", "water"].map((what, at) => ({ at, what, on: "2040-01-01" })) }],
    worlds: { venus: { bars: [100, 40, 20, 0] } }, regions: { [great.region]: { begun: "2050-01-01" } }, goods: { all: { people: 45000, ships: 45000 } }, wares: { seeds: 8, crystals: 9, feast: 2, fuel: 5 },
    factions: [{ id: "faction-1", kind: "city", name: "Ares", since: "2050-01-01", of: ["colony-1"], mood: 50 }], ...age } },
});
const place = relicWorld(nextChart(world(), DAY)), RELICS = Object.fromEntries(["2059-01-01", "2059-04-01", "2059-07-01"].map((on) => [`${place}#${on}`, { on }]));
const json = (value) => JSON.parse(JSON.stringify(value)), tell = (from, line) => withOrders(from, HIM, `[SPACE] ${line}`, when);
const same = (from, line, press) => { const said = tell(from, line), pressed = press(from); assert.equal(pressed.problem, undefined, `${line}: ${pressed.problem}`); assert.equal(said.answers[0].done, true, `${line}: ${said.answers[0].says}`); assert.deepEqual(json(said.world), json(pressed.world), line); assert.notDeepEqual(json(said.world), json(from), `${line} did nothing`); const back = undoRecordChange(withRecordChange(from, said.world, { id: "change-1", source: "Advisor (Galaxy)", date: DAY, round: 3, player: HIM }), "change-1"); assert.equal(back.blocked || "", ""); assert.deepEqual(json(back.world.hisSpace.age), json(from.hisSpace.age), `${line}: Undo`); assert.equal(back.world.person.values.fortune, from.person.values.fortune); return said.answers[0].says; };

test("every order for a rare good comes to what its button does, and says so", () => {
  const start = world({ relics: RELICS }), [first] = relicsOf(start), [bid] = bidsFor(start, first.id, DAY), country = wantFuel(start, DAY)[0], tried = new Set(), says = [];
  const one = (line, press, from = start) => { tried.add(readOrders(`[SPACE] ${line}`)[0].order); says.push(`${line} -> ${same(from, line, press)}`); };
  assert.ok(seedsFor(start, "venus", DAY) >= 3); one("sow | world: Venus | loads: 3", (was) => withSown(was, "venus", 3, when)); one("sow | world: Hope | loads: 2 loads", (was) => withSown(was, "venus", 2, when));
  one(`crystals | do: build works | where: ${great.name}`, (was) => withCrystalWorks(was, HIM, great.key, when)); one("crystals | do: use | loads: 2", (was) => withCrystals(was, HIM, 2, when), withResearch(start, "Thinking Star", when).world);
  one("chart", (was) => withChart(was, HIM, when));
  one(`relic | name: ${first.name} | do: sell | to: ${bid.key}`, (was) => withRelicSold(was, HIM, first.id, bid.key, when)); one(`relic | name: ${first.name} | do: show | to: Mill House`, (was) => withRelicShown(was, first.id, "item-1", when));
  one(`relic | name: ${first.name} | do: put away`, (was) => withRelicShown(was, first.id, "", when), withRelicShown(start, first.id, "item-1", when).world);
  one("make | what: feast food | loads: 2", (was) => withMade(was, "feast", 2, when)); one("make | what: starlight fuel | loads: 1", (was) => withMade(was, "fuel", 1, when));
  one("feast | to: Ares", (was) => withFeast(was, "faction-1", when));
  one(`fuel | to: ${country} | do: begin`, (was) => withFuelSold(was, country, when)); one(`fuel | to: ${country} | do: stop`, (was) => withFuelStopped(was, country, when), withFuelSold(start, country, when).world);
  assert.deepEqual([...tried].sort(), readOrders(GOODS_ORDERS).map(({ order }) => order).sort()); if (process.env.SHOW) console.log(says.join("\n"));
});
test("what can't be done is left, and fewer than he said is told", () => {
  const start = world({ relics: RELICS }), why = (line, says, from = start) => { const { world: next, answers: [one] } = tell(from, line); assert.equal(one.done, false, `${line}: ${one.says}`); assert.match(one.says, says, line); assert.equal(next, from); };
  why("sow | world: Venus", /how many loads/); why("sow | world: Venus | loads: 9", /haven't that many/); why("sow | world: Mars | loads: 1", /Nothing is at work/); why("crystals | do: use | loads: 1", /Nothing is under way/); why("crystals | do: build works | where: Nowhere", /no black hole called Nowhere/);
  why("relic | name: A spoon | do: sell | to: France", /no relic of yours called/); why(`relic | name: ${relicsOf(start)[0].name} | do: sell | to: Narnia`, /called Narnia/); why("make | what: soup | loads: 1", /feast food or starlight fuel/); why("make | what: feast food", /how many loads/); why("feast | to: Nobody", /no faction called/); why("fuel | to: Narnia | do: begin", /called Narnia/);
  why("feast | to: Ares", /no feast food/, world({ wares: {} }));
  assert.match(tell(start, "make | what: feast food | loads: 5000").answers[0].says, /Only \d of 5000/);
});
test("the count tells what he has, what he can make and who bids, and is never long", () => {
  const start = world({ relics: RELICS, crystals: { [great.key]: { on: "2059-01-01" } } }), said = goodsCount(start, DAY); if (process.env.SHOW) console.log(said);
  assert.match(said, /^Rare goods: living seeds 8 loads, black hole crystals 9 loads, feast food 2 loads and starlight fuel 5 loads\. He can make \d loads? of feast food and \d loads? of starlight fuel\. Crystal works: /); assert.match(said, /Next star chart 10m cr\./); assert.match(said, /best bid £[\d.]+bn from a /);
  assert.match(goodsCount(world({ relics: RELICS, wares: {}, goods: {} }), DAY), /Relics: .*, of /);
  const many = Object.fromEntries(Array.from({ length: 300 }, (_, n) => [`${place}#${2100 + n}-01-01`, { on: `${2100 + n}-01-01` }])), all = goodsCount(world({ relics: many, regions: Object.fromEntries(HOLES.map(({ region }) => [region, { begun: "2050-01-01" }])), fuels: Object.fromEntries(wantFuel(start, DAY).map((one) => [one, { since: DAY, paid: "" }])) }), DAY);
  assert.ok(all.length <= GOODS_MOST, `${all.length}: ${all}`); assert.doesNotMatch(all, /undefined|NaN|null|Infinity|\[object/);
});
test("the goods come on top of all else the galaxy Advisor is told, and nothing of it is said shorter for them", () => {
  const start = world({ relics: RELICS }), plain = galaxyPrompt(start, HIM, DAY, "", "Ida", { factions: false });
  assert.equal(plain, `${rulesFor("Ida", { goods: true })}\n\n${sheetOf(start, HIM, DAY, { factions: false })}\n${goodsCount(start, DAY)}`); assert.equal(rulesFor("Ida", { goods: true }).length - rulesFor("Ida").length, GOODS_ORDERS.length + 1); assert.equal(GOODS_ORDERS.length, 607);
});
