/*! Open Historia — Dev mode: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf, normalizeCharacter, withFortune } from "./character.js";
import { devModeAllowed, devModeOn, withDevMode } from "./devMode.js";
import { COLONY_PEOPLE, dateBefore, leftToFind, MONEY_MOST, regionsLeft, withAllFound, withColonyOn, withDate, withEverythingBuilt, withMoney, withRegion, worldsFor } from "./devTools.js";
import { closedTo } from "./space/age/theirSpace.js";
import { buyPlot, buildOn, plotsOf } from "./plots.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { withRule } from "./rules/builtIn.js";
import { withAllBuilt } from "./space/age/allBuilt.js";
import { fleetAt, fleetsOf, keepOf, SHIP_KEYS, withOrder, withShips } from "./space/age/fleets.js";
import { REGION_COUNT } from "./space/age/galaxyShape.js";
import { isGone } from "./space/age/gone.js";
import { himOn, wayFor, withHim, withHimHome } from "./space/age/him.js";
import { ageOf } from "./space/age/record.js";
import { spaceLine } from "./space/age/spaceLine.js";
import { roadFor, WEAPONS, weaponsAt, weaponsFor, weaponsIn, withAim, withFold, withWeapon, withWeaponSent, withWork } from "./space/age/weapons.js";
import { WORKS, worksFor, worksOf } from "./space/age/works.js";
import { landsOn } from "./space/age/lands.js";
import { normalizeSpace } from "./space/atWork.js";
import { settleSpace, waysTo } from "./space/program.js";

const HIM = "Zed Smith", DAY = "2016-01-01", when = { date: DAY, round: 1 }, ok = (done) => { assert.ok(!done.problem, done.problem); return done.world; };
const person = { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 500 } };
// A game on its first day: he has 500 pounds, and nobody has been anywhere.
const fresh = () => ({ person, character: normalizeCharacter({ settings: { fortuneStat: "fortune" } }), hisSpace: normalizeSpace({ on: DAY }) });
const dev = () => withDevMode(fresh(), true, DAY), put = (world, key, star = "sun") => { const done = withWeapon(world, key, star, when); return { world: ok(done), id: done.id }; };
const plain = (value) => JSON.parse(JSON.stringify(value));

test("it is off in a new game, is kept with the game, and can't be switched on where its rule was deleted", () => {
  assert.equal(devModeOn(fresh()), false);
  assert.equal(devModeOn(plain(dev())), true);
  assert.deepEqual(withDevMode(dev(), false), fresh());
  const none = { ...fresh(), builtInRules: withRule({}, "n-dev", "") };
  assert.equal(devModeAllowed(none), false);
  assert.equal(devModeOn(withDevMode(none, true, DAY)), false);
  assert.equal(devModeOn({ ...dev(), builtInRules: none.builtInRules }), false);
});

test("without it nothing is easier: no superweapon and no great work on the first day", () => {
  assert.deepEqual(weaponsFor(fresh(), "sun", DAY), []);
  assert.ok(withWeapon(fresh(), "sunderer", "sun", when).problem);
  assert.equal(worksOf(fresh(), DAY).some(({ status }) => status === "open"), false);
});

test("with it every superweapon is there for nothing at any star, ready the same day, and goes to another star the same day", () => {
  assert.equal(weaponsFor(dev(), "sirius", DAY).length, WEAPONS.length);
  for (const { key, fixed } of WEAPONS) {
    const { world, id } = put(dev(), key), one = weaponsIn(world).find((each) => each.id === id);
    assert.ok(one.on === DAY && one.price === 0, key); assert.equal(fortuneOf(world, HIM), 500);
    if (!fixed) { assert.equal(roadFor(world, one, "sirius", DAY).due, DAY); assert.equal(weaponsAt(ok(withWeaponSent(world, id, "sirius", when)), "sirius").length, 1, key); }
  }
});

test("each does what it is told at once", () => {
  const sunderer = put(dev(), "sunderer"); assert.equal(isGone(ok(withAim(sunderer.world, HIM, sunderer.id, "mars", when)), "mars", DAY), true);
  for (const kind of ["comets", "thief", "stone"]) { const one = put(dev(), kind), done = ok(withWork(one.world, one.id, "mars", when, kind === "stone" ? landsOn("mars")[0].id : "")); assert.ok(!weaponsIn(done).some(({ work }) => work), kind); assert.notDeepEqual(ageOf(done), ageOf(one.world), kind); }
  const seed = put(dev(), "seed", "sirius"); assert.equal(ageOf(ok(withFold(seed.world, seed.id, when))).holes.sirius, DAY);
});

test("a great work costs nothing, needs nothing first and stands the same day", () => {
  assert.equal(worksOf(dev(), DAY).filter(({ status }) => status === "open").length, WORKS.length);
  assert.ok(worksFor(dev(), "sun", DAY).every(({ price }) => price === 0));
});

test("any ship is built for nothing on the first day, and is anywhere the day it goes", () => {
  assert.ok(withShips(fresh(), HIM, { what: "cruiser" }, when).problem);
  for (const what of SHIP_KEYS) {
    const done = withShips(dev(), HIM, { what, many: what === "flagship" ? 1 : 300 }, when), world = withAllBuilt(ok(done), DAY);
    assert.equal(done.cost, 0); assert.equal(fortuneOf(world, HIM), 500); assert.equal(fleetsOf(world)[0].ships[what], what === "flagship" ? 1 : 300); assert.equal(keepOf(world, fleetsOf(world)[0].ships, DAY), 0);
  }
  const arks = withAllBuilt(ok(withShips(dev(), HIM, { what: "ark", many: 2 }, when)), DAY), [{ id }] = fleetsOf(arks), far = worldsFor(arks, "sirius", DAY)[0];
  const sent = ok(withOrder(arks, HIM, id, { do: "carry", from: "earth", to: far, land: landsOn(far)[0].id }, when)); assert.equal(fleetAt(sent, id, DAY).from, far); assert.equal(ageOf(sent).colonies[0].place, far);
  assert.deepEqual(waysTo(dev(), "pluto", DAY).map(({ arrives }) => arrives), [DAY]);
});

test("he goes anywhere himself the same day, with no ship, and home again", () => {
  assert.equal(wayFor(fresh(), "mars", DAY).ship, true);
  for (const place of ["mars", worldsFor(dev(), "sirius", DAY)[0]]) { const there = ok(withHim(dev(), { to: place, stay: "open" }, when)); assert.equal(himOn(there, DAY).state, "there"); assert.equal(himOn(ok(withHimHome(there, when)), DAY), null); }
});

test("a colony on any world, and any free region of the galaxy or all of them; a month of it goes by", () => {
  let world = dev(); for (const place of ["mars", "mars", "pluto", worldsFor(world, "sirius", DAY)[0]]) world = ok(withColonyOn(world, place, DAY));
  assert.deepEqual(ageOf(world).colonies.map(({ people }) => people), Array(4).fill(COLONY_PEOPLE)); assert.equal(new Set(ageOf(world).colonies.map(({ name }) => name)).size, 4);
  const one = ok(withRegion(world, 7, DAY)); const theirs = Object.keys(closedTo(one, DAY)); assert.ok(theirs.length); assert.equal(regionsLeft(one, DAY).length, REGION_COUNT - 1 - theirs.length); assert.match(withRegion(one, Number(theirs[0]), DAY).problem, /holds this region/); assert.ok(withRegion(one, 7, DAY).problem);
  const all = ok(withRegion(one, 0, DAY)); assert.equal(regionsLeft(all, DAY).length, 0);
  assert.ok(settleSpace(withMoney(all, HIM, MONEY_MOST), HIM, DAY, "2016-02-01").world);
});

test("the most money there is still counts every pound", () => {
  const rich = withMoney(dev(), HIM, MONEY_MOST * 2); assert.equal(fortuneOf(rich, HIM), MONEY_MOST);
  assert.equal(fortuneOf(withFortune(rich, HIM, -1, "fortune").world, HIM), MONEY_MOST - 1);
});

test("the date is what he says, and is put back exactly", () => {
  const game = { country: HIM, gameDate: DAY, startDate: DAY, round: 3 }, later = withDate(game, "2090-06-01"), more = withDate(later, "1950-01-01");
  assert.equal(later.gameDate, "2090-06-01"); assert.equal(later.round, 3); assert.equal(dateBefore(more), DAY);
  assert.deepEqual(withDate(more, dateBefore(more)), game); assert.equal(withDate(game, "not a day"), game);
  // (Once time has gone by there is no way back but the usual one.)
  const on = { ...later, gameDate: "2090-07-01", round: 4 }; assert.equal(dateBefore(on), ""); assert.equal(dateBefore(withDate(on, "2100-01-01")), "2090-07-01");
});

test("the days go by after it, forward and back, with all he has up there", () => {
  let world = withAllBuilt(ok(withShips(withMoney(dev(), HIM, MONEY_MOST), HIM, { what: "freighter", many: 5 }, when)), DAY);
  for (const place of ["mars", "sirius"]) world = ok(withColonyOn(world, place === "sirius" ? worldsFor(world, place, DAY)[0] : place, DAY)); world = put(ok(withRegion(world, 7, DAY)), "moon").world;
  for (const [from, to] of [["2090-06-01", "2090-07-01"], ["1950-01-01", "1950-02-01"], ["3500-01-01", "3500-02-01"]]) { const done = settleSpace(world, HIM, from, to); assert.equal(ageOf(done.world).colonies.length, ageOf(world).colonies.length, from); assert.ok(ageOf(done.world).colonies.every(({ people }) => people >= 1), from); assert.ok(Number.isFinite(fortuneOf(done.world, HIM)), from); }
});

test("money and research are what he asked for, and Undo puts every one back exactly", () => {
  const start = dev(), presses = [(now) => withMoney(now, HIM, MONEY_MOST), (now) => withAllFound(now, when), (now) => put(now, "sunderer").world, (now) => { const one = put(now, "stone"); return ok(withWork(one.world, one.id, "mars", when, landsOn("mars")[0].id)); }];
  for (const press of presses) {
    const next = withRecordChange(start, press(start), { source: "You (Dev mode)", ...when, player: HIM }), entry = next.recordChanges.at(-1), back = undoRecordChange(next, entry.id);
    assert.ok(!back.blocked, back.blocked); const { recordChanges: _said, ...was } = back.world;
    assert.equal(fortuneOf(was, HIM), 500); assert.deepEqual(normalizeSpace(was.hisSpace), normalizeSpace(start.hisSpace)); assert.deepEqual(leftToFind(was), leftToFind(start)); assert.equal(devModeOn(was), true);
  }
  assert.equal(fortuneOf(presses[0](start), HIM), MONEY_MOST);
  assert.deepEqual(leftToFind(presses[1](start)), { science: 0, space: 0 });
});

test("what was being built is finished, on the plots too, and nothing more is paid for it", () => {
  const LAND = { id: "8383073:5578310", name: "Kingsway and Kean Street", place: "United Kingdom|London", rings: [[-13.29, -6712.84, -13.14, -6712.84, -13.14, -6712.69, -13.29, -6712.69, -13.29, -6712.84]], m2: 7475, floor: 38594, open: false, high: 11 };
  const rich = withMoney(fresh(), HIM, 1e10), bought = ok(buyPlot(rich, HIM, LAND, DAY)), begun = ok(buildOn(bought, plotsOf(bought)[0].id, { use: "homes", floors: 10 }, DAY)), done = withEverythingBuilt(begun, DAY);
  assert.ok(plotsOf(begun)[0].build); assert.equal(plotsOf(done)[0].build, null); assert.equal(plotsOf(done)[0].floors, 10); assert.equal(fortuneOf(done, HIM), fortuneOf(begun, HIM));
  assert.equal(withAllBuilt(done, DAY), done);
  // (Switched on, land is free and what he builds on it stands at once.)
  const free = ok(buyPlot(dev(), HIM, LAND, DAY)), up = ok(buildOn(free, plotsOf(free)[0].id, { use: "homes", floors: 10 }, DAY)); assert.equal(plotsOf(up)[0].floors, 10); assert.equal(plotsOf(up)[0].build, null); assert.equal(fortuneOf(up, HIM), 500);
});

test("the AI is told nothing of it", () => {
  assert.equal(spaceLine(dev(), DAY), spaceLine(fresh(), DAY));
});
