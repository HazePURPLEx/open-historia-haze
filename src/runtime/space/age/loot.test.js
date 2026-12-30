/*! Open Historia — what pirates leave behind: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { withFought } from "./bands.js";
import { battlesOf } from "./battles.js";
import { creditsOf } from "./credits.js";
import { sameDice } from "./galaxyShape.js";
import { goodBy } from "./goods.js";
import { gearOf } from "./gear.js";
import { holdOf, holdUsed } from "./hold.js";
import { bestKept, couldLeave, DROPS, dropsLoot, lootOf, lootSaid, lootWorth, roomForAll, withChosen, withShare, withTaken } from "./loot.js";
import { ageOf } from "./record.js";
import { withRule } from "../../rules/builtIn.js";

const DAY = "2060-01-01", HIM = "Zed Smith", when = { date: DAY, player: HIM };
const world = ({ rules, pilot = { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" }, ...age } = {}) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e9 } }, character: { settings: { fortuneStat: "fortune" }, builds: [], identities: [], businesses: [], movements: [] }, ventures: { ventures: [] }, schedule: { entries: [], plans: [] },
  ...(rules ? { builtInRules: rules } : {}), hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { on: DAY, pilot, ...age } },
});
const many = (of, n) => Array.from({ length: n }, of).flat();

test("every ship drops only what its row says, and the larger the ship the more it is worth", () => {
  const now = world(), dice = sameDice(3), worth = {};
  for (const [kind, row] of Object.entries(DROPS)) {
    const all = many(() => lootOf(now, kind, dice), 4000); worth[kind] = all.reduce((sum, one) => sum + lootWorth(one), 0) / 4000;
    for (const one of all) { if (one.kind === "goods") { assert.ok(row.goods.includes(one.key) && goodBy(one.key)); assert.ok(one.many >= row.loads[0] && one.many <= row.loads[1]); } if (one.kind === "money") assert.ok(one.credits >= row.money[0] - 10 && one.credits <= row.money[1] + 10); assert.ok(lootSaid(one)); }
  }
  assert.ok(worth.raider < worth.gunboat && worth.gunboat < worth.warship && worth.warship < worth.flagship, JSON.stringify(worth));
  assert.equal(lootOf(now, "turret", dice).length, 0); assert.equal(lootOf(now, "drone", dice).length, 0); assert.equal(lootOf(now, "flagship", dice).length, 3);
  const share = many(() => lootOf(now, "raider", dice), 4000).length / 4000; assert.ok(share > 0.31 && share < 0.39);
});

test("how much there is of it is a rule, and only pirates leave any", () => {
  const dice = sameDice(5), as = (n) => world({ rules: withRule({}, "b-loot", n) }); assert.equal(lootOf(as(""), "gunboat", dice).length, 0); assert.equal(lootOf(as("0"), "flagship", dice).length, 0); assert.ok(many(() => lootOf(as("10"), "gunboat", dice), 1000).length < 150);
  assert.equal(dropsLoot(world(), "other:pirates"), true); assert.equal(dropsLoot(world(), "you"), false); assert.equal(dropsLoot(world(), "country:France"), false);
});

test("what he takes is his: loads into the hold, money, a weapon into an empty place", () => {
  let now = world(); now = withTaken(now, { kind: "money", credits: 2000 }, when).world; assert.equal(creditsOf(now), 2000);
  const rail = withTaken(now, { kind: "gear", item: "rail", grade: "rare" }, when); now = rail.world; assert.equal(gearOf(now).length, 1); assert.deepEqual(ageOf(now).pilot.fitted.weapons, [rail.one.id]);
  const goods = withTaken(now, { kind: "goods", key: "medicine", many: 4 }, when); now = goods.world; assert.equal(goods.left, null); assert.equal(holdUsed(now), 4);
  // (An old save has no gear and no such loads, and loads as it was.)
  assert.equal(gearOf(JSON.parse(JSON.stringify(world()))).length, 0);
});

test("with a full hold he takes what fits, and chooses what to leave", () => {
  const job = { key: "food", many: 5, from: "earth", job: "job-1" }, now = world({ pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1", hold: [job, { key: "scrap", many: 12, from: "pirates" }] } }), thing = { kind: "goods", key: "curio", many: 6 };
  const some = withTaken(now, thing, when); assert.equal(some.took.many, 3); assert.equal(some.left.many, 3); assert.equal(roomForAll(now), 15); assert.deepEqual(couldLeave(now, thing).map(({ key }) => key), ["scrap", "curio"]);
  const kept = bestKept(now, thing); assert.equal(kept.new, 6); assert.equal(Object.values(kept).reduce((a, b) => a + b, 0), 15);
  const done = withChosen(now, thing, kept); assert.equal(done.left, null); assert.equal(holdUsed(done.world), 20); assert.equal(holdOf(done.world).find((one) => one.job).many, 5); assert.equal(holdOf(done.world).find(({ key }) => key === "scrap").many, 9);
  assert.ok(withChosen(now, thing, { ...kept, new: 6, [couldLeave(now, thing)[0].id]: 12 }).problem); const none = withChosen(now, thing, { ...Object.fromEntries(couldLeave(now, thing).map(({ id, many: n }) => [id, n])), new: 0 }); assert.equal(none.took, null); assert.equal(holdUsed(none.world), 17);
});

test("fleets that win without him bring a share home, and he has none of it where he was there", () => {
  const ours = { party: "you", name: "First Fleet", ships: { cruiser: 4 }, downed: {}, fled: 0 }, theirs = { party: "other:pirates", name: "Pirates", ships: { warship: 2, gunboat: 3 }, downed: { warship: 2, gunboat: 3 }, fled: 0 }, pirates = { since: DAY, warned: DAY, found: DAY, base: "yz-ceti" };
  const now = world({ pirates, fleets: [{ id: "fleet-1", name: "First Fleet", ships: { cruiser: 4 }, at: "moon" }] }), fight = { what: "raid", id: "pirates:raid", key: "pirates", kind: "raid", star: "yz-ceti", place: "moon", at: "YZ Ceti", fleets: ["fleet-1"], sides: [ours, theirs] }, result = { won: "you", how: "won", seconds: 1, sides: [ours, theirs], his: 0, hit: { hard: 0, where: [] } };
  const went = withFought(now, HIM, { fight, result }, DAY), [battle] = battlesOf(went.world); assert.ok(battle.share.credits > 0); assert.match(went.row.says, /They brought home [\d,]+ cr/); assert.equal(withFought(now, HIM, { fight, result }, DAY).battle.share.credits, battle.share.credits);
  assert.equal(withFought(now, HIM, { fight, result, ship: "own-1" }, DAY).battle.share, undefined); assert.ok(withFought(now, HIM, { fight, result: { ...result, how: "beaten" }, ship: "own-1" }, DAY).battle.share);
  const lots = withShare(now, { downed: { flagship: 40 } }, sameDice(1), DAY); assert.equal(lots.share.gear.length, 3); assert.equal(gearOf(lots.world).length, 3);
});
