/*! Open Historia — banks, power and the military on the Net: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { settleBusiness } from "../businessDays.js";
import { fortuneOf, normalizeCharacter } from "../character.js";
import { runDays } from "../countryDays.js";
import { headOf } from "../countryParts.js";
import { sumsOf } from "../countrySums.js";
import { addGameDays } from "../gameDates.js";
import { seededUniverse } from "../marketRegistry.js";
import { applyScienceOps, emptyScience, paceOf, readScienceLines, settleResearch } from "../science.js";
import { boostOf, normalizeVentures, usualOf, venturesOwners } from "../ventures.js";
import { landOf } from "../warLand.js";
import { defenceOf } from "../wars.js";
import { couldFreeze } from "./freeze.js";
import { netMoved } from "./kept.js";
import { fromDesigns } from "./military.js";
import { LOWERS, SYSTEMS } from "./numbers.js";
import { citiesOf, darkShare } from "./power.js";
import { settleNet, withUse } from "./program.js";
import { netCountries, netParts, settleUses } from "./works.js";

const HIM = "Zed Smith", DAY = "2017-07-15";
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const held = () => Object.fromEntries(SYSTEMS.map((system) => [system, ""]));
const start = (names = [], more = {}) => ({
  person: { home: "United Kingdom", values: { fortune: 1000 }, stats: [{ key: "fortune", name: "Fortune" }] }, character: { settings: { fortuneStat: "fortune" }, ais: [{ id: "c", name: "Atlas", tier: "core", count: 1 }] },
  countryStats: { [HIM]: { customStats: { fortune: 1000 } } }, politicalActors: { byPolity: Object.fromEntries(["United Kingdom", ...names].map((name) => [name, { polityName: name, government: { approval: 50, stability: 60 } }])) },
  net: { on: DAY, ais: ["c"], sites: [], countries: names.map((name) => ({ name, held: held(), coming: [], notice: 0, caught: null })) }, ...more,
});
const use = (world, country, system, to, more = {}, date = DAY) => ok(withUse(world, { country, systems: [system], use: to, ...more }, { date }));
const chased = (world, system) => ({ ...world, net: { ...world.net, countries: world.net.countries.map((one) => ({ ...one, notice: 100, caught: { system, since: DAY, on: addGameDays(DAY, 14), how: "" } })) } });
const cutsOf = (step, days, from = DAY) => (world, cuts = [days]) => cuts.reduce(({ world: next, at }, n) => { const to = addGameDays(at, n); return { world: JSON.parse(JSON.stringify(step(next, at, to))), at: to }; }, { world, at: from }).world;

// --- Power --------------------------------------------------------------------------------------------------------------------------------------
test("he says which cities have light, and a country feels it by how many live in those that don't", () => {
  const world = start(["Spain"]), cities = citiesOf(world, "Spain"), dark = use(world, "Spain", "power", "control", { at: ["Madrid"] });
  assert.equal(cities[0].name, "Madrid"); assert.ok(cities.length > 20); assert.deepEqual(cities.map((one) => one.people), cities.map((one) => one.people).sort((a, b) => b - a));
  const share = darkShare(world, "Spain", ["Madrid"]); assert.ok(share > 0.06 && share < 0.08, String(share)); assert.equal(darkShare(world, "Spain", ["Nowhere"]), 0);
  assert.equal(netParts(dark, "Spain").services, -Math.round(LOWERS.power.chaos.services * share * 100) / 100);
  assert.deepEqual(netCountries(use(world, "Spain", "power", "control")), [], "all of them lit, nothing is felt");
  const all = use(dark, "Spain", "power", "control", { at: cities.map((one) => one.name) }); assert.ok(netParts(all, "Spain").services < netParts(dark, "Spain").services * 3 && netParts(all, "Spain").services > -LOWERS.power.chaos.services);
});

const days = cutsOf((world, from, to) => {
  const settled = settleNet(world, HIM, from, to, { unseen: true }), used = settleUses(settled.world, HIM, from, to, { before: world, happened: settled.happened });
  return runDays(used.world, { from, to, at: world, wars: false }).world;
}, 60);
const heads = (world, country) => ["economy", "living", "stability"].map((head) => headOf(sumsOf(world, country).now, head));
test("the country dark, and its units cut off, lower all three until the day he ends it, however it is skipped", () => {
  // (Living goes by pay, which goes by work: it turns last.)
  for (const system of ["power", "military"]) {
    const world = use(start(["Spain"]), "Spain", system, "chaos"), day = days(world, [1]), long = days(world), at = addGameDays(DAY, 60);
    assert.deepEqual(sumsOf(long, "Spain").yours, netParts(world, "Spain"), "once, and not again each day");
    heads(long, "Spain").forEach((now, n) => assert.ok(now < heads(day, "Spain")[n], `${system} ${n}`));
    for (const cuts of [Array(60).fill(1), [1, 30, 2, 27]]) assert.deepEqual(days(world, cuts), long);
    const over = use(long, "Spain", system, "", {}, at), after = cutsOf((next, from, to) => runDays(next, { from, to, wars: false }).world, 240, at)(over);
    assert.deepEqual(netCountries(over), []); heads(after, "Spain").forEach((now, n) => assert.ok(now > heads(long, "Spain")[n], `${system} back ${n}`));
  }
});

const cafe = (id, more = {}) => ({ id, name: id, kind: "cafe", stage: "launched", owner: "Nova Ltd", audience: 700, quality: 80, auto: true, started: DAY, ...usualOf("cafe"), ...more });
const firms = (world) => ({ ...world, character: normalizeCharacter({ ...world.character, businesses: [{ name: "Nova Ltd", account: "yes", bank: 900000, stake: 100 }] }), ventures: normalizeVentures({ settings: {}, ventures: [cafe("home"), cafe("madrid", { country: "Spain", place: "Madrid" })] }) });
test("free power: what his companies in that country cost to run is a tenth less, and nobody else's", () => {
  const world = firms(start(["Spain"])), free = use(world, "Spain", "power", "siphon"), costs = (at, id) => boostOf(at.ventures.ventures.find((one) => one.id === id), venturesOwners(at, HIM)).costs;
  assert.ok(Math.abs(costs(free, "madrid") - costs(world, "madrid") * 0.9) < 1e-9); assert.equal(costs(free, "home"), costs(world, "home")); assert.equal(venturesOwners(world, HIM).powered, undefined);
  const books = cutsOf((next, from, to) => { const settled = settleNet(next, HIM, from, to, { unseen: true }).world.net, done = settleBusiness(next, HIM, { from, to }).world; assert.deepEqual(done.net, next.net, "the record is left as it is"); return { ...done, net: settled }; }, 61);
  const bank = (at, cuts) => books(at, cuts).character.businesses[0].bank;
  assert.ok(bank(free) > bank(world));
  assert.equal(bank(free, Array(61).fill(1)), bank(free)); assert.equal(bank(free, [3, 40, 18]), bank(free));
  // Taken back on the way, it is no longer free from that day on.
  const lost = chased(free, "power"); assert.ok(bank(lost) < bank(free) && bank(lost) > bank(world)); assert.equal(bank(lost, Array(61).fill(1)), bank(lost)); assert.equal(bank(lost, [14, 47]), bank(lost));
});

// --- The military ---------------------------------------------------------------------------------------------------------------------------------
const square = (id, x, y, owner) => ({ properties: { id, name: `${owner} ${id}`, owner }, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } });
const squares = []; for (let x = 0; x < 12; x += 1) for (let y = 0; y < 3; y += 1) squares.push(square(`${x}-${y}`, x, y, x < 5 ? "Big" : x < 8 ? "Small" : "Friend"));
const land = landOf({ features: squares }, [["Bigton", 1.5, 1.5], ["Smallton", 6.5, 1.5], ["Friendton", 10.5, 1.5]].map(([name, lng, lat]) => ({ name, lng, lat, population: 1000, capital: true })));
const army = (size) => ({ size, quality: 50, reach: 10, condition: 100, called: 0 });
const atWar = (sideB = ["Small"]) => ({ ...start(["Big", "Small", "Friend"]), regionOwnershipOverrides: Object.fromEntries(squares.map(({ properties }) => [properties.id, properties.owner])), regionSovereigntyOverrides: {},
  forces: { Big: army(100), Small: army(20), Friend: army(60) }, wars: [{ id: "w", title: "The Border War", status: "active", sideA: ["Big"], sideB, startedDate: DAY }] });
const fought = cutsOf((world, from, to) => { const { net } = settleNet(world, HIM, from, to, { unseen: true }).world; return runDays({ ...world, net }, { from, to, land, at: world }).world; }, 60);
const holds = (world, who) => Object.values(world.regionOwnershipOverrides).filter((name) => name === who).length;
test("in a war, part of an army of his stands still, and one whose units can't reach each other goes nowhere", () => {
  const world = atWar(), free = fought(world), half = fought(use(world, "Big", "military", "control")), cut = fought(use(world, "Big", "military", "chaos"));
  assert.ok(holds(half, "Big") < holds(free, "Big") && holds(half, "Big") > 15, `${holds(free, "Big")} ${holds(half, "Big")}`); assert.equal(holds(cut, "Big"), 15);
  assert.equal(cut.forces.Big.size, 100, "nobody is lost by it");
  // The same for a country that is attacked, and for one that fights beside another.
  assert.ok(holds(fought(use(world, "Small", "military", "chaos")), "Big") > holds(free, "Big"));
  const beside = atWar(["Small", "Friend"]), alone = fought(use(beside, "Friend", "military", "chaos")); assert.ok(holds(alone, "Big") > holds(fought(beside), "Big"));
  assert.ok(Math.abs(defenceOf(use(world, "Small", "military", "chaos"), "Small") - defenceOf(world, "Small") / 4) < 1e-9);
});
test("an army is itself again from the day he ends it, or they take it back, however the days are skipped", () => {
  const world = use(atWar(), "Big", "military", "chaos"), lost = chased(world, "military"), long = fought(lost);
  assert.ok(holds(long, "Big") > 15); for (const cuts of [Array(60).fill(1), [14, 46], [13, 1, 46], [20, 40]]) assert.deepEqual(fought(lost, cuts), long, String(cuts.length));
  assert.equal(holds(fought(world, [20]), "Big"), 15);
  const over = use(fought(world, [20]), "Big", "military", "", {}, addGameDays(DAY, 20));
  assert.ok(holds(cutsOf((next, from, to) => runDays(next, { from, to, land }).world, 40, addGameDays(DAY, 20))(over), "Big") > 15);
});

test("the designs of its army make his research go faster, the more the better it is, until they are taken back", () => {
  const spain = use(start(["Spain", "United States", "Iceland"]), "Spain", "military", "siphon"), both = use(spain, "United States", "military", "siphon");
  assert.equal(fromDesigns(start(["Spain"])), 1); assert.equal(fromDesigns(spain), 1.12); assert.equal(fromDesigns(both), 1.23);
  let science = applyScienceOps(emptyScience(), readScienceLines("[SCIENCE] tech add | name: Superconductors | field: Physics | tier: 3"), { date: DAY }).science;
  science = applyScienceOps(science, readScienceLines("[SCIENCE] research start | tech: Superconductors | funding: standard"), { date: DAY }).science;
  const stats = { countryStats: { [HIM]: { customStats: { strategicReserves: 1e9, physicsTech: 19, fortune: 1000 } } }, science }, none = { ...start(["Spain"]), ...stats }, sped = { ...spain, ...stats }, lost = chased(sped, "military");
  const pace = (world) => paceOf(world.science, world.science.research[0], { world, player: HIM });
  assert.equal(pace(sped).factors.designs, 1.12); assert.equal(pace(none).factors.designs, undefined); assert.ok(Math.abs(pace(sped).perDay / pace(none).perDay - 1.12) < 0.002);
  const studied = cutsOf((world, from, to) => { const done = settleResearch(world, HIM, from, to).world; assert.deepEqual(done.net, world.net, "the record is left as it is"); return { ...done, net: settleNet(world, HIM, from, to, { unseen: true }).world.net }; }, 60), far = (world, cuts) => studied(world, cuts).science.research[0].progress;
  assert.ok(far(sped) > far(lost) && far(lost) > far(none), [far(sped), far(lost), far(none)].join(" "));
  assert.ok(Math.abs(far(lost) - 14 * pace(sped).perDay - 46 * pace(none).perDay) < 0.02);
  // (Progress is kept in hundredths: day by day it was a little out already.)
  for (const cuts of [[14, 46], [20, 40], Array(60).fill(1)]) assert.ok(Math.abs(far(lost, cuts) - far(lost)) <= 0.005 * cuts.length + 1e-9, `${cuts.length}: ${far(lost, cuts)} ${far(lost)}`);
});

// --- The banks ----------------------------------------------------------------------------------------------------------------------------------
test("who can be frozen: who runs the country, who he knows and the companies listed there, nobody twice", () => {
  const issuers = seededUniverse("seed", "2016-01-01"), world = start(["Spain", "France"], { circle: { people: [{ id: "a", name: "Lola Marin", group: "people" }, { id: "b", name: "Atlas", group: "secret" }, { id: "c", name: "Old Tom", group: "friend", status: "dead" }, { id: "d", name: "Ana Ruiz", group: "people" }] }, ventures: { ventures: [], enterprise: { registry: { version: 1, seed: "seed", issuers } } } });
  world.politicalActors.byPolity.Spain = { polityName: "Spain", polityKey: "Spain", leader: { name: "Ana Ruiz" }, government: { headOfState: "King Juan", headOfGovernment: "Ana Ruiz" }, parties: [{ name: "Reds", leader: { name: "Leo Paz" } }, { name: "Blues" }] };
  const could = couldFreeze(world, "Spain", { date: DAY, player: HIM });
  assert.deepEqual([could.leaders, could.known], [["Ana Ruiz", "King Juan", "Leo Paz"], ["Lola Marin"]]);
  const there = (country) => issuers.filter((one) => one.location.endsWith(country)).map((one) => one.name).sort((a, b) => a.localeCompare(b, "en"));
  for (const country of ["Spain", "France", "United Kingdom"]) assert.deepEqual(couldFreeze(world, country, { date: DAY }).companies, there(country));
  assert.ok(there("United Kingdom").length > 5);
  const frozen = use(world, "Spain", "banks", "control", { at: ["Ana Ruiz", could.known[0]] });
  assert.deepEqual(netCountries(frozen), []); assert.equal(fortuneOf(days(frozen), HIM), 1000);
  const said = (from, to) => netMoved(from.net, to.net), dark = use(frozen, "Spain", "power", "control", { at: ["Madrid", "Seville"] });
  assert.deepEqual(said(frozen, use(frozen, "Spain", "banks", "control", { at: [] })), ["Spain: banks, nobody frozen"]);
  assert.deepEqual(said(use(frozen, "Spain", "power", "control"), dark), ["Spain: power, no light in Madrid and Seville"]); assert.deepEqual(said(dark, use(dark, "Spain", "power", "control", { at: [] })), ["Spain: power, light in every city"]);
});
