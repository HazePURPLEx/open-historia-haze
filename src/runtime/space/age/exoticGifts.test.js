/*! Open Historia — tests of what the exotic worlds give © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { colonyBy, moneyOf, priceOfDistrict } from "./colony.js";
import { asksFor, districtMetal, flowOf, restAt } from "./economy.js";
import { EXOTICS, exoticKey } from "./exotic.js";
import { exoticAt, exoticCard } from "./exoticGifts.js";
import { starsIn } from "./farStars.js";
import { fuelledOf, withShips, yardDone, yardsOf } from "./fleets.js";
import { landsOn } from "./lands.js";
import { ageOf } from "./record.js";
import { STARS, starWorld, worldsRound } from "./stars.js";
import { hasOf, seedWorlds } from "./wares.js";
import { SPACE_EXOTIC } from "../../rules/numbers.js";

const ME = "Zed Smith", DAY = "2060-01-15", when = { date: DAY, round: 3 };
const plots = (...what) => what.map((one, at) => ({ at, what: one, on: "2040-01-01" }));
const TECHS = ["Orbital Dock", "Domes", "Lift Engine", "Fusion Engine", "Antimatter Engine", "Living off the Land"];
const EYE = "p:teegardens-star:1", DIAMOND = "p:van-maanens-star:2", LIVING = "p:eta-cassiopeiae:4", BROKEN = "p:sirius:3", AURORA = "p:ross-248:4", TWINS = "p:61-cygni:2", TAIL = "p:51-pegasi:1", VAST = "p:epsilon-eridani:4";
const colony = (n, place, ...what) => ({ id: `colony-${n}`, name: `Home ${n}`, place, spot: 0, since: "2040-01-01", people: 9000, plots: plots(...what) });
const world = (colonies, more = {}, age = {}) => ({
  person: { name: ME, home: "United Kingdom", stats: [], values: {} }, character: { businesses: [], fortune: 1e13 },
  hisSpace: { on: DAY, age: { on: DAY, tree: { found: TECHS.map((name) => ({ name, on: "2040-01-01" })) }, colonies, ...age } }, ...more,
});
const his = (rules) => ({ builtInRules: JSON.stringify(rules) }), first = (now) => colonyBy(now, "colony-1");
const play = (start, cuts) => { let now = start, at = DAY; for (const days of cuts) { const to = addGameDays(at, days); now = JSON.parse(JSON.stringify(settleSpace(now, ME, at, to).world)); at = to; } return now; };
// The same colony there, with the rule as it is and deleted: what the world itself adds.
const both = (place, what, rule, ask) => [world([colony(1, place, ...what)]), world([colony(1, place, ...what)], his({ [rule]: "" }))].map(ask);

test("each of the eight stands near the Sun, on a world of a kind that suits it, and says what it gives", () => {
  for (const [place, kind] of Object.entries({ [EYE]: "eye", [DIAMOND]: "diamond", [LIVING]: "living", [BROKEN]: "broken", [AURORA]: "aurora", [TWINS]: "twins", [TAIL]: "tail", [VAST]: "vast" })) {
    const it = starWorld(place); assert.equal(exoticKey(it), kind); assert.ok(EXOTICS[kind].kinds.includes(it.kind), place); const card = exoticCard({}, place); assert.equal(card.name, EXOTICS[kind].name); assert.ok(card.says.length);
  }
  assert.equal(exoticCard({}, "mars"), null); assert.equal(exoticAt("moon"), "");
  // (A deleted rule is not told of either.)
  assert.deepEqual(exoticCard(his({ "x-diamond-each": "" }), DIAMOND).says, []); assert.match(exoticCard(his({ "x-diamond-each": "7" }), DIAMOND).says[0], /£7 million/);
});
test("an eye world grows three times the food, and draws twice the people", () => {
  const food = (now) => flowOf(now, first(now), DAY).people.made, come = (now) => asksFor(now, first(now), DAY);
  const [more, plain] = both(EYE, ["farm", "farm", "power", "power", "power"], "x-eye-food", food); assert.ok(plain > 0); assert.ok(Math.abs(more / plain - 3) < 1e-9);
  const [many, few] = both(EYE, ["farm", "farm", "power", "power", "power"], "x-eye-come", come); assert.ok(few > 0); assert.ok(Math.abs(many / few - 2) < 1e-9);
});
test("a mine on a diamond world brings a hundred million a month on top of what it did", () => {
  const [more, plain] = both(DIAMOND, ["mine", "power"], "x-diamond-each", (now) => moneyOf(now, first(now), DAY).makes); assert.ok(more - plain >= 1e8 && more - plain < 1.6e8, `${more - plain}`);
});
test("living light gives a load of seeds each month from the first colony, and none before", () => {
  assert.deepEqual(seedWorlds(world([colony(1, LIVING, "homes")]), DAY), [{ place: LIVING, loads: 1 }]); assert.deepEqual(seedWorlds(world([colony(1, EYE, "homes")]), DAY), []);
  assert.equal(hasOf(play(world([colony(1, LIVING, "homes", "power", "farm")]), [17]), "seeds"), 1);
});
test("a broken world digs twice the metal, and building there takes half the money and half the metal", () => {
  const [more, plain] = both(BROKEN, ["mine", "power", "power"], "x-broken-metal", (now) => flowOf(now, first(now), DAY).building.made); assert.ok(plain > 0 && Math.abs(more / plain - 2) < 1e-9);
  const [cheap, dear] = both(BROKEN, ["mine", "power"], "x-broken-build", (now) => priceOfDistrict(now, first(now), "farm", DAY)); assert.ok(cheap < dear * 0.6, `${cheap} ${dear}`);
  const [less, all] = both(BROKEN, ["mine"], "x-broken-build", (now) => districtMetal(now, first(now), "farm", DAY)); assert.equal(less, all / 2);
});
test("an aurora world lights every world of his round its star, and none round another", () => {
  const other = worldsRound("ross-248").find(({ key }) => key !== AURORA).key, power = (now, id) => flowOf(now, colonyBy(now, id), DAY).energy;
  const lit = world([colony(1, other, "homes", "farm"), colony(2, AURORA, "homes"), colony(3, "mars", "homes", "farm")]), dark = world([colony(1, other, "homes", "farm")]);
  assert.ok(power(dark, "colony-1").made < power(dark, "colony-1").need); assert.equal(power(lit, "colony-1").made, power(lit, "colony-1").need); assert.equal(power(lit, "colony-2").made, power(lit, "colony-2").need); assert.ok(power(lit, "colony-3").made < power(lit, "colony-3").need);
  // (Half of it where the scenario says half; and it begins with the people, not before.)
  const half = { ...lit, ...his({ "x-aurora-power": "50" }) }, was = power(dark, "colony-1"); assert.ok(Math.abs(power(half, "colony-1").made - (was.made + was.need) / 2) < 1e-6);
  assert.ok(power(world([colony(1, other, "homes", "farm"), { ...colony(2, AURORA, "homes"), since: "2061-01-01" }]), "colony-1").made < was.need);
});
test("twin worlds are two places of their own: each has its lands, and people can live on both", () => {
  const all = worldsRound("61-cygni"), twin = all.find(({ twinOf }) => twinOf === TWINS); assert.equal(twin, all.at(-1)); assert.equal(starWorld(twin.key), twin); assert.ok(landsOn(twin.key).length >= 4);
  const now = play(world([colony(1, TWINS, "homes", "farm", "power"), colony(2, twin.key, "homes", "mine", "power")]), [60]); assert.ok(colonyBy(now, "colony-1").people >= 9000 && colonyBy(now, "colony-2").people >= 9000);
  // (Every made star with twins has both, and nobody else has a second world.)
  let pairs = 0; for (let n = 1; n <= 480; n += 1) for (const { key } of starsIn(n)) { const these = worldsRound(key); for (const one of these) if (one.twinOf) { pairs += 1; assert.equal(exoticKey(starWorld(one.twinOf)), "twins"); assert.equal(starWorld(one.key), one); } } assert.ok(pairs > 50);
});
test("a fleet that calls at a boiling giant of his has all its fuel, and burns none of his stores", () => {
  const fleet = { id: "fleet-1", name: "First", colour: "gold", at: "mars", ships: { freighter: 5 }, order: { do: "trade", from: "earth", to: TAIL } };
  const short = { goods: { sun: { slow: { ships: 80 } } }, fleets: [fleet] };
  const without = world([colony(1, "mars", "homes")], {}, short), having = world([colony(1, TAIL, "homes")], {}, short), one = (now) => ageOf(now).fleets[0];
  assert.ok(Math.abs(restAt(without, "sun", "ships", DAY) - 0.2) < 1e-9); assert.ok(Math.abs(fuelledOf(without, one(without), DAY) - 0.2) < 1e-9); assert.equal(fuelledOf(having, one(having), DAY), 1);
  assert.ok(Math.abs(fuelledOf({ ...having, ...his({ "x-tail-fuel": "50" }) }, one(having), DAY) - 0.6) < 1e-9);
});
test("a giant with vast rings has docks without a Shipyard, and builds three times as fast", () => {
  const now = world([colony(1, VAST, "homes")]), days = (start) => { const done = withShips(start, ME, { what: "freighter", many: 2, at: "colony-1" }, when); assert.equal(done.problem, undefined); return diffGameDays(DAY, yardDone(done.world, done.yard.id, DAY)); };
  assert.ok(yardsOf(now, DAY).some(({ at }) => at === "colony-1")); assert.ok(!yardsOf({ ...now, ...his({ "x-vast-ships": "" }) }, DAY).some(({ at }) => at === "colony-1"));
  const yard = world([colony(1, VAST, "homes", "shipyard")]), plain = days({ ...yard, ...his({ "x-vast-ships": "" }) }), quick = days(yard); assert.ok(Math.abs(quick - plain / 3) <= 2, `${quick} of ${plain}`);
});
test("one long skip and the same days cut up leave the same, with all of them his", () => {
  const all = [EYE, DIAMOND, LIVING, BROKEN, AURORA, TWINS, TAIL, VAST].map((place, n) => colony(n + 1, place, "homes", "farm", "power", "mine", "water")), start = world(all, {}, { fleets: [{ id: "fleet-1", name: "First", colour: "gold", at: VAST, ships: { freighter: 3 }, order: { do: "trade", from: VAST, to: TAIL } }] });
  const begun = withShips(start, ME, { what: "freighter", many: 3, at: "colony-8" }, when).world, long = play(begun, [366]);
  for (const cuts of [[17, 349], [1, 99, 266], Array(366).fill(1)]) { const cut = play(begun, cuts); assert.deepEqual(ageOf(cut), ageOf(long)); assert.equal(cut.character.fortune, long.character.fortune); }
});
test("no rule of them is a limit: each is his to change, and all there are is in what the cards say", () => { assert.equal(new Set(SPACE_EXOTIC.map(({ id }) => id)).size, 9); assert.equal(STARS.length, 40); });
