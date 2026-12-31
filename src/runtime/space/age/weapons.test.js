/*! Open Historia — the superweapons: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays } from "../../gameDates.js";
import { settleSpace, withBase } from "../program.js";
import { placeAt } from "../places.js";
import { fleetsOver } from "./aloft.js";
import { colonyBy, coloniesOf, colonyOn, roomOf } from "./colony.js";
import { WEAPON_DIALS as DIALS } from "./dials.js";
import { flowOf, metalNeed } from "./economy.js";
import { fleetNamed, tradePlaces, withOrder } from "./fleets.js";
import { REGIONS } from "./galaxyShape.js";
import { fromAbove } from "../../wars.js";
import { isGone, isHole } from "./gone.js";
import { standsAt } from "./lands.js";
import { piratesOn } from "./pirates.js";
import { barsOf, canGreen, greenOn } from "./green.js";
import { raidOn, stormAt, warshipsAt } from "./raids.js";
import { GOVERNORS } from "./governors.js";
import { himOn } from "./him.js";
import { programmeBases } from "./programmes.js";
import { ageOf, withAge } from "./record.js";
import { freeLands, othersOn } from "./settled.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { spaceLine } from "./spaceLine.js";
import { freeBest } from "./spread.js";
import { moonPlace, regionOfStar, starOf, worldsRound } from "./stars.js";
import { TREE } from "./techs.js";
import { firePrice, roadFor, spared, weaponKinds, weaponPrice, weaponsAt, weaponsFor, weaponsIn, weaponsPart, WEAPONS, withAim, withAimOff, withDrop, withDropOff, withFlare, withFold, withGone, withVeil, withVeilOff, withWork, withWorkOff, withWeapon, withWeaponSent } from "./weapons.js";
import { isLit } from "./workDone.js";
import { yearOfSpace } from "./works.js";

const DAY = "2070-01-01", HIM = "Zed Smith", HOME = regionOfStar("sun"), FAR = worldsRound("tau-ceti")[0].key;
const TEN = [HOME, ...[...REGIONS].sort((a, b) => a.fromSun - b.fromSun).map(({ n }) => n).filter((n) => n !== HOME).slice(0, 9)];
const colony = (n, place, people = 900) => ({ id: `colony-${n}`, name: `Town ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2030-01-01", base: "", calling: "", people, got: 1, plots: ["homes", "farm", "power"].map((what, at) => ({ at, what, since: "2029-01-01", on: "2029-06-01" })), next: [] });
const world = ({ money = 1e13, regions = TEN, techs = TREE.map(({ name }) => name).filter((name) => !["The Far Door", "First Wormhole"].includes(name)), rules = null, more = {} } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } }, ...(rules ? { builtInRules: rules } : {}),
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: money / 1000, on: DAY, colonies: [colony(1, "moon"), colony(2, "mars", 4000), colony(3, FAR, 3000)], stars: { "tau-ceti": { seen: "2050-01-01" } }, regions: Object.fromEntries(regions.map((n) => [n, { begun: "2040-01-01", at: 0 }])), galaxy: { grown: 9e6 }, tree: { found: techs.map((name) => ({ name, on: "2050-01-01" })) }, ...more } },
});
const plain = (value) => JSON.parse(JSON.stringify(value)), on = (now) => ageOf(now).on, ok = (done) => { assert.ok(!done.problem, done.problem); return done.world; };
const run = (from, days, step = days) => { let next = from, at = on(from); for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = plain(settleSpace(next, HIM, at, to).world); at = to; } return next; };
const has = (kind, more = {}) => ({ id: "weapon-1", kind, name: kind === "moon" ? "The Errant Moon" : "The Sunderer", at: "sun", since: "2060-01-01", price: 1e11, months: 48, paid: 48, on: "2064-01-01", ...more });
const armed = (more = {}) => world({ more: { weapons: [has("sunderer")], ...more } }), aimed = (at, place) => ok(withAim(at, HIM, "weapon-1", place, { date: on(at) }));
const told = (now, what) => ageOf(now).told.filter((row) => row.what === what);

test("each opens with its technology and its regions, and stands at a star where people of his live", () => {
  assert.ok(weaponKinds(world(), DAY).filter(({ key }) => key !== "seed").every(({ status }) => status === "open"));
  assert.deepEqual(weaponKinds(world({ regions: TEN.slice(0, 7) }), DAY).filter(({ status }) => status === "shut").map(({ key }) => key), ["moon", "seed"]);
  assert.equal(weaponKinds(world({ techs: [] }), DAY)[0].lacks.tech, "Star Lances"); assert.equal(weaponsFor(world(), "sirius", DAY).length, 0);
  assert.ok(withWeapon(world(), "sunderer", "sirius", { date: DAY }).problem); assert.ok(withWeapon(world({ techs: [] }), "sunderer", "sun", { date: DAY }).problem);
});

test("it costs what the Rules page says, is paid by the month, and is finished on its day", () => {
  const at = world(), price = weaponPrice(at, "sunderer", DAY); assert.ok(Math.abs(price - Math.max(DIALS.least, yearOfSpace(at, DAY))) < price * 0.06);
  const now = ok(withWeapon(at, "sunderer", "sun", { date: DAY })), built = run(now, 365 * 4 + 1), none = run(at, 365 * 4 + 1); assert.equal(weaponsIn(run(now, 365 * 3))[0].on, undefined); assert.equal(weaponsIn(built)[0].on, "2074-01-01"); assert.equal(told(built, "weapon").length, 1);
  assert.ok(Math.abs(spaceHolds(none, HIM) - spaceHolds(built, HIM) - price) < price * 0.02, `${spaceHolds(none, HIM) - spaceHolds(built, HIM)} ${price}`);
  const cheap = world({ rules: { "n-sunderer-price": "0", "n-sunderer-build": "1" } }), fast = run(ok(withWeapon(cheap, "sunderer", "sun", { date: DAY })), 366); assert.equal(weaponPrice(cheap, "sunderer", DAY), 0); assert.ok(weaponsIn(fast)[0].on);
});

test("switched off on the Rules page there is none; and only one Errant Moon, but as many Sunderers as he pays for", () => {
  for (const { key } of WEAPONS) assert.ok(!weaponKinds(world({ rules: { [`n-${key}`]: "" } }), DAY).some((one) => one.key === key), key); assert.ok(withWeapon(world({ rules: { "n-moon": "" } }), "moon", "sun", { date: DAY }).problem);
  let now = ok(withWeapon(world(), "moon", "sun", { date: DAY })); assert.ok(withWeapon(now, "moon", "sun", { date: DAY }).problem); now = ok(withWeapon(now, "sunderer", "sun", { date: DAY })); now = ok(withWeapon(now, "sunderer", "sun", { date: DAY })); assert.deepEqual(weaponsIn(now).map(({ name }) => name), ["The Errant Moon", "The Sunderer", "The Sunderer 2"]);
});

test("without the rule of one there can be more Errant Moons, never two at a star", () => {
  const free = { "n-moon-one": "", "n-moon-build": "1" }; let now = run(ok(withWeapon(world({ rules: free }), "moon", "sun", { date: DAY })), 370); const day = on(now);
  assert.match(withWeapon(now, "moon", "sun", { date: day }).problem, /already/); now = ok(withWeapon(now, "moon", "tau-ceti", { date: day })); assert.match(withWeaponSent(now, "weapon-1", "tau-ceti", { date: day }).problem, /already/);
  now = run(now, 400); const [one, two] = weaponsIn(now); assert.ok(one.on && two.on); assert.notEqual(one.colony, two.colony); assert.deepEqual([one, two].map(({ colony: id }) => colonyBy(now, id).place), [moonPlace("sun"), moonPlace("tau-ceti")]);
});

test("without the rule that everybody gets out, those who live there die, those on their way don't", () => {
  const at = aimed({ ...armed(), builtInRules: { "n-sunderer-out": "" } }, "mars"), before = run(at, 180), after = run(before, 1), said = told(after, "gone")[0].says;
  assert.ok(isGone(after, "mars")); assert.match(said, /destroyed Mars\. [\d,]+ people died there\. A field/); assert.doesNotMatch(said, /got out/); assert.ok(!(colonyBy(after, "colony-1").coming || []).length);
  assert.match(weaponKinds(at, DAY)[0].brings, /die with it/); assert.match(weaponKinds(armed(), DAY)[0].brings, /Everybody gets out first/);
});

test("with too little money it stands still, and owes nothing", () => {
  const now = run(ok(withWeapon(world({ money: 1e6 }), "sunderer", "sun", { date: DAY })), 200), [one] = weaponsIn(now); assert.ok(!one.on); assert.ok(spaceHolds(now, HIM) >= 0);
});

test("the Earth and the asteroids are spared, and it has to be at the star first", () => {
  const at = armed(); for (const place of ["earth", "orbit", "ceres", "nowhere", moonPlace("sun")]) assert.ok(spared(at, place, DAY), place); assert.equal(spared(at, "mars", DAY), "");
  assert.match(withAim(at, HIM, "weapon-1", FAR, { date: DAY }).problem, /tau ceti/i); assert.ok(withAim(world({ more: { weapons: [has("sunderer", { on: undefined, paid: 3 })] } }), HIM, "weapon-1", "mars", { date: DAY }).problem);
});

test("a world is destroyed six months after he aims, everybody gets out, and a field is left", () => {
  const at = armed(), now = aimed(at, "mars"); assert.equal(spaceHolds(at, HIM) - spaceHolds(now, HIM), firePrice(at, DAY)); assert.equal(weaponsIn(now)[0].aim.fires, "2070-07-01");
  const before = run(now, 180); assert.ok(!isGone(before, "mars")); assert.ok(colonyBy(before, "colony-2")); const people = colonyBy(before, "colony-2").people, after = run(before, 1);
  assert.equal(on(after), "2070-07-01"); assert.ok(isGone(after, "mars")); assert.deepEqual(ageOf(run({ ...before, hisSpace: { ...before.hisSpace, age: { ...before.hisSpace.age, worlds: { mars: { bars: [96, 96, 91, 91] } } } } }, 1)).were, { mars: [96, 96, 91, 91] }); assert.equal(colonyBy(after, "colony-2"), null); assert.equal(weaponsIn(after)[0].aim, undefined); assert.equal(told(after, "gone").length, 1); assert.match(told(after, "gone")[0].says, /^The Sunderer destroyed Mars\. All [\d,]+ people got out first, and went to Town 1\. A field of asteroids is left$/);
  const near = colonyBy(after, "colony-1"); assert.ok(near.people + (near.coming || []).reduce((sum, one) => sum + one.people, 0) >= people);
  assert.deepEqual([freeLands(after, "mars"), freeBest(after, "mars", on(after)), programmeBases(after, "mars", on(after)), othersOn(after, "mars", on(after))], [[], [], [], []]);
  assert.ok(withBase(after, HIM, { place: "mars" }, { date: on(after) }).problem); assert.ok(tradePlaces(after, on(after)).includes("mars"));
  run(after, 400);
});

test("those on their way there in his ships get out too, from the Earth or from a colony, and are counted", () => {
  for (const from of ["earth", "colony-1"]) for (const to of ["mars", "colony-2"]) {
    const fleet = { id: "fleet-1", name: "One", ships: { ark: 1 }, at: "earth", aboard: 270, order: { do: "carry", from, to }, leg: { from: "earth", to: "mars", left: "2070-06-20", due: "2070-08-20" } }, set = (now, fleets) => ({ ...now, hisSpace: { ...now.hisSpace, age: { ...now.hisSpace.age, fleets } } });
    const before = run(aimed(armed(), "mars"), 180), count = (now) => Number(told(now, "gone")[0].says.match(/All ([\d,]+) people/)[1].replaceAll(",", "")), all = (now) => { const one = colonyBy(now, "colony-1"); return one.people + (one.coming || []).reduce((sum, each) => sum + each.people, 0); };
    const without = run(before, 1), after = run(set(before, [fleet]), 1); assert.equal(count(after) - count(without), 270); assert.equal(all(after) - all(without), 270); assert.ok(!fleetNamed(after, "fleet-1").aboard);
  }
});

test("nothing more is asked of him about a world that is gone, or a colony or a find there", () => {
  const ask = (id, kind, about, more = {}) => ({ id, kind, on: "2070-06-20", about, name: about, ...more }), before = run(aimed(armed(), "mars"), 180);
  const open = [ask("runner:mars", "runner", "mars"), ask("dig:1", "dig", "colony-2", { finds: [] }), ask("rich:1", "rich", "colony-1", { other: { id: "colony-2", name: "Town 2" } }), ask("runner:moon", "runner", "moon")], later = [{ on: "2071-01-01", about: "colony-2", name: "Town 2", find: "x" }, { on: "2071-01-01", about: "colony-1", name: "Town 1", find: "x" }];
  const after = withGone({ ...before, hisSpace: { ...before.hisSpace, age: { ...before.hisSpace.age, choices: { open, later } } } }, "mars", "2070-07-01").world;
  assert.deepEqual(ageOf(after).choices.open.map(({ id }) => id), ["runner:moon"]); assert.deepEqual(ageOf(after).choices.later.map(({ about }) => about), ["colony-1"]);
});

test("he can take it back before that day, and nothing happens", () => {
  const now = run(withAimOff(aimed(armed(), "mars"), "weapon-1", { date: DAY }).world, 300); assert.ok(!isGone(now, "mars")); assert.ok(colonyBy(now, "colony-2"));
});

test("fleets with an order there wait for him, a route that has lost its end is gone, he is taken off, and those who want something think less of him", () => {
  const fleets = [{ id: "fleet-1", name: "One", ships: { freighter: 3 }, at: "earth", order: { do: "trade", from: "earth", to: "colony-3" } }, { id: "fleet-2", name: "Two", ships: { freighter: 3 }, at: "earth", order: { do: "trade", from: "earth", to: "colony-1" } }];
  const at = world({ more: { weapons: [has("sunderer", { at: "tau-ceti" })], fleets, routes: [{ id: "route-1", from: "sun", to: "tau-ceti", line: "people", on: "2060-01-20" }], factions: [{ id: "faction-1", kind: "stars", name: "Town 3", since: "2060-01-01", of: ["colony-3"], mood: 60 }, { id: "faction-2", kind: "city", name: "Town 2", since: "2060-01-01", of: ["colony-2"], mood: 60, asked: DAY }], him: { at: "colony-3", with: [], since: "2069-01-01", from: "", left: "2069-01-01", due: "2069-01-01", back: null } } });
  assert.equal(himOn(at, DAY).state, "there"); const now = run(aimed(at, FAR), 181); assert.ok(isGone(now, FAR)); assert.equal(fleetNamed(now, "fleet-1").order, null); assert.equal(fleetNamed(now, "fleet-2").order.do, "trade"); assert.equal(ageOf(now).routes.length, 0); assert.ok(!ageOf(now).factions.some(({ id }) => id === "faction-1")); assert.ok(ageOf(now).factions.find(({ id }) => id === "faction-2").mood < 45);
  assert.notEqual(himOn(now, on(now))?.state, "there"); assert.ok(withOrder({ ...now, hisSpace: { ...now.hisSpace, age: { ...now.hisSpace.age, fleets: [{ ...fleets[0], ships: { ark: 1 }, order: null }] } } }, HIM, "fleet-1", { do: "carry", from: "earth", to: FAR }, { date: on(now) }).problem);
});

test("the Sunderer goes to another star with the best engine of his fleets, and breaks a world there", () => {
  const at = armed(), road = roadFor(at, weaponsIn(at)[0], "tau-ceti", DAY), sent = ok(withWeaponSent(at, "weapon-1", "tau-ceti", { date: DAY })); assert.ok(road.due > DAY); assert.ok(withWeaponSent(sent, "weapon-1", "sun", { date: DAY }).problem); assert.ok(withWeaponSent(at, "weapon-1", "sirius", { date: DAY }).problem);
  const there = run(sent, 400); assert.equal(weaponsAt(there, "tau-ceti").length, 1); assert.equal(told(there, "weaponat").length, 1); assert.ok(isGone(run(aimed(there, FAR), 220), FAR));
});

test("the Errant Moon is a town the day it is finished, never short of anything, and has room for a billion", () => {
  const now = run(ok(withWeapon(world({ rules: { "n-moon-build": "1" } }), "moon", "sun", { date: DAY })), 500), [one] = weaponsIn(now), home = colonyBy(now, one.colony); assert.equal(home.place, "m:sun"); assert.ok(home.people >= DIALS.people); assert.equal(roomOf(now, home, on(now)), 1e9);
  assert.ok(Object.values(flowOf(now, home, on(now))).every(({ made, need }) => made >= need)); assert.ok(colonyOn(now, home, on(now)).room); assert.ok(isLit(now, HOME, on(now))); assert.equal(placeAt("m:sun").name, "The Errant Moon"); assert.deepEqual([starOf("m:sun"), starOf("m:sirius"), starOf("m:no")], ["", "sirius", ""]);
});

test("it flies with everybody in it, and its people live on at the other star", () => {
  const now = run(ok(withWeapon(world({ rules: { "n-moon-build": "1" } }), "moon", "sun", { date: DAY })), 500), sent = ok(withWeaponSent(now, "weapon-1", "tau-ceti", { date: on(now) })), there = run(sent, 800), home = colonyBy(there, weaponsIn(there)[0].colony);
  assert.equal(home.place, "m:tau-ceti"); assert.ok(home.people >= colonyBy(now, home.id).people); assert.ok(ageOf(there).posts["m:tau-ceti"]); assert.equal(ageOf(there).posts["m:sun"], undefined); assert.ok(isLit(there, regionOfStar("tau-ceti"), on(there))); run(there, 3 * 365);
  assert.deepEqual(GOVERNORS.moved(ageOf(now), ageOf(there)).filter((one) => /Moon/.test(one)), []); assert.equal(ageOf(there).did["m:sun"], undefined); assert.deepEqual(weaponsPart.moved(ageOf(now), ageOf(sent)), ["The Errant Moon sent to Tau Ceti"]);
});

test("at the Sun it counts as so many Cruisers more over one country", () => {
  const fleets = ["France", "Spain"].map((to, n) => ({ id: `fleet-${n + 1}`, name: `F${n}`, ships: { cruiser: 2 }, at: "earth", order: { do: "guard", to } })), count = (more, to) => fleetsOver(world({ more: { fleets, ...more } }), to, DAY)[0].soldiers, moon = { weapons: [has("moon")] };
  assert.equal(count(moon, "France"), count({}, "France") * (500 + 2) / 2); assert.equal(count(moon, "Spain"), count({}, "Spain"));
});

test("a world destroyed the moment he says so is what he is told of first, not that the weapon moved there (issue 204)", () => {
  const before = { ...armed(), devMode: { on: true, since: DAY } }, after = ok(withAim(before, HIM, "weapon-1", "mars", { date: DAY }));
  assert.ok(isGone(after, "mars")); assert.equal(weaponsPart.moved(ageOf(before), ageOf(after))[0], "Mars destroyed"); assert.ok(weaponsPart.moved(ageOf(after), ageOf(before)).includes("Mars is there again"));
});
test("a long skip and a day at a time come to the same, with a world destroyed and a moon on its way", () => {
  let at = world({ more: { weapons: [has("sunderer"), has("moon", { id: "weapon-2", on: undefined, paid: 46 })] } }); at = aimed(at, "mars"); at = run(at, 100); at = ok(withWeaponSent(at, "weapon-2", "tau-ceti", { date: on(at) }));
  const whole = run(at, 400), daily = run(at, 400, 1); assert.deepEqual(daily.hisSpace, whole.hisSpace); assert.equal(spaceHolds(daily, HIM), spaceHolds(whole, HIM)); assert.ok(isGone(whole, "mars")); assert.equal(weaponsIn(whole)[1].at, "tau-ceti"); assert.ok(coloniesOf(whole, on(whole)).some(({ moon }) => moon));
});

test("the AI is told nothing of the weapons, and a game without any keeps nothing of them", () => {
  let now = run(aimed(armed(), "venus"), 200); assert.doesNotMatch(spaceLine(now, HIM, { from: DAY, date: on(now) }), /Sunderer|destroyed/);
  now = run(ok(withWeapon(world({ rules: { "n-moon-build": "1" } }), "moon", "sun", { date: DAY })), 370); assert.ok(weaponsIn(now)[0].on); for (const text of [spaceLine(now, HIM, { from: DAY, date: on(now) }), sheetOf(now, HIM, on(now))]) assert.doesNotMatch(JSON.stringify(text), /Errant/); const none = run(world(), 30); assert.equal(none.hisSpace.age.weapons, undefined); assert.equal(none.hisSpace.age.gone, undefined);
  assert.equal(withAge(none, () => ({})).hisSpace.age.gone, undefined);
});

test("the Rookery counts as so many Cruisers, in a war on the Earth at the Sun and against pirates wherever it stands", () => {
  const more = { weapons: [has("rookery", { name: "The Rookery" })], fleets: [{ id: "fleet-1", name: "First", at: "earth", ships: { cruiser: 2 }, order: { do: "guard", to: "France", on: DAY } }] }, at = world({ more }), bare = world({ more: { ...more, weapons: [] } });
  const [one] = fleetsOver(at, "France", DAY), [none] = fleetsOver(bare, "France", DAY); assert.equal(one.soldiers / none.soldiers, 101); assert.equal(fleetsOver(world({ rules: { "n-rookery-war": "8" }, more }), "France", DAY)[0].soldiers / none.soldiers, 5);
  assert.equal(warshipsAt(at, "tau-ceti", DAY).length, 0); const there = world({ more: { weapons: [has("rookery", { at: "tau-ceti" })] } }); assert.equal(warshipsAt(there, "tau-ceti", DAY).length, 1); assert.equal(fleetsOver(world({ more: { ...more, weapons: [has("rookery", { at: "tau-ceti" })] } }), "France", DAY)[0].soldiers, none.soldiers);
  const pirates = { since: "2069-01-01", warned: "2069-06-01", base: "tau-ceti", found: "2069-07-01", taken: 2, took: { money: 5e9 } }, nest = (weapons) => world({ more: { pirates, weapons } }); for (const step of [40, 1]) { const now = run(nest([has("rookery", { at: "tau-ceti", name: "The Rookery" })]), 40, step); assert.equal(ageOf(now).pirates.beaten, 1); assert.match(told(now, "pirates")[0].says, /The Rookery took the pirates' base/); assert.equal(told(now, "pirates")[0].on, "2070-01-02"); }
});

test("the Long Winter freezes a world, nothing turns green there, and all of it is back when it goes", () => {
  const green = { bars: [70, 80, 70, 60], first: { rain: "2050-01-01" }, named: { sea: "Long Sea" } }, shade = has("winter", { name: "The Long Winter" }), more = { weapons: [shade], worlds: { mars: green } }, at = world({ more }), when = { date: DAY };
  const hung = ok(withVeil(at, "weapon-1", "mars", when)); assert.equal(barsOf(hung, "mars")[1], 0); assert.equal(greenOn(hung, "mars", DAY).stage.key, "thin"); assert.ok(greenOn(hung, "mars", DAY).pace.every((one) => one === 0)); assert.ok(roomOf(hung, colonyBy(hung, "colony-2"), DAY) < roomOf(at, colonyBy(at, "colony-2"), DAY)); assert.ok(flowOf(hung, colonyBy(hung, "colony-2"), DAY).people.made < flowOf(at, colonyBy(at, "colony-2"), DAY).people.made);
  const later = run(hung, 400), days = run(hung, 400, 1); assert.deepEqual(ageOf(later).worlds.mars, { ...green, shade: true }); assert.deepEqual(plain(ageOf(later).worlds), plain(ageOf(days).worlds));
  assert.deepEqual(ageOf(withVeilOff(later, "weapon-1", { date: on(later) }).world).worlds.mars, green); const bare = ok(withVeil(at, "weapon-1", "moon", when)); assert.equal(ageOf(withVeilOff(bare, "weapon-1", when).world).worlds.moon, undefined);
  const moved = ok(withVeil(hung, "weapon-1", "moon", when)); assert.deepEqual(ageOf(moved).worlds.mars, green); assert.ok(ageOf(moved).worlds.moon.shade); const sent = ok(withWeaponSent(hung, "weapon-1", "tau-ceti", when)); assert.deepEqual(ageOf(sent).worlds.mars, green); assert.equal(weaponsIn(sent)[0].over, undefined);
  for (const place of ["earth", "orbit", "ceres", FAR]) assert.ok(withVeil(at, "weapon-1", place, when).problem, place); const lost = withGone(hung, "mars", DAY).world; assert.equal(weaponsIn(lost)[0].over, undefined); assert.equal(ageOf(lost).worlds.mars, undefined);
  assert.equal(weaponPrice(at, "winter", DAY), 25e9); assert.equal(weaponPrice(world({ rules: { "n-winter-price": "3" } }), "winter", DAY), 3e9); const two = ok(withWeapon(at, "winter", "sun", when)); assert.match(withVeil({ ...two, hisSpace: hung.hisSpace }, "weapon-9", "mars", when).problem, /finished/);
});

// --- The eight of 28 December ---
const WAR = { id: "war-1", name: "The war", status: "active", own: true, sideA: ["France"], sideB: ["Germany"], startedDate: "2069-01-01" };
const one = (kind, more = {}) => has(kind, { name: WEAPONS.find(({ key }) => key === kind).name, ...more }), when = { date: DAY };

test("the Falling Legion fights for him in a war that is on, and comes back up when it is over", () => {
  const at = { ...world({ more: { weapons: [one("legion")] } }), wars: [WAR] }; assert.ok(withDrop(at, "weapon-1", "Spain", when).problem); const down = ok(withDrop(at, "weapon-1", "Germany", when)), [row] = fleetsOver(down, "Germany", DAY); assert.equal(row.soldiers, 1e6); assert.equal(row.do, "fight"); assert.equal(fleetsOver(down, "France", DAY).length, 0);
  assert.equal(fromAbove(down, WAR, DAY)[0].side, 0); assert.equal(fleetsOver({ ...down, builtInRules: { "n-legion-soldiers": "2500000" } }, "Germany", DAY)[0].soldiers, 2.5e6);
  const over = { ...down, wars: [{ ...WAR, status: "ended", endedDate: DAY }] }; assert.equal(fleetsOver(over, "Germany", DAY).length, 0); assert.equal(weaponsIn(run(over, 40))[0].drop, undefined); assert.equal(weaponsIn(withDropOff(down, "weapon-1", when).world)[0].drop, undefined); assert.ok(weaponsIn(run(down, 40))[0].drop);
  assert.ok(withDrop({ ...at, hisSpace: world({ more: { weapons: [one("legion", { at: "tau-ceti" })] } }).hisSpace }, "weapon-1", "Germany", when).problem);
  // (Against a movement with no country of its own: that war is over the day it lands, and every other goes on.)
  const told = { id: "t", title: "The war with the Rising", status: "active", sideA: ["Spain"], sideB: ["The Rising"], zones: ["1"], startedDate: DAY }, ends = ok(withDrop({ ...at, wars: [WAR, told] }, "weapon-1", "Spain", when)); assert.deepEqual(ends.wars.map(({ status }) => status), [WAR.status, "ended"]); assert.deepEqual(ends.wars[1].outcome.lost, ["The Rising"]); assert.equal(weaponsIn(ends)[0].drop, undefined); assert.equal(ageOf(ends).told.at(-1).landed, "Spain"); assert.ok(withDrop({ ...at, wars: [told] }, "weapon-1", "The Rising", when).problem);
});

test("one who flies round a world in his own ship stays and sees it go; one who stands on it is home", () => {
  const him = { at: "colony-2", left: "2069-01-01", due: "2069-02-01", with: [], back: null }, pilot = { ships: [{ id: "own-1", kind: "kestrel", on: "2060-01-01" }], flies: "own-1" }, at = (more) => withGone(world({ more: { him, ...more } }), "mars", DAY).world;
  assert.equal(himOn(at({ pilot }), DAY).at, "mars"); assert.equal(himOn(at({ pilot: { ...pilot, at: { place: "mars", lng: 0, lat: 0, landed: true } } }), DAY)?.state !== "there", true); assert.equal(himOn(at({}), DAY)?.state !== "there", true);
});

test("the Comet Rain fills a world in a year, the same in one skip as day by day", () => {
  const at = ok(withWork(world({ more: { weapons: [one("comets")] } }), "weapon-1", "mars", when)); assert.equal(weaponsIn(at)[0].work.ends, "2071-01-01"); const half = barsOf(run(at, 182), "mars"); assert.ok(half[2] > 45 && half[2] < 60, String(half));
  const all = run(at, 366), days = run(at, 366, 1); assert.deepEqual(barsOf(all, "mars"), barsOf(days, "mars")); assert.equal(barsOf(all, "mars")[2], 100); assert.equal(greenOn(all, "mars", on(all)).stage.key, "rain"); assert.equal(ageOf(all).worlds.mars.first.rain, "2071-01-01"); assert.equal(weaponsIn(all)[0].work, undefined); assert.equal(told(all, "weaponat").length, 1);
  assert.ok(withWork(at, "weapon-1", "moon", when).problem); assert.ok(withWork(withWorkOff(at, "weapon-1", when).world, "weapon-1", "moon", when).world); for (const place of ["earth", "orbit", "ceres", FAR]) assert.ok(withWork(world({ more: { weapons: [one("comets")] } }), "weapon-1", place, when).problem, place);
});

test("the Long Stone empties one region, whoever is in it, and is used up", () => {
  const at = world({ more: { weapons: [one("stone")] } }), land = standsAt(colonyBy(at, "colony-2")).land.id; assert.ok(withWork(at, "weapon-1", "mars", when).problem); const thrown = ok(withWork(at, "weapon-1", "mars", when, land)), all = run(thrown, 32), days = run(thrown, 32, 1);
  assert.deepEqual(plain(ageOf(all).craters), plain(ageOf(days).craters)); assert.equal(ageOf(all).craters.mars[land], "2070-02-01"); assert.equal(colonyBy(all, "colony-2"), null); assert.equal(weaponsIn(all).length, 0); assert.match(told(all, "weaponat")[0].says, /got out first, and went to Town 1/); assert.ok(freeLands(all, "mars").some(({ id }) => id === land));
  const hard = run({ ...thrown, builtInRules: { "n-stone-out": "" } }, 32); assert.match(told(hard, "weaponat")[0].says, /people died there/);
  const free = freeLands(at, "mars")[0], met = { ...at, markers: [{ id: "m", name: "Red Flag", kind: "mars base", body: "mars", ownerCode: "China", status: "active", surface: { lng: free.lng, lat: free.lat } }] }, theirs = othersOn(met, "mars", DAY)[0]; assert.ok(theirs); const hit = run(ok(withWork(met, "weapon-1", "mars", when, theirs.land)), 32); assert.ok(!othersOn(hit, "mars", on(hit)).some(({ id }) => id === theirs.id)); assert.ok(colonyBy(hit, "colony-2"));
});

test("the Flare Hook burns the pirates at its star, found or not", () => {
  const pirates = { since: "2069-01-01", warned: "2069-06-01", base: "sirius", taken: 1, took: { money: 5e9 } }, at = (star) => world({ more: { pirates, weapons: [one("flare", { at: star })] } }), hit = withFlare(at("sirius"), HIM, "weapon-1", when), miss = withFlare(at("sun"), HIM, "weapon-1", when);
  assert.ok(hit.burnt); assert.equal(ageOf(hit.world).pirates.beaten, 1); assert.ok(spaceHolds(hit.world, HIM) > spaceHolds(at("sirius"), HIM)); assert.match(told(hit.world, "pirates")[0].says, /burned the pirates' base/); assert.ok(!miss.burnt); assert.equal(ageOf(miss.world).pirates.base, "sirius");
  const far = withFlare(world({ more: { farPirates: { since: "2069-01-01", region: 5, warned: "2069-06-01", base: "sirius", next: "2070-03-01" }, weapons: [one("flare", { at: "sirius" })] } }), HIM, "weapon-1", when); assert.equal(ageOf(far.world).farPirates.beaten, 1);
});

test("the Listening Dark tells where pirates live and what they are after", () => {
  const pirates = { since: "2069-01-01", warned: "2069-06-01", base: "sirius", next: { road: "route-1", on: "2070-02-01" } }, deaf = piratesOn(world({ more: { pirates } }), DAY), hears = piratesOn(world({ more: { pirates, weapons: [one("dark")] } }), DAY);
  assert.equal(deaf.base, ""); assert.equal(deaf.next, undefined); assert.equal(hears.base, "sirius"); assert.equal(hears.next.on, "2070-02-01"); assert.equal(piratesOn(world({ rules: { "n-dark-months": "0" }, more: { pirates, weapons: [one("dark")] } }), DAY).next, undefined);
});

test("the Core Thief brings a hundred years of metal, and the world is dead for good", () => {
  const at = world({ more: { weapons: [one("thief")], worlds: { mars: { bars: [70, 80, 70, 60] } } } }), going = ok(withWork(at, "weapon-1", "mars", when)), was = run(at, 182), now = run(going, 182), days = run(going, 182, 1), metal = (it) => ageOf(it).goods.sun?.building || 0;
  assert.ok(metal(now) - metal(was) > 1000 * metalNeed(at, DAY), `${metal(now)} ${metal(was)} ${metalNeed(at, DAY)}`); assert.equal(metal(now), metal(days)); assert.deepEqual([...barsOf(now, "mars")], [0, 0, 0, 0]); assert.ok(!canGreen("mars", now)); assert.ok(colonyBy(now, "colony-2")); assert.deepEqual([...barsOf(run(now, 400), "mars")], [0, 0, 0, 0]); assert.ok(withWork(now, "weapon-1", "mars", { date: on(now) }).problem);
});

test("behind the Mirror Shore no pirate and no storm comes to a load, and it stays where it is", () => {
  const route = { id: "route-1", from: "sun", to: "tau-ceti", line: "building", on: "2060-01-01" }, pirates = { since: "2069-01-01", next: { road: "route-1", on: DAY } }, surprise = { kind: "storm", at: "tau-ceti", on: "2069-12-01", until: "2070-02-01" }, bare = world({ more: { pirates, surprise, routes: [route] } }), behind = world({ more: { pirates, surprise, routes: [route], weapons: [one("shore", { at: "tau-ceti" })] } });
  assert.ok(raidOn(bare, route, DAY)); assert.ok(!raidOn(behind, route, DAY)); assert.ok(stormAt(bare, "tau-ceti", DAY)); assert.ok(!stormAt(behind, "tau-ceti", DAY)); assert.ok(withWeaponSent(behind, "weapon-1", "sun", when).problem); assert.ok(withWeapon(behind, "shore", "tau-ceti", when).problem); assert.ok(withWeapon(behind, "shore", "sun", when).world);
  assert.equal(weaponKinds(world({ techs: ["Shields"] }), DAY).find(({ key }) => key === "shore").lacks.tech, "Bending Space");
});

test("the Black Seed makes a star a black hole whose worlds are never short of power, and never the Sun", () => {
  assert.ok(withFold(world({ more: { weapons: [one("seed")] } }), "weapon-1", when).problem); const at = world({ more: { weapons: [one("seed", { at: "tau-ceti" })], colonies: [colony(1, "moon"), { ...colony(3, FAR, 3000), plots: [] }] } }), now = ok(withFold(at, "weapon-1", when)), flow = (it) => flowOf(it, colonyBy(it, "colony-3"), DAY).energy;
  assert.ok(flow(at).made < flow(at).need); assert.equal(flow(now).made, flow(now).need); assert.ok(isHole(now, "tau-ceti")); assert.equal(weaponsIn(now).length, 0); assert.ok(isHole(run(now, 100), "tau-ceti"));
});

test("nothing they do is kept on the way to another star, or on a world that is gone", () => {
  const at = ok(withWork(world({ more: { weapons: [one("comets")] } }), "weapon-1", "mars", when)); assert.equal(weaponsIn(ok(withWeaponSent(at, "weapon-1", "tau-ceti", when)))[0].work, undefined); assert.equal(weaponsIn(withGone(at, "mars", DAY).world)[0].work, undefined);
  for (const { key } of WEAPONS) { const it = world({ more: { weapons: [one(key)] } }); assert.ok(!JSON.stringify([spaceLine(it, HIM, { from: DAY, date: DAY }), sheetOf(it, HIM, DAY)]).includes(one(key).name), key); }
});
