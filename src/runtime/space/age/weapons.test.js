/*! Open Historia — the superweapons: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf } from "../../character.js";
import { addGameDays } from "../../gameDates.js";
import { settleSpace, withBase } from "../program.js";
import { placeAt } from "../places.js";
import { fleetsOver } from "./aloft.js";
import { colonyBy, coloniesOf, colonyOn, roomOf } from "./colony.js";
import { WEAPON_DIALS as DIALS } from "./dials.js";
import { flowOf } from "./economy.js";
import { fleetNamed, tradePlaces, withOrder } from "./fleets.js";
import { REGIONS } from "./galaxyShape.js";
import { isGone } from "./gone.js";
import { barsOf, greenOn } from "./green.js";
import { warshipsAt } from "./raids.js";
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
import { firePrice, roadFor, spared, weaponKinds, weaponPrice, weaponsAt, weaponsFor, weaponsIn, weaponsPart, WEAPONS, withAim, withAimOff, withGone, withVeil, withVeilOff, withWeapon, withWeaponSent } from "./weapons.js";
import { isLit } from "./workDone.js";
import { yearOfSpace } from "./works.js";

const DAY = "2070-01-01", HIM = "Zed Smith", HOME = regionOfStar("sun"), FAR = worldsRound("tau-ceti")[0].key;
const TEN = [HOME, ...[...REGIONS].sort((a, b) => a.fromSun - b.fromSun).map(({ n }) => n).filter((n) => n !== HOME).slice(0, 9)];
const colony = (n, place, people = 900) => ({ id: `colony-${n}`, name: `Town ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2030-01-01", base: "", calling: "", people, got: 1, plots: ["homes", "farm", "power"].map((what, at) => ({ at, what, since: "2029-01-01", on: "2029-06-01" })), next: [] });
const world = ({ money = 1e13, regions = TEN, techs = TREE.map(({ name }) => name).filter((name) => !["The Far Door", "First Wormhole"].includes(name)), rules = null, more = {} } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } }, ...(rules ? { builtInRules: rules } : {}),
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { on: DAY, colonies: [colony(1, "moon"), colony(2, "mars", 4000), colony(3, FAR, 3000)], stars: { "tau-ceti": { seen: "2050-01-01" } }, regions: Object.fromEntries(regions.map((n) => [n, { begun: "2040-01-01", at: 0 }])), galaxy: { grown: 9e6 }, tree: { found: techs.map((name) => ({ name, on: "2050-01-01" })) }, ...more } },
});
const plain = (value) => JSON.parse(JSON.stringify(value)), on = (now) => ageOf(now).on, ok = (done) => { assert.ok(!done.problem, done.problem); return done.world; };
const run = (from, days, step = days) => { let next = from, at = on(from); for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = plain(settleSpace(next, HIM, at, to).world); at = to; } return next; };
const has = (kind, more = {}) => ({ id: "weapon-1", kind, name: kind === "moon" ? "The Errant Moon" : "The Sunderer", at: "sun", since: "2060-01-01", price: 1e11, months: 48, paid: 48, on: "2064-01-01", ...more });
const armed = (more = {}) => world({ more: { weapons: [has("sunderer")], ...more } }), aimed = (at, place) => ok(withAim(at, HIM, "weapon-1", place, { date: on(at) }));
const told = (now, what) => ageOf(now).told.filter((row) => row.what === what);

test("each opens with its technology and its regions, and stands at a star where people of his live", () => {
  assert.ok(weaponKinds(world(), DAY).every(({ status }) => status === "open"));
  assert.deepEqual(weaponKinds(world({ regions: TEN.slice(0, 7) }), DAY).filter(({ status }) => status === "shut").map(({ key }) => key), ["moon"]);
  assert.equal(weaponKinds(world({ techs: [] }), DAY)[0].lacks.tech, "Star Lances"); assert.equal(weaponsFor(world(), "sirius", DAY).length, 0);
  assert.ok(withWeapon(world(), "sunderer", "sirius", { date: DAY }).problem); assert.ok(withWeapon(world({ techs: [] }), "sunderer", "sun", { date: DAY }).problem);
});

test("it costs what the Rules page says, is paid by the month, and is finished on its day", () => {
  const at = world(), price = weaponPrice(at, "sunderer", DAY); assert.ok(Math.abs(price - Math.max(DIALS.least, yearOfSpace(at, DAY))) < price * 0.06);
  const now = ok(withWeapon(at, "sunderer", "sun", { date: DAY })), built = run(now, 365 * 4 + 1), none = run(at, 365 * 4 + 1); assert.equal(weaponsIn(run(now, 365 * 3))[0].on, undefined); assert.equal(weaponsIn(built)[0].on, "2074-01-01"); assert.equal(told(built, "weapon").length, 1);
  assert.ok(Math.abs(fortuneOf(none, HIM) - fortuneOf(built, HIM) - price) < price * 0.02, `${fortuneOf(none, HIM) - fortuneOf(built, HIM)} ${price}`);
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
  const now = run(ok(withWeapon(world({ money: 1e6 }), "sunderer", "sun", { date: DAY })), 200), [one] = weaponsIn(now); assert.ok(!one.on); assert.ok(fortuneOf(now, HIM) >= 0);
});

test("the Earth and the asteroids are spared, and it has to be at the star first", () => {
  const at = armed(); for (const place of ["earth", "orbit", "ceres", "nowhere", moonPlace("sun")]) assert.ok(spared(at, place, DAY), place); assert.equal(spared(at, "mars", DAY), "");
  assert.match(withAim(at, HIM, "weapon-1", FAR, { date: DAY }).problem, /tau ceti/i); assert.ok(withAim(world({ more: { weapons: [has("sunderer", { on: undefined, paid: 3 })] } }), HIM, "weapon-1", "mars", { date: DAY }).problem);
});

test("a world is destroyed six months after he aims, everybody gets out, and a field is left", () => {
  const at = armed(), now = aimed(at, "mars"); assert.equal(fortuneOf(at, HIM) - fortuneOf(now, HIM), firePrice(at, DAY)); assert.equal(weaponsIn(now)[0].aim.fires, "2070-07-01");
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

test("a long skip and a day at a time come to the same, with a world destroyed and a moon on its way", () => {
  let at = world({ more: { weapons: [has("sunderer"), has("moon", { id: "weapon-2", on: undefined, paid: 46 })] } }); at = aimed(at, "mars"); at = run(at, 100); at = ok(withWeaponSent(at, "weapon-2", "tau-ceti", { date: on(at) }));
  const whole = run(at, 400), daily = run(at, 400, 1); assert.deepEqual(daily.hisSpace, whole.hisSpace); assert.equal(fortuneOf(daily, HIM), fortuneOf(whole, HIM)); assert.ok(isGone(whole, "mars")); assert.equal(weaponsIn(whole)[1].at, "tau-ceti"); assert.ok(coloniesOf(whole, on(whole)).some(({ moon }) => moon));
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
