import assert from "node:assert/strict";
import test from "node:test";
import { normalizeCharacter, withPropertyEdit } from "../../character.js";
import { withOwnChange } from "../../ownChange.js";
import { creditsOf } from "./credits.js";
import { homesOfThe, ownedHome, withCityHome, withCityHomeLived } from "./cityHomes.js";
import { ageOf, normalizeAge } from "./record.js";

const DAY = "2040-02-01", when = { date: DAY, round: 1 }, him = "Alex Carter";
const world = (credits, possessions = []) => ({ person: { name: him, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e7 } }, character: { settings: { fortuneStat: "fortune" }, possessions }, hisSpace: { on: DAY, age: { on: DAY, credits } } });
const saved = (one) => { const back = JSON.parse(JSON.stringify(one)); return { ...back, character: normalizeCharacter(back.character), hisSpace: { ...back.hisSpace, age: normalizeAge(back.hisSpace.age) } }; };

test("a home of theirs is paid for in credits and is a property of his, after save and load too", () => {
  for (const row of homesOfThe("liss")) {
    const start = world(row.price / 1000 + 7), got = withCityHome(start, him, { who: "liss", id: row.id }, when); assert.ok(!got.problem, got.problem); assert.equal(creditsOf(got.world), 7); assert.equal(got.world.person.values.fortune, 5e7, "the money of home stays"); assert.equal(ownedHome(start, "liss", row.id), null);
    const item = ownedHome(saved(got.world), "liss", row.id); assert.equal(item.name, row.name); assert.equal(item.category, "Properties"); assert.equal(item.value, row.price); assert.equal(item.boughtFor, row.price); assert.equal(item.location, row.where); assert.equal(item.homeKind, row.kind); assert.deepEqual(item.features, [...row.has]); assert.ok(!item.home && !item.owed && !item.upkeep);
    assert.ok(withCityHome(got.world, him, { who: "liss", id: row.id }, when).problem, "nobody buys it twice");
  }
});
test("who can't pay gets nothing, and what isn't sold there isn't sold", () => {
  const [row] = homesOfThe("liss"), poor = world(1), got = withCityHome(poor, him, { who: "liss", id: row.id }, when); assert.match(got.problem, /costs/); assert.equal(got.world, poor); assert.ok(withCityHome(world(1e6), him, { who: "liss", id: "none" }, when).problem);
});
test("its door knows him by whatever name he gives it, he can live there, and it is for sale again once it is gone from his sheet", () => {
  const [row] = homesOfThe("liss"), old = { id: "p1", name: row.name, category: "Properties", home: true }, own = withCityHome(world(row.price / 1000, [old]), him, { who: "liss", id: row.id }, when).world; assert.equal(ownedHome(own, "liss", row.id).name, `${row.name} 2`);
  const item = ownedHome(own, "liss", row.id), called = withOwnChange(own, (c) => withPropertyEdit(c, { ...item, name: "Our place" }, item)); assert.equal(ownedHome(called, "liss", row.id).name, "Our place");
  const lives = withCityHomeLived(called, "liss", row.id).world; assert.equal(ownedHome(lives, "liss", row.id).home, true); assert.equal(normalizeCharacter(lives.character).possessions.filter(({ home }) => home).length, 1);
  const gone = { ...lives, character: { ...lives.character, possessions: lives.character.possessions.filter(({ id }) => id !== item.id) } }; assert.equal(ownedHome(gone, "liss", row.id), null); assert.ok(ageOf(gone).homes); assert.ok(withCityHomeLived(gone, "liss", row.id).problem);
});
