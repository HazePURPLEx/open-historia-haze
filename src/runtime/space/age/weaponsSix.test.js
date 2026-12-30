/*! Open Historia — the six superweapons of 29 December: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays } from "../../gameDates.js";
import { NUMBERS } from "../../rules/numbers.js";
import { settleSpace, spaceMoved } from "../program.js";
import { fleetsOver, isHushed, metalFreighters } from "./aloft.js";
import { colonyBy } from "./colony.js";
import { metalNeed } from "./economy.js";
import { fleetNamed, tradePlaces } from "./fleets.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { REGIONS } from "./galaxyShape.js";
import { isEaten, isGone } from "./gone.js";
import { barsOf, canGreen } from "./green.js";
import { himOn } from "./him.js";
import { landsOn, standsAt } from "./lands.js";
import { ageOf } from "./record.js";
import { raidOn } from "./raids.js";
import { freeLands, othersOn } from "./settled.js";
import { spaceLine } from "./spaceLine.js";
import { regionOfStar, worldsRound } from "./stars.js";
import { TREE } from "./techs.js";
import { warCards } from "../../warsTold.js";
import { trenchFrom, untouched, warsFor, weaponBrings, weaponKinds, weaponMonths, weaponOrders, weaponPrice, weaponsIn, WEAPONS, withDrop, withDropOff, withGone, withWeapon, withWeaponSent, withWork } from "./weapons.js";

const DAY = "2070-01-01", HIM = "Zed Smith", HOME = regionOfStar("sun"), FAR = worldsRound("tau-ceti")[0].key, when = { date: DAY }, SIX = ["storm", "scythe", "maw", "hush", "knell", "grasp"];
const FIVE = [HOME, ...[...REGIONS].sort((a, b) => a.fromSun - b.fromSun).map(({ n }) => n).filter((n) => n !== HOME).slice(0, 4)];
const colony = (n, place, people = 900) => ({ id: `colony-${n}`, name: `Town ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2030-01-01", base: "", calling: "", people, got: 1, plots: ["homes", "farm", "power"].map((what, at) => ({ at, what, since: "2029-01-01", on: "2029-06-01" })), next: [] });
const world = ({ regions = FIVE, techs = TREE.map(({ name }) => name).filter((name) => !["The Far Door", "First Wormhole"].includes(name)), rules = null, more = {}, wars = [] } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e13 } }, character: { settings: { fortuneStat: "fortune" } }, ...(rules ? { builtInRules: rules } : {}), wars,
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 1e13 / 1000, on: DAY, colonies: [colony(1, "moon"), colony(2, "mars", 4000), colony(3, FAR, 3000)], stars: { "tau-ceti": { seen: "2050-01-01" }, sirius: { seen: "2050-01-01" } }, regions: Object.fromEntries(regions.map((n) => [n, { begun: "2040-01-01", at: 0 }])), galaxy: { grown: 9e6 }, tree: { found: techs.map((name) => ({ name, on: "2050-01-01" })) }, ...more } },
});
const plain = (value) => JSON.parse(JSON.stringify(value)), on = (now) => ageOf(now).on, ok = (done) => { assert.ok(!done.problem, done.problem); return done.world; };
const run = (from, days, step = days) => { let next = from, at = on(from); for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = plain(settleSpace(next, HIM, at, to).world); at = to; } return next; };
const has = (kind, more = {}) => ({ id: "weapon-1", kind, name: WEAPONS.find(({ key }) => key === kind).name, at: "sun", since: "2060-01-01", price: 1e11, months: 24, paid: 24, on: "2064-01-01", ...more });
const armed = (kind, { more = {}, ...rest } = {}, its = {}) => world({ ...rest, more: { weapons: [has(kind, its)], ...more } });
const told = (now) => ageOf(now).told.filter(({ what }) => what === "weaponat").map(({ says }) => says), work = (at, place, land = "", more = {}) => ok(withWork(at, "weapon-1", place, when, land, { player: HIM, ...more })), problem = (at, place, land = "", more = {}) => withWork(at, "weapon-1", place, when, land, more).problem;
const same = (at, days) => { const whole = run(at, days), daily = run(at, days, 1); assert.deepEqual(daily.hisSpace, whole.hisSpace); assert.equal(spaceHolds(daily, HIM), spaceHolds(whole, HIM)); return whole; };
const metal = (it, star = "sun") => ageOf(it).goods[star]?.building || 0;
const WAR = { id: "war-1", title: "The war", status: "active", sideA: ["France"], sideB: ["Germany"], startedDate: "2069-01-01" }, RISING = { id: "t", title: "The war with the Rising", status: "active", sideA: ["Spain"], sideB: ["The Rising"], zones: ["1"], startedDate: "2069-06-01" };

test("each costs, takes and needs what was agreed, and can be switched off as a whole", () => {
  const at = world(), row = (key) => weaponKinds(at, DAY).find((one) => one.key === key), year = weaponPrice(at, "knell", DAY); assert.ok(year >= 1e11);
  assert.deepEqual(SIX.map((key) => [key, row(key).tech, row(key).regions, weaponMonths(at, key), row(key).status]), [["storm", "Weather Making", 0, 12, "open"], ["scythe", "Star Lances", 0, 24, "open"], ["maw", "World Factories", 0, 24, "open"], ["hush", "Thinking Star", 0, 24, "open"], ["knell", "Bending Space", 5, 36, "open"], ["grasp", "Moved Worlds", 5, 36, "open"]]);
  assert.equal(weaponPrice(at, "storm", DAY), 15e9); for (const key of ["scythe", "maw", "hush"]) assert.ok(Math.abs(weaponPrice(at, key, DAY) - year / 2) <= year * 0.06, key); assert.equal(weaponPrice(at, "grasp", DAY), year);
  assert.deepEqual(weaponKinds(world({ regions: FIVE.slice(0, 4) }), DAY).filter(({ key, status }) => SIX.includes(key) && status === "shut").map(({ key }) => key), ["knell", "grasp"]);
  for (const key of SIX) { assert.ok(!weaponKinds(world({ rules: { [`n-${key}`]: "" } }), DAY).some((one) => one.key === key), key); const two = ok(withWeapon(ok(withWeapon(at, key, "sun", when)), key, "sun", when)); assert.equal(weaponsIn(two).length, 2); assert.doesNotMatch(weaponBrings(at, key), /[{}]/); }
  for (const { id, text } of NUMBERS) if (SIX.some((key) => id.startsWith(`n-${key}`))) assert.ok(text.length > 20 && !/ {2}/.test(text), id);
  const fast = run(ok(withWeapon(world(), "storm", "sun", when)), 366); assert.equal(weaponsIn(fast)[0].on, "2071-01-01"); assert.ok(Math.abs(spaceHolds(run(world(), 366), HIM) - spaceHolds(fast, HIM) - 15e9) < 1e6);
});

test("the Storm Crown counts for so many soldiers against the country it hangs over, one at a time, till the war is over", () => {
  const at = armed("storm", { wars: [WAR, RISING] }), hung = ok(withDrop(at, "weapon-1", "Germany", when)), [row] = fleetsOver(hung, "Germany", DAY); assert.equal(row.soldiers, 500000); assert.equal(row.do, "fight"); assert.equal(fleetsOver(hung, "France", DAY).length, 0); assert.equal(fleetsOver({ ...hung, builtInRules: { "n-storm-soldiers": "7" } }, "Germany", DAY)[0].soldiers, 7);
  assert.ok(withDrop(at, "weapon-1", "Italy", when).problem); assert.match(withDrop(armed("storm", { wars: [WAR] }, { at: "tau-ceti" }), "weapon-1", "Germany", when).problem, /Sun/);
  const two = { ...hung, hisSpace: { ...hung.hisSpace, age: { ...hung.hisSpace.age, weapons: [...hung.hisSpace.age.weapons, has("storm", { id: "weapon-2" })] } } }; assert.match(withDrop(two, "weapon-2", "France", when).problem, /already/); assert.ok(!withDrop(two, "weapon-1", "France", when).problem);
  assert.ok(weaponsIn(run(hung, 40))[0].drop); const over = run({ ...hung, wars: [{ ...WAR, status: "ended", endedDate: DAY }] }, 40); assert.equal(weaponsIn(over)[0].drop, undefined); assert.match(told(over).at(-1), /The war is over, and the Storm Crown left Germany/); assert.equal(weaponsIn(withDropOff(hung, "weapon-1", when).world)[0].drop, undefined);
  const ends = ok(withDrop(at, "weapon-1", "Spain", when)); assert.deepEqual(ends.wars.map(({ status }) => status), ["active", "ended"]); assert.deepEqual(ends.wars[1].outcome.lost, ["The Rising"]); assert.doesNotMatch(JSON.stringify(ends.wars), /Storm/); assert.equal(weaponsIn(ends)[0].drop, undefined);
});

test("the Hush keeps one country's army still, and the pirates at its star", () => {
  const at = armed("hush", { wars: [WAR, RISING] }), hung = ok(withDrop(at, "weapon-1", "Germany", when)); assert.ok(isHushed(hung, "Germany", DAY)); assert.ok(!isHushed(hung, "France", DAY)); assert.equal(fleetsOver(hung, "Germany", DAY).length, 0); assert.deepEqual(warsFor(at, "hush").map(({ country }) => country), ["France", "Germany"]); assert.ok(withDrop(at, "weapon-1", "Spain", when).problem); assert.ok(withDrop(at, "weapon-1", "Italy", when).problem);
  // The Wars page says so of the army it keeps still, and of no other.
  const fought = { ...WAR, fight: { on: DAY, aims: [{ do: "attack" }, { do: "hold" }] } }, armiesOf = (w) => warCards({ ...w, wars: [fought] }).find(({ id }) => id === WAR.id).armies.map(({ text }) => /The Hush hangs over it, and it can't fight\./.test(text));
  assert.deepEqual(armiesOf(at), [false, false]); assert.deepEqual(armiesOf(hung), [false, true]);
  // An army of his own is no country to hang it over; who it fights is, and who stands beside it.
  assert.deepEqual(warsFor({ ...at, wars: [{ ...WAR, own: true, sideA: ["Alex Carter's army", "Cuba"] }] }, "hush").map(({ country }) => country).sort(), ["Cuba", "Germany"]);
  assert.match(told(run({ ...hung, wars: [{ ...WAR, status: "ended", endedDate: DAY }] }, 40)).at(-1), /the Hush left Germany/); assert.ok(!isHushed(ok(withWeaponSent(hung, "weapon-1", "tau-ceti", when)), "Germany", DAY));
  const route = { id: "route-1", from: "sun", to: "tau-ceti", line: "building", on: "2060-01-01" }, pirates = { since: "2060-01-01", warned: "2060-06-01", base: "sirius", found: "2061-01-01", next: { road: "route-1", on: "2070-02-01" } }, raid = (its) => armed("hush", { more: { pirates, routes: [route] } }, its), quiet = raid({ at: "sirius" });
  assert.ok(raidOn(raid({}), route, "2070-02-01")); assert.ok(!raidOn(quiet, route, "2070-02-01")); assert.ok(raidOn(raid({ at: "sirius", leg: { from: "sirius", to: "sun", left: DAY, due: "2071-01-01" } }), route, "2070-02-01"));
  const after = same(quiet, 400); assert.equal(ageOf(after).pirates.taken, undefined); assert.equal(ageOf(after).pirates.next, undefined); assert.ok(ageOf(after).pirates.base); assert.ok(!ageOf(after).choices?.open?.some(({ kind }) => kind === "raid")); 
  const trade = { id: "fleet-1", name: "One", ships: { freighter: 5 }, at: "earth", order: { do: "trade", from: "earth", to: "colony-3" } }, robs = (its) => ageOf(run(armed("hush", { more: { pirates: { ...pirates, next: undefined }, fleets: [trade] } }, its), 1500)).pirates.taken || 0; assert.ok(robs({}) > 0); assert.equal(robs({ at: "sirius" }), 0);
  const region = regionOfStar("tau-ceti"), far = { since: "2060-01-01", region, warned: "2060-06-01", base: "sirius", next: "2070-02-01" }, robbed = (its) => run(armed("hush", { more: { farPirates: far } }, its), 40); assert.equal(ageOf(robbed({ at: "sirius" })).farPirates.taken, undefined); assert.ok(ageOf(robbed({ at: "sirius" })).farPirates.next > "2070-02-10");
});

test("the Scythe empties three regions side by side, and they can be settled again", () => {
  const at = armed("scythe"), land = standsAt(colonyBy(at, "colony-2")).land.id, cut = trenchFrom(at, "mars", land); assert.equal(cut.length, 3); assert.equal(cut[0].id, land); assert.ok(cut.slice(1).every((one, n) => cut.slice(0, n + 1).some(({ beside }) => beside.includes(one.id))));
  assert.equal(trenchFrom({ ...at, builtInRules: { "n-scythe-wide": "999" } }, "mars", land).length, landsOn("mars").length); assert.equal(trenchFrom(at, FAR, landsOn(FAR)[0].id).length, Math.min(3, landsOn(FAR).length)); assert.ok(problem(at, "mars")); for (const place of ["earth", "orbit", "ceres", FAR]) assert.ok(problem(at, place, land), place);
  const beside = { ...colony(4, "mars", 50), land: cut[1].id }, other = { ...colony(5, "mars", 60), land: landsOn("mars").find(({ id }) => !cut.some((one) => one.id === id)).id }, more = armed("scythe", { more: { colonies: [colony(1, "moon"), colony(2, "mars", 4000), beside, other] } });
  const free = cut[2], met = { ...more, markers: [{ id: "m", name: "Red Flag", kind: "mars base", body: "mars", ownerCode: "China", status: "active", surface: { lng: free.lng, lat: free.lat } }] }; assert.ok(othersOn(met, "mars", DAY).some(({ id }) => id === "m"));
  const done = same(work(met, "mars", land), 32); assert.deepEqual(["colony-2", "colony-4", "colony-5"].map((id) => Boolean(colonyBy(done, id))), [false, false, true]); assert.ok(!othersOn(done, "mars", on(done)).some(({ id }) => id === "m")); assert.ok(cut.every(({ id }) => freeLands(done, "mars").some((one) => one.id === id))); assert.equal(weaponsIn(done).length, 1); assert.equal(weaponsIn(done)[0].work, undefined); assert.match(told(done)[0], /burned a trench through .+ and .+, on Mars\. 4,\d+ people got out first, and went to Town 5\./); assert.deepEqual([...barsOf(done, "mars")], [...barsOf(at, "mars")]); assert.equal(ageOf(done).craters.mars, undefined);
  assert.match(told(run({ ...work(met, "mars", land), builtInRules: { "n-scythe-out": "" } }, 32))[0], /people died there/);
  const two = armed("scythe", { more: { weapons: [has("scythe"), has("scythe", { id: "weapon-2" })] } }), busy = work(two, "mars", land); assert.match(withWork(busy, "weapon-2", "mars", when, other.land).problem, /already/); assert.ok(!withWork(busy, "weapon-2", "moon", when, landsOn("moon")[0].id).problem);
});

test("the Maw eats moons, a field, or pirates, once each, and makes fifty Cruisers of it", () => {
  const at = armed("maw"), done = same(work(at, "mars"), 32), [fleet] = ageOf(done).fleets; assert.deepEqual(fleet.ships, { cruiser: 50 }); assert.equal(fleet.at, "mars"); assert.doesNotMatch(fleet.name, /Maw/); assert.ok(isEaten(done, "mars")); assert.ok(colonyBy(done, "colony-2")); assert.match(told(done)[0], /The Maw ate the moons of Mars, and made 50 Cruisers of them: the .+ Fleet/); assert.match(problem(done, "mars"), /gone already/); assert.match(untouched(done, "grasp", "mars", DAY), /gone already/);
  for (const place of ["mercury", "venus", "moon", "earth", "orbit", "m:sun", FAR]) assert.ok(problem(at, place), place); assert.equal(untouched(at, "maw", FAR, DAY), "");
  const people = armed("maw", { more: { colonies: [colony(1, "moon"), colony(2, "jupiter")] } }), left = run(work(people, "jupiter"), 32); assert.ok(colonyBy(left, "colony-2")); assert.match(told(left)[0], /all but Callisto/); assert.ok(freeLands(left, "jupiter").length);
  const belt = run(work(at, "ceres"), 32); assert.equal(ageOf(belt).fleets[0].at, "ceres"); assert.match(problem(belt, "ceres"), /Nothing is left/); assert.ok(untouched(belt, "maw", "f:sun:1", DAY)); assert.equal(untouched(belt, "maw", "f:sun:2", DAY), ""); assert.equal(ageOf(run(work(at, "f:sun:2"), 32)).fleets[0].at, "jupiter"); assert.ok(tradePlaces(belt, on(belt)).includes("ceres"));
  const freighter = { id: "fleet-7", name: "Seven", ships: { freighter: 4 }, at: "earth", trips: 1, order: { do: "trade", from: "earth", to: "venus" } }, broken = withGone(armed("maw", { more: { fleets: [freighter] } }), "venus", DAY).world, set = { ...broken, hisSpace: { ...broken.hisSpace, age: { ...broken.hisSpace.age, fleets: [freighter] } } }; assert.ok(isGone(set, "venus")); assert.equal(metalFreighters(set, DAY), 4); assert.ok(tradePlaces(set, DAY).includes("venus")); const field = run(work(set, "venus"), 32); assert.ok(!tradePlaces(field, on(field)).includes("venus")); assert.equal(fleetNamed(field, "fleet-7").order, null); assert.equal(metalFreighters(field, on(field)), 0);
  const pirates = { since: "2069-01-01", warned: "2069-06-01", base: "sirius", taken: 1, took: { money: 5e9 } }, near = armed("maw", { more: { pirates } }, { at: "sirius" }), fed = same(work(near, ""), 32); assert.equal(ageOf(fed).pirates.beaten, 1); assert.equal(ageOf(fed).fleets[0].ships.cruiser, 50); assert.ok(ageOf(fed).fleets[0].at.startsWith("p:sirius:")); assert.ok(spaceHolds(fed, HIM) > spaceHolds(run(near, 32), HIM) + 5e9); assert.ok(ageOf(fed).told.every(({ what }) => what !== "pirates"));
  const none = run(work(armed("maw", {}, { at: "sirius" }), ""), 32); assert.equal(ageOf(none).fleets.length, 0); assert.match(told(none)[0], /There were no pirates at Sirius/); assert.ok(problem(at, "")); assert.equal(ageOf(run({ ...work(at, "mars"), builtInRules: { "n-maw-ships": "0" } }, 32)).fleets.length, 0);
});

test("the Knell flattens all of a world's ground, and leaves it as green as it was", () => {
  const green = { bars: [70, 80, 70, 60], first: { rain: "2050-01-01" }, named: { sea: "Long Sea" } }, him = { at: "colony-2", with: [], since: "2069-01-01", from: "", left: "2069-01-01", due: "2069-01-01", back: null }, stations = [{ id: "station-1", name: "High Mars", kind: "port", place: "mars", owner: "you", since: "2060-01-01", on: "2061-01-01" }];
  const at = armed("knell", { more: { worlds: { mars: green }, him, stations, capital: { place: "mars", on: "2060-01-01" }, factions: [{ id: "faction-1", kind: "city", name: "Town 1", since: "2060-01-01", of: ["colony-1"], mood: 60, asked: DAY }] } }), met = { ...at, markers: [{ id: "m", name: "Red Flag", kind: "mars base", body: "mars", ownerCode: "China", status: "active", surface: { lng: 10, lat: 10 } }] }, done = same(work(met, "mars"), 32);
  assert.equal(colonyBy(done, "colony-2"), null); assert.ok(!othersOn(done, "mars", on(done)).some(({ id }) => id === "m")); assert.deepEqual(ageOf(done).worlds.mars, green); assert.equal(ageOf(done).stations.length, ageOf(run(met, 32)).stations.length); assert.equal(freeLands(done, "mars").length, landsOn("mars").length); assert.ok(!isGone(done, "mars")); assert.notEqual(himOn(done, on(done))?.state, "there"); assert.equal(ageOf(done).factions[0].mood, ageOf(run(met, 32)).factions[0].mood); assert.match(told(done)[0], /flattened everything on Mars\. All 4,\d+ people got out first, and went to Town 1\./);
  for (const place of ["earth", "orbit", "ceres"]) assert.ok(problem(at, place), place); assert.match(told(run({ ...work(met, "mars"), builtInRules: { "n-knell-out": "" } }, 32))[0], /people died there/);
});

test("the Grasp carries a moon off for metal, or drops it, and what is below is dead rock", () => {
  const green = { bars: [70, 80, 70, 60], first: { rain: "2050-01-01" }, named: { sea: "Long Sea" } }, at = armed("grasp", { more: { worlds: { mars: green } } }), away = same(work(at, "mars"), 32), was = run(at, 32); assert.ok(metal(away) - metal(was) > 250 * metalNeed(at, DAY)); assert.ok(colonyBy(away, "colony-2")); assert.deepEqual(ageOf(away).worlds.mars, green); assert.match(problem(away, "mars"), /gone already/);
  const down = same(work(at, "mars", "", { how: "drop" }), 32); assert.equal(colonyBy(down, "colony-2"), null); assert.deepEqual([...barsOf(down, "mars")], [0, 0, 0, 0]); assert.equal(ageOf(down).worlds.mars.named, undefined); assert.ok(canGreen("mars", down)); assert.ok(freeLands(down, "mars").length); assert.equal(metal(down) - metal(was) < metalNeed(at, DAY) * 50, true); assert.ok(isEaten(down, "mars")); assert.match(told(down)[0], /dropped the moon of Mars on it\. All 4,\d+ people got out first/);
  for (const place of ["mercury", "venus", "moon", "earth", "orbit", "ceres"]) assert.ok(problem(at, place), place); assert.match(told(run({ ...work(at, "mars", "", { how: "drop" }), builtInRules: { "n-grasp-out": "" } }, 32))[0], /people died there/);
  assert.deepEqual(weaponOrders(at, "weapon-1", { star: "sun", place: "mars" }, DAY).orders.map(({ key }) => key), ["do", "drop", "go"]);
  // At work there, there is nothing more to tell it for that place; anywhere else it still goes.
  const busy = work(at, "mars"); assert.deepEqual(weaponOrders(busy, "weapon-1", { star: "sun", place: "mars" }, DAY), { no: "It is at work already.", orders: [] }); assert.ok(weaponOrders(busy, "weapon-1", { star: "sun", place: "jupiter" }, DAY).orders.some(({ key }) => key === "go"));
  const sent = ok(withWeaponSent(at, "weapon-1", "mars", when, { then: { how: "drop" }, player: HIM })), there = run(sent, 300); assert.deepEqual([...barsOf(there, "mars")], [0, 0, 0, 0]);
});

test("what they are told on the map goes with them, and a star's pirates and fields can be chosen", () => {
  const keys = (kind, to, its = {}) => weaponOrders(armed(kind, {}, its), "weapon-1", to, DAY).orders.map(({ key }) => key); assert.deepEqual(keys("maw", { star: "sirius" }), ["do", "go"]); assert.deepEqual(keys("maw", { star: "sun", place: "f:sun:2" }), ["do"]); assert.deepEqual(keys("maw", { star: "sun", place: "venus" }), ["go"]); assert.deepEqual(keys("knell", { star: "sun", place: "mars" }), ["do", "go"]); assert.deepEqual(keys("scythe", { star: "sun", place: "mars" }), ["go"]); assert.deepEqual(keys("scythe", { star: "sun", place: "mars", land: landsOn("mars")[0].id }), ["do", "go"]);
  const pirates = { since: "2069-01-01", warned: "2069-06-01", base: "tau-ceti", taken: 1, took: { money: 5e9 } }, fed = run(ok(withWeaponSent(armed("maw", { more: { pirates } }), "weapon-1", "tau-ceti", when, { then: {}, player: HIM })), 800); assert.equal(ageOf(fed).pirates.beaten, 1); assert.equal(ageOf(fed).fleets[0].ships.cruiser, 50);
  const cut = run(ok(withWeaponSent(armed("scythe"), "weapon-1", FAR, when, { then: { land: landsOn(FAR)[0].id }, player: HIM })), 800); assert.ok(ageOf(cut).swept[FAR]);
});

test("in Dev mode each does it the same day", () => {
  const dev = (kind, more = {}) => ({ ...armed(kind, more), devMode: { on: true, since: DAY } }), day = (kind, place, land = "", how = "") => { const done = withWork(dev(kind), "weapon-1", place, when, land, { how, player: HIM }); return ok(done); };
  assert.equal(weaponMonths(dev("maw"), "maw"), 0); assert.equal(weaponPrice(dev("maw"), "maw", DAY), 0); assert.equal(ageOf(day("maw", "mars")).fleets[0].ships.cruiser, 50); assert.equal(colonyBy(day("knell", "mars"), "colony-2"), null); assert.ok(isEaten(day("grasp", "mars"), "mars")); assert.ok(ageOf(day("scythe", "mars", landsOn("mars")[0].id)).swept.mars);
  // ("Your last order" is the first of these lines: what it did, before what came of it, such as his people going to live elsewhere.)
  for (const [kind, land, how, says] of [["maw", "", "", /^The Maw .*Mars/], ["knell", "", "", /flattened everything on Mars$/], ["grasp", "", "", /carried the moon of Mars off/], ["grasp", "", "drop", /dropped the moon of Mars on it$/], ["scythe", landsOn("mars")[0].id, "", /^The Scythe burned a trench through /]]) assert.match(spaceMoved(dev(kind).hisSpace, day(kind, "mars", land, how).hisSpace)[0], says);
});

test("the AI is told nothing of any of them, whatever they do", () => {
  const land = landsOn("mars")[0].id, pirates = { since: "2069-01-01", warned: "2069-06-01", base: "sirius", taken: 1, took: { money: 5e9 } }, wars = [WAR, RISING], all = [["storm", ok(withDrop(armed("storm", { wars }), "weapon-1", "Germany", when))], ["storm", ok(withDrop(armed("storm", { wars }), "weapon-1", "Spain", when))], ["hush", ok(withDrop(armed("hush", { wars }), "weapon-1", "Germany", when))], ["scythe", work(armed("scythe"), "mars", land)], ["knell", work(armed("knell"), "mars")], ["grasp", work(armed("grasp"), "mars")], ["grasp", work(armed("grasp"), "mars", "", { how: "drop" })], ["maw", work(armed("maw"), "mars")], ["maw", work(armed("maw", { more: { pirates } }, { at: "sirius" }), "")]];
  for (const [kind, begun] of all) for (const now of [begun, run(begun, 40)]) assert.doesNotMatch(JSON.stringify([spaceLine(now, HIM, { from: DAY, date: on(now) }), sheetOf(now, HIM, on(now)), now.wars]), /Storm Crown|Scythe|\bMaw\b|Hush|Knell|Grasp|superweapon/, kind);
});
