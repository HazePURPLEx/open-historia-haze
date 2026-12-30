/*! Open Historia — what every place in space makes, needs and has in store: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { colonyBy, colonyOn, coloniesOf, metalOfDistrict, priceOfDistrict, withDistrict } from "./colony.js";
import { fleetPart, priceOfShips, withShips } from "./fleets.js";
import { ECONOMY_DIALS as DIALS, PEOPLE_DIALS } from "./dials.js";
import { broughtTo, coverAt, earthBill, earthPrice, ECONOMY, flowOf, flowsAt, fromEarth, givesOn, goodsMonth, heldBy, lineStage, metalFor, movesOn, powerOf, routesOf, storeAt, withoutRoute, withRoute } from "./economy.js";
import { barsAt, goodAt, LINES } from "./lines.js";
import { ageOf, withAge } from "./record.js";
import { NOVA } from "./novaWorld.js";
import { regionOfStar, starNamed, starOf } from "./stars.js";

const DAY = "2040-01-01", HIM = "Zed Smith", NOW = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine"];
const plots = (...what) => what.map((one, at) => ({ at, what: one, since: "2029-01-01", on: "2029-06-01" }));
const colony = (n, place, people, ...what) => ({ id: `colony-${n}`, name: `Home ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2030-01-01", base: "", calling: "", people, plots: plots(...what), next: [] });
const world = (colonies, { money = 1e15, finds = [], ...age } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: NOW.map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { on: DAY, colonies, ...(finds.length ? { tree: { found: finds.map((name) => ({ name, on: "2021-01-01" })) } } : {}), ...age } },
});
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
const people = (now) => coloniesOf(now).reduce((sum, one) => sum + one.people, 0);

test("a colony that has gone on to other lands of its world makes and needs as many times over", () => {
  const one = colony(1, "m1-2-3:2", 1500, "farm", "mine"), flowsOf = (lands) => { const now = world([{ ...one, lands }]); return flowOf(now, colonyBy(now, "colony-1"), DAY); };
  const alone = flowsOf([]), wide = flowsOf([{ id: "a", on: "2031-01-01" }, { id: "b", on: "2032-01-01" }]);
  for (const { key } of LINES) for (const what of ["made", "need"]) assert.ok(Math.abs(wide[key][what] - 3 * alone[key][what]) < 1e-9, `${key} ${what}`);
});

test("what a colony makes and needs is its districts and its size, by the dials", () => {
  const now = world([colony(1, "moon", 1500, "farm", "mine", "power")]), one = colonyBy(now, "colony-1"), flow = flowOf(now, one, DAY), town = DIALS.sizes[2];
  // Living off the Land is found: food is at its second stage. Beside Power everything does a quarter more.
  assert.deepEqual(Object.keys(flow), LINES.map(({ key }) => key)); for (const { key } of LINES) assert.equal(flow[key].need, town * DIALS.needs[key][2]);
  assert.ok(flow.building.made >= town * 3 && flow.building.made < town * 3 * 1.6); assert.ok(flow.people.made < town); assert.equal(flow.ships.made, 0);
  assert.ok(flowOf(world([colony(1, "mars", 1500, "farm")]), colonyBy(world([colony(1, "mars", 1500, "farm")]), "colony-1"), DAY).people.made > flow.people.made * 5);
});

test("a world is the sum of its colonies, a star of its worlds and a region of its stars", () => {
  const now = world([colony(1, "moon", 1500, "mine"), colony(2, "mars", 6e4, "farm", "farm"), colony(3, "mars", 200, "water"), colony(4, NOVA, 2000, "farm")]), sum = (keys) => keys.reduce((all, key) => { for (const { key: line, made, need } of barsAt(now, key, DAY)) { all[line] ??= [0, 0]; all[line][0] += made; all[line][1] += need; } return all; }, {});
  assert.deepEqual(sum(["mars"]), sum(["colony-2", "colony-3"])); assert.deepEqual(sum(["sun"]), sum(["moon", "mars"]));
  const nova = starOf(NOVA), region = regionOfStar(nova); assert.deepEqual(sum([nova]), sum([NOVA])); assert.deepEqual(sum([String(region)]), sum(regionOfStar("sun") === region ? ["sun", nova] : [nova])); assert.equal(flowsAt(now, "venus", DAY), null);
});

test("a colony starts with a year of all it needs, once, and so does one of an older game", () => {
  const now = world([colony(1, "moon", 1500)], { money: 0 }), first = goodsMonth(now, DAY, HIM), town = DIALS.sizes[2];
  assert.equal(storeAt(first, "sun", DAY).building, Math.round(town * DIALS.needs.building[2] * (DIALS.brings - 1) * 10) / 10); assert.equal(colonyBy(first, "colony-1").got, 1);
  assert.ok(storeAt(goodsMonth(first, "2040-02-01", HIM), "sun", DAY).building < storeAt(first, "sun", DAY).building);
  assert.equal(coverAt(run(now, DAY, 330), "sun", "people", "2040-11-26"), 1); assert.ok(coverAt(run(now, DAY, 420), "sun", "people", "2041-02-24") < 0.5);
});

test("round the Sun the Earth sells what is short, dearer the more it is, and never more than a small part of what he holds", () => {
  const got = (row) => ({ ...row, got: 1 }), bare = [got(colony(1, "moon", 1500))], rich = goodsMonth(world(bare), DAY, HIM), town = DIALS.needs.building[2] * DIALS.sizes[2];
  assert.deepEqual(fromEarth(rich, DAY), { people: 20, building: town, ships: 10 }); assert.equal(earthBill(rich, DAY), earthPrice(20) + earthPrice(town) + earthPrice(10)); assert.ok(earthPrice(2000) > 15 * earthPrice(200) && earthPrice(1) >= DIALS.load);
  assert.equal(coverAt(rich, "sun", "people", DAY), 1); assert.ok(Math.abs(colonyOn(rich, colonyBy(rich, "colony-1"), DAY).costs - earthBill(rich, DAY)) < 1);
  const little = goodsMonth(world(bare, { money: 3e6 }), DAY, HIM); assert.ok(earthBill(little, DAY) > 0 && earthBill(little, DAY) <= 3e6); assert.ok(coverAt(little, "sun", "ships", DAY) < 1);
  const none = goodsMonth(world(bare, { money: 0 }), DAY, HIM); assert.equal(earthBill(none, DAY), 0); assert.equal(coverAt(none, "sun", "people", DAY), 0);
  const homeworld = goodsMonth(world([got(colony(1, "moon", 2e9))], { money: 1e12 }), DAY, HIM); assert.ok(earthBill(homeworld, DAY) <= 1e12 * DIALS.spends * 3 + 1e6 && coverAt(homeworld, "sun", "building", DAY) < 0.2);
  // No ship of the Earth's sells round another star.
  const far = goodsMonth(world([got(colony(1, NOVA, 1500))]), DAY, HIM); assert.equal(earthBill(far, DAY), 0); assert.ok(coverAt(far, starOf(NOVA), "building", DAY) < 1);
});

test("a route takes what one star has to spare to another, from the day the first of it is there", () => {
  const nova = starOf(NOVA), finds = ["Antimatter Engine", "Warp One"], got = (row) => ({ ...row, got: 1 }), now = world([got(colony(1, "moon", 1500, "mine", "mine")), got(colony(2, NOVA, 1500))], { finds, money: 1e9, goods: { sun: { building: 500 } } });
  assert.ok(withRoute(now, { from: "sun", to: "sun", line: "building" }, DAY).problem); assert.ok(withRoute(now, { from: "sun", to: nova, line: "energy" }, DAY).problem); assert.ok(withRoute(now, { from: "sun", to: "trappist-1", line: "building" }, DAY).problem);
  const open = withRoute(now, { from: "sun", to: nova, line: "building" }, DAY); assert.ok(!open.problem && open.on > DAY, open.problem); assert.ok(withRoute(open.world, { from: "sun", to: nova, line: "building" }, DAY).problem);
  assert.ok(coverAt(goodsMonth(open.world, DAY, HIM), nova, "building", DAY) < 1); const there = goodsMonth(open.world, addGameDays(open.on, 1), HIM); assert.equal(coverAt(there, nova, "building", open.on), 1); assert.ok(storeAt(there, "sun", DAY).building > 0);
  assert.equal(routesOf(withoutRoute(open.world, "route-1")).length, 0);
  // (Named by what goes, and not by the bar it fills: with nothing better found yet, steel.)
  const steel = goodAt(LINES.find(({ key }) => key === "building"), lineStage(open.world, LINES.find(({ key }) => key === "building"), DAY)); assert.deepEqual(ECONOMY.moved(ageOf(now), ageOf(open.world), open.world), [`A route opened: ${steel} from the Sun to ${starNamed(nova).name}`]); assert.deepEqual(ECONOMY.moved(ageOf(open.world), ageOf(now), now), [`A route closed: ${steel} from the Sun to ${starNamed(nova).name}`]);
  // Through a wormhole goods need no route: the two stars have one store.
  const joined = goodsMonth(world(ageOf(now).colonies, { finds: [...finds, "First Wormhole"], money: 1e9, goods: { sun: { building: 500 } } }), DAY, HIM); assert.equal(coverAt(joined, nova, "building", DAY), 1); assert.deepEqual(storeAt(joined, nova, DAY), storeAt(joined, "sun", DAY));
});

test("an open route brings nothing where its other end has nothing to send, and what it can't cover stays short (GitHub report 368)", () => {
  const nova = starOf(NOVA), finds = ["Antimatter Engine", "Warp One"], got = (row) => ({ ...row, got: 1 }), route = { id: "route-1", from: "sun", to: nova, line: "building", on: DAY }, lack = flowsAt(world([colony(2, NOVA, 1500)], { finds }), nova, DAY).building.need;
  const sent = (here, goods = {}, more = {}) => { const now = world([got(colony(1, "moon", 1500, ...here)), got(colony(2, NOVA, 1500))], { finds, money: 0, goods, routes: [{ ...route, ...more }] }); return [givesOn(now, routesOf(now)[0], DAY) > 0, broughtTo(now, nova, DAY), coverAt(goodsMonth(now, DAY, HIM), nova, "building", DAY)]; };
  assert.deepEqual(sent([]), [false, {}, 0]);
  assert.deepEqual(sent(["mine", "mine"]), [true, { building: "sun" }, 1]); assert.deepEqual(sent([], { sun: { building: 500 } }), [true, { building: "sun" }, 1]);
  // (Some, but not enough: what the next month says is the same.)
  const some = sent([], { sun: { building: lack + lack / 2 } }); assert.deepEqual(some.slice(0, 2), [true, {}]); assert.ok(some[2] > 0 && some[2] < 1);
  assert.deepEqual(sent([], { sun: { building: lack + lack / 2 }, [nova]: { building: lack / 2 } }), [true, { building: "sun" }, 1]);
  assert.deepEqual(sent(["mine", "mine"], {}, { on: "2040-05-01" }).slice(1), [{}, 0]);
});

test("nobody comes from nowhere: who arrives left the Earth or a city of his, and the smallest place is filled first", () => {
  const now = world([colony(1, "mars", 2e6, "farm", "power", "power", "power", "power"), colony(2, "moon", 900, "park", "park"), colony(3, "ceres", 80, "park")]), moves = movesOn(now, DAY), all = [...moves.values()].reduce((sum, one) => sum + one, 0);
  assert.ok(all <= PEOPLE_DIALS.earth * 1000 + 1e-6); assert.ok(moves.get("colony-1") < moves.get("colony-2") * 1000 && moves.get("colony-3") > 0);
  const alone = movesOn(world([colony(1, "mars", 5e6, "park", "power", "power", "power", "power", "power")]), DAY); assert.ok(alone.get("colony-1") <= PEOPLE_DIALS.earth * 1000 + 1e-6);
  assert.equal(movesOn(world([colony(1, NOVA, 1500, "park")]), DAY).get("colony-1"), 0, "nothing he has can reach it");
});

test("where there is no food people leave first, and die only after years of it; a camp never empties", () => {
  const poor = (many) => ({ ...world([{ ...colony(1, "moon", many), got: 1 }], { money: 0 }) }), start = poor(3000), told = (now) => ageOf(now).told.filter((one) => one.what === "hungry").map((one) => one.says);
  const soon = run(start, DAY, 100), later = run(start, DAY, 300), long = run(start, DAY, 365 * 2 + 100);
  assert.ok(people(soon) >= 3000 && !told(soon).length); assert.ok(people(later) < 3000 && people(later) > 3000 * 0.8, String(people(later))); assert.equal(told(later).length, 1); assert.match(told(later)[0], /leaving/); assert.match(told(long).at(-1), /dying/);
  assert.ok(people(run(poor(40), DAY, 900)) >= 40); assert.equal(colonyBy(run({ ...later, person: { ...later.person, values: { fortune: 1e12 } } }, addGameDays(DAY, 300), 60), "colony-1").hungry, 0);
});

test("its own power decides how fast it grows, and a size waits for what it is built of", () => {
  const dark = world([colony(1, "moon", 6e4)]), lit = world([colony(1, "moon", 6e4, "power", "power", "power", "power")]); assert.equal(powerOf(dark, colonyBy(dark, "colony-1"), DAY), DIALS.ownPower / DIALS.needs.energy[3]); assert.equal(powerOf(lit, colonyBy(lit, "colony-1"), DAY), 1);
  const town = world([colony(1, "moon", 1500)]), held = heldBy(town, colonyBy(town, "colony-1"), DAY); assert.deepEqual([held.line, held.good, held.size.key], ["building", "Titanium", "city"]); const works = world([colony(1, "moon", 1500)], { finds: ["Orbital Works"] }); assert.equal(heldBy(works, colonyBy(works, "colony-1"), DAY), null);
});

test("a green world gives more food and less metal", () => {
  const of = (bars) => { const now = world([colony(1, "mars", 1500, "farm", "mine")], { worlds: { mars: { bars } } }); return flowOf(now, colonyBy(now, "colony-1"), DAY); }, dead = of([1, 30, 5, 0]), green = of([100, 100, 100, 100]);
  assert.ok(Math.abs(green.people.made / dead.people.made - DIALS.green.people) < 1e-9); assert.ok(Math.abs(green.building.made / dead.building.made - DIALS.green.building) < 1e-9);
});

test("a year in one skip and in 365 is the same, goods, people and money", () => {
  const now = world([colony(1, "mars", 9e4, "farm", "homes", "homes", "homes"), colony(2, "moon", 700, "mine", "homes", "park")], { money: 4e9, finds: ["Orbital Works", "Domes"], posts: { mars: { run: "robots", since: "2030-01-01", mode: "auto" } } });
  const once = run(now, DAY, 366), daily = run(now, DAY, 366, 1); assert.deepEqual(daily.hisSpace, once.hisSpace); assert.equal(Math.round(daily.person.values.fortune), Math.round(once.person.values.fortune));
});

test("what is kept of it is a few numbers, and none of it before there is a colony", () => {
  assert.equal(ageOf(run(world([]), DAY, 366)).goods.sun, undefined);
  const many = run(world(Array.from({ length: 10 }, (_, n) => colony(n + 1, "mars", 1500, "farm", "mine"))), DAY, 366); assert.ok(JSON.stringify(ageOf(many).goods).length < 200, JSON.stringify(ageOf(many).goods));
  assert.equal(JSON.stringify(withAge(many, () => ({})).hisSpace), JSON.stringify(many.hisSpace));
});

test("what he builds takes metal: from the store first, and what is lacking comes from the Earth that day for its price", () => {
  const bare = world([colony(1, "moon", 1500)], { finds: ["Orbital Dock"] }), stocked = withAge(bare, () => ({ goods: { sun: { building: 1000 } } })), own = colonyBy(bare, "colony-1"), loads = DIALS.district * DIALS.sizes[2];
  assert.deepEqual(metalOfDistrict(bare, own, "mine", DAY), { loads: 0, has: 0, price: 0 }, "a mine digs its own"); assert.deepEqual(metalOfDistrict(bare, own, "farm", DAY), { loads, has: 0, price: earthPrice(loads) }); assert.equal(metalOfDistrict(stocked, own, "farm", DAY).price, 0); assert.ok(Math.abs((priceOfDistrict(bare, own, "farm", DAY) - priceOfDistrict(stocked, own, "farm", DAY)) / earthPrice(loads) - 1) < 0.03);
  const built = withDistrict(stocked, HIM, { colony: "colony-1", at: 0, what: "farm" }, { date: DAY }); assert.ok(!built.problem, built.problem); assert.equal(storeAt(built.world, "sun", DAY).building, 1000 - loads); assert.equal(storeAt(withDistrict(bare, HIM, { colony: "colony-1", at: 0, what: "farm" }, { date: DAY }).world, "sun", DAY).building, 0);
  // However much of it, never more than four times the price a load.
  assert.equal(metalFor(bare, "sun", 1e5, DAY).price, 1e5 * DIALS.load * 4);
  const dock = { ...stocked, science: { discoveries: [...stocked.science.discoveries, { name: "Orbital Dock", date: "2020-01-01" }] } }, ships = withShips(dock, HIM, { what: "freighter", many: 2 }, { date: DAY, round: 1 }); assert.ok(!ships.problem, ships.problem); assert.equal(storeAt(ships.world, "sun", DAY).building, 1000 - 24);
  assert.ok(priceOfShips(bare, "freighter", 2, "earth", DAY) > priceOfShips(stocked, "freighter", 2, "earth", DAY));
  // Round another star he keeps what they need there for a year.
  const nova = starOf(NOVA), year = 12 * DIALS.needs.building[2] * DIALS.sizes[2], far = world([{ ...colony(1, NOVA, 1500), got: 1 }], { goods: { [nova]: { building: 100 } } }); assert.equal(metalFor(far, nova, 50, DAY).has, 0); assert.equal(metalFor(withAge(far, () => ({ goods: { [nova]: { building: year + 50 } } })), nova, 50, DAY).has, 50);
});

test("a fleet with something to do burns fuel, after what people need, and brings half as much without any", () => {
  const sail = (money, order = { do: "trade", from: "earth", to: "mars" }) => ({ ...world([colony(1, "mars", 1500)], { money, fleets: [{ id: "fleet-1", name: "Red Sails", colour: "red", lead: "", ships: { freighter: 100 }, at: "earth", order, round: 30 }] }) }), made = (now) => fleetPart.month(now, DAY).find((row) => row.key === "fleet-1:made")?.amount;
  const now = sail(1e12), need = (at) => barsAt(now, at, DAY).find(({ key }) => key === "ships").need; assert.ok(Math.abs(need("sun") - need("mars") - 12) < 1e-9); assert.equal(flowsAt(sail(1e12, null), "sun", DAY).ships.need, need("mars"));
  const paid = goodsMonth(now, DAY, HIM), none = goodsMonth(sail(0), DAY, HIM); assert.ok(fromEarth(paid, DAY).ships >= 12); assert.equal(coverAt(none, "sun", "ships", DAY), 1); assert.ok(made(none) / made(paid) >= DIALS.noFuel && made(none) / made(paid) < 0.8);
  assert.ok(fleetPart.month(paid, DAY)[0].amount < fleetPart.month(none, DAY)[0].amount, "and it is on that fleet's bill");
});
