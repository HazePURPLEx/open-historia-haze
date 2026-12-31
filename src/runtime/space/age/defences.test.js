/*! Open Historia — tests of how a people guards its home world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/defences.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { addGameDays } from "../../gameDates.js";
import { SPACE_DEFENCES } from "../../rules/numbers.js";
import { attackOf, brokenOf, defenceAt, defenceRules, watchRules, warshipsOf, withAnswerPaid, withDefended, withHeld, withSlipped } from "./defences.js";
import { spaceHolds } from "./credits.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { homeOf } from "./homes.js";
import { priceFor } from "./law.js";
import { moodOf, withKnown } from "./others.js";
import { YOU } from "./parties.js";
import { ageOf } from "./record.js";
import { pricesOn, withPricePaid, withPriceSet } from "./wanted.js";

const ME = "Somebody", DAY = "2190-03-04", HOME = homeOf("liss"), LISS = "other:liss", when = { date: DAY };
const world = (credits = 1e8, builtInRules = {}) => withKnown({ builtInRules, person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5 } }, character: { settings: { fortuneStat: "fortune" }, name: "Somebody", possessions: [] }, hisSpace: { age: { credits: credits / 1000 } } }, "liss", "met", "2189-01-01");
const near = Array.from({ length: 28 }, (_, n) => (n * 5) % 28), attack = (now, date = DAY) => attackOf(now, defenceAt(now, HOME, date), { place: HOME, date, cannons: near, seas: [0, 1, 2, 3, 4, 5] });
const over = (fight, won, downed = {}, more = {}) => ({ won: won ? YOU : LISS, how: won ? "won" : "beaten", seconds: 60, his: 1, hit: { hard: 0, where: [] }, sides: [{ party: YOU, name: "", ships: {}, downed: {}, fled: 0 }, { party: LISS, name: "The Liss", ships: fight.sides[1].ships, downed, fled: 0 }], ...more });

test("a stranger or a friend: nobody wants anything of him", () => { const at = defenceAt(world(), HOME, DAY); assert.equal(at.price, 0); assert.equal(at.war, false); assert.equal(at.open, true); assert.equal(at.fleets, 6); assert.equal(defenceAt(world(), "mars", DAY), null); });
test("switched off, nobody guards anything", () => assert.equal(defenceAt(world(1e8, { "d-on": "" }), HOME, DAY), null));
test("a shot: he is brought in and pays, or gets away and it is on his head", () => {
  const has = spaceHolds(world(), ME);
  const held = withHeld(world(4e4), ME, "liss", "shot", when); assert.equal(held.paid, 4e4); assert.equal(held.owed, 6e4); assert.equal(pricesOn(held.world, DAY)[0].pays.money, 6e4);
  const away = withSlipped(world(), "liss", "shot", when); assert.equal(spaceHolds(away.world, ME), has); assert.equal(pricesOn(away.world, DAY)[0].pays.money, 1e5);
});
test("wanted: he pays what is on his head", () => { const has = spaceHolds(world(), ME), paid = withAnswerPaid(withPriceSet(world(), LISS, "crime", DAY, { sum: 5e5 }).world, ME, "liss", when); assert.equal(paid.paid, 5e5); assert.equal(spaceHolds(paid.world, ME), has - 5e5); assert.equal(pricesOn(paid.world, DAY).length, 0); assert.ok(withAnswerPaid(withPriceSet(world(10), LISS, "crime", DAY, { sum: 5e5 }).world, ME, "liss", when).problem); });
test("wanted: held he pays the price as far as he can, and away it stays as it was", () => {
  const was = withPriceSet(world(3e5), LISS, "crime", DAY, { sum: 5e5 }).world, held = withHeld(was, ME, "liss", "wanted", when); assert.equal(held.paid, 3e5); assert.equal(pricesOn(held.world, DAY)[0].pays.money, 2e5);
  assert.equal(withSlipped(was, "liss", "wanted", when).world, was); const rich = withHeld(withPriceSet(world(), LISS, "crime", DAY, { sum: 5e5 }).world, ME, "liss", "wanted", when); assert.equal(pricesOn(rich.world, DAY).length, 0);
});
test("an attack: four cannons, the shield and one fleet of ships they have", () => {
  const fight = attack(world()); assert.equal(fight.step, 3); assert.deepEqual(fight.sides[1].ships, { flagship: 1, warship: 4, fighter: 10, cannon: 4 }); assert.deepEqual(fight.defends, { cannons: [0, 5, 10, 15], seas: [], shield: 12000, fleets: 1 });
});
test("a second attack before that is paid is a war, with all they have, and paying ends it", () => {
  const first = attack(world(1e9)), one = withDefended(world(1e9), ME, { fight: first, result: { how: "away" } }, DAY); assert.equal(priceFor(one.world, LISS, DAY) > 0 || Boolean(priceFor(one.world, LISS, DAY)), true); assert.equal(defenceAt(one.world, HOME, DAY).war, false);
  const second = attack(one.world); assert.equal(second.step, 4); assert.deepEqual(second.sides[1].ships, { flagship: 3, warship: 12, fighter: 30, cannon: 8, sea: 6 });
  const two = withDefended(one.world, ME, { fight: second, result: { how: "away" } }, DAY), at = defenceAt(two.world, HOME, DAY); assert.equal(at.war, true); assert.equal(at.open, false); assert.equal(at.price, 3e7);
  const more = withPriceSet(two.world, LISS, "crime", DAY, { sum: 5 }).world; assert.equal(defenceAt(more, HOME, DAY).war, true, "a crime in the middle of a war doesn't end it");
  const paid = withPricePaid(two.world, ME, LISS, when).world; assert.equal(defenceAt(paid, HOME, DAY).war, false); assert.equal(attack(paid).step, 3);
});
test("what he shot down is gone: their real warships are fewer, and with too few left fewer fleets come", () => {
  const was = world(1e9), had = warshipsOf(was, "liss", DAY), fight = attack(was), { world: next, won } = withDefended(was, ME, { fight, result: over(fight, true, { flagship: 1, warship: 3, fighter: 7, cannon: 1 }), ship: "" }, DAY); assert.equal(won, true); assert.equal(warshipsOf(next, "liss", DAY), had - 4);
  let now = next; for (let k = 0; k < 40 && warshipsOf(now, "liss", DAY) >= 10; k += 1) { const it = attack(now); now = withDefended(now, ME, { fight: it, result: over(it, true, { flagship: it.sides[1].ships.flagship, warship: it.sides[1].ships.warship }) }, DAY).world; }
  assert.ok(warshipsOf(now, "liss", DAY) < 10); assert.ok(attack(now).defends.fleets <= 1); assert.ok(defenceAt(now, HOME, DAY).fleets < 6);
});
test("what he broke stays broken for 60 days: that cannon isn't there, the way down is open, and then all is whole", () => {
  const was = world(1e9), fight = attack(was), one = withDefended(was, ME, { fight, result: over(fight, true, { cannon: 2 }, { broken: [{ what: "cannon", n: 0 }, { what: "cannon", n: 5 }, { what: "shield" }] }) }, DAY).world;
  assert.deepEqual(brokenOf(one, "liss", DAY), { cannon: [0, 5], sea: [], shield: true }); const next = attack(one); assert.deepEqual(next.defends.cannons.slice(0, 2), [10, 15]); assert.equal(next.defends.shield, 0);
  const day = addGameDays(DAY, 59), after = addGameDays(DAY, 60); assert.equal(brokenOf(one, "liss", day).cannon.length, 2); assert.deepEqual(brokenOf(one, "liss", after), { cannon: [], sea: [], shield: false });
});
test("they think worse of him for an attack, and it is told", () => { const was = world(), { world: next, row } = withDefended(was, ME, { fight: attack(was), result: { how: "away" } }, DAY); assert.ok(moodOf(next, "liss", addGameDays(DAY, 1)).mood < moodOf(was, "liss", addGameDays(DAY, 1)).mood); assert.match(row.says, /You attacked the Liss at their home world and got away/); assert.ok(ageOf(next).told.some((one) => one.says === row.says)); });
test("no AI is told a word of it", () => {
  const was = world(), sheet = (its) => sheetOf(its, ME, DAY), one = withDefended(was, ME, { fight: attack(was), result: { how: "away" } }, DAY).world, two = withDefended(one, ME, { fight: attack(one), result: { how: "away" } }, DAY).world, slipped = withSlipped(was, "liss", "shot", when).world;
  for (const its of [one, two, slipped]) { assert.ok(ageOf(its).told.length > ageOf(was).told.length); assert.equal(sheet(its), sheet(was)); }
  const held = withHeld(was, ME, "liss", "shot", when).world; assert.ok(ageOf(held).told.length); assert.ok(!/Lately|patrol/.test(sheet(held)));
});
test("every number is on the page and does something", () => {
  const read = JSON.stringify([watchRules(world()), defenceRules(world()), attack(world())]); assert.ok(read.length > 100); assert.equal(new Set(SPACE_DEFENCES.map(({ id }) => id)).size, SPACE_DEFENCES.length);
  const off = world(1e9, { "d-cannons": "", "d-fleets": "2", "d-large": "1", "d-small": "", "d-shield": "" }), fight = attack(off); assert.deepEqual(fight.sides[1].ships, { flagship: 2, warship: 2 }); assert.equal(fight.defends.shield, 0);
});
