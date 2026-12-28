/*! Open Historia — Dev mode: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf, normalizeCharacter } from "./character.js";
import { devModeAllowed, devModeOn, withDevMode } from "./devMode.js";
import { leftToFind, MONEY_MOST, withAllFound, withEverythingBuilt, withMoney } from "./devTools.js";
import { buyPlot, buildOn, plotsOf } from "./plots.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { withRule } from "./rules/builtIn.js";
import { withAllBuilt } from "./space/age/allBuilt.js";
import { isGone } from "./space/age/gone.js";
import { ageOf } from "./space/age/record.js";
import { spaceLine } from "./space/age/spaceLine.js";
import { roadFor, WEAPONS, weaponsAt, weaponsFor, weaponsIn, withAim, withFold, withWeapon, withWeaponSent, withWork } from "./space/age/weapons.js";
import { WORKS, worksFor, worksOf } from "./space/age/works.js";
import { landsOn } from "./space/age/lands.js";
import { normalizeSpace } from "./space/atWork.js";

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
  const rich = withMoney(dev(), HIM, 1e10), bought = ok(buyPlot(rich, HIM, LAND, DAY)), begun = ok(buildOn(bought, plotsOf(bought)[0].id, { use: "homes", floors: 10 }, DAY)), done = withEverythingBuilt(begun, DAY);
  assert.ok(plotsOf(begun)[0].build); assert.equal(plotsOf(done)[0].build, null); assert.equal(plotsOf(done)[0].floors, 10); assert.equal(fortuneOf(done, HIM), fortuneOf(begun, HIM));
  assert.equal(withAllBuilt(done, DAY), done);
});

test("the AI is told nothing of it", () => {
  assert.equal(spaceLine(dev(), DAY), spaceLine(fresh(), DAY));
});
