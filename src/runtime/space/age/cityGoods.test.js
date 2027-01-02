import assert from "node:assert/strict";
import test from "node:test";
import { ARMOURY } from "../../shop.js";
import { takenRows } from "../../taking.js";
import { figureDressed } from "../../figureClothes.js";
import { armsSoldBy, clothOf, heardAt, menuOf, ownsArm, ownsCloth, withCityArm, withCityCloth, withMeal } from "./cityGoods.js";
import { creditsApart } from "../coins.js";
import { creditsOf, spaceHolds } from "./credits.js";

const DAY = "2040-02-01", when = { date: DAY, round: 1 }, him = "Alex Carter";
const world = (credits) => ({ person: { name: him, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e7 } }, character: { settings: { fortuneStat: "fortune" } }, hisSpace: { on: DAY, age: { on: DAY, credits, stations: ["moon", "mars", "jupiter"].map((place) => ({ id: `st-${place}`, name: place, size: "wheel", owner: "you", place, since: "2039-01-01", begun: "2038-01-01", open: true, people: 2000, parts: ["dock", "market"].map((kind) => ({ kind, since: "2039-01-01" })) })) } } });

test("their weapons cost what the armoury asks, and are among his things afterwards", () => {
  const all = armsSoldBy("liss"), start = world(100); assert.equal(all.length, 4); let now = start, spent = 0; for (const row of all) { assert.equal(row.price, ARMOURY.find(({ arm }) => arm === row.kind).price); assert.equal(ownsArm(now, him, row), 0); const got = withCityArm(now, him, { who: "liss", id: row.id }, when); assert.ok(!got.problem, got.problem); now = got.world; spent += row.price; assert.equal(ownsArm(now, him, row), 1); }
  assert.ok(Math.abs(spaceHolds(start, him) - spaceHolds(now, him) - spent) < 0.01); assert.equal(now.person.values.fortune, 5e7, "the money of home stays"); assert.ok(now.character.possessions.every(({ arm, armLook }) => arm && armLook)); assert.equal(ownsArm(withCityArm(now, him, { who: "liss", id: all[0].id }, when).world, him, all[0]), 2);
});
test("who can't pay gets nothing, and what isn't sold there isn't sold", () => {
  const poor = world(0), [cheap] = armsSoldBy("liss"), got = withCityArm(poor, him, { who: "liss", id: cheap.id }, when); assert.match(got.problem, /costs/); assert.equal(ownsArm(got.world, him, cheap), 0); assert.ok(withCityArm(world(9), him, { who: "liss", id: "no" }, when).problem); assert.ok(withMeal(poor, him, { who: "liss", id: "lily-feast" }, when).problem);
});
test("a meal is paid for, water is free, and a drink goes to his head", () => {
  const start = world(10), ate = withMeal(start, him, { who: "liss", id: "lily-feast" }, when).world; assert.ok(Math.abs(spaceHolds(start, him) - spaceHolds(ate, him) - 400) < 0.01); assert.equal(creditsOf(ate), 9); const free = withMeal(start, him, { who: "liss", id: "first-water" }, when); assert.equal(spaceHolds(free.world, him), spaceHolds(start, him)); assert.deepEqual(ate.character, start.character);
  assert.ok(menuOf("liss").some(({ drink }) => drink)); const had = takenRows(withMeal(start, him, { who: "liss", id: "moon-foam" }, when).world); assert.equal(had.length, 1); assert.equal(had[0].what, "drink"); assert.equal(takenRows(ate).length, 0);
});
test("what is said at the next table is of that day and stays the same all day", () => { const here = world(1), one = heardAt(here, "st-moon", DAY); assert.ok(one.length); assert.deepEqual(heardAt(here, "st-moon", DAY), one); for (const line of one) assert.match(line, /\.$/); });
test("a coat of theirs is paid for, is among his clothes, and is worn like any other", () => {
  const start = world(10), got = withCityCloth(start, him, { who: "liss", id: "coat-gold" }, when); assert.ok(!got.problem, got.problem); const row = clothOf("liss", "coat-gold"); assert.equal(row.name, "Golden harbour coat"); assert.equal(ownsCloth(got.world, him, row), 1); assert.equal(ownsCloth(got.world, him, clothOf("liss", "coat-deep")), 0); assert.ok(Math.abs(spaceHolds(start, him) - spaceHolds(got.world, him) - row.price) < 0.01);
  const [item] = got.world.character.possessions; assert.equal(item.category, "Wardrobe"); const { look } = figureDressed({ possessions: [{ ...item, wearing: true }] }); assert.equal(look.wear.over, "coat"); assert.equal(look.colours.over, "mustard");
  assert.equal(clothOf("liss", "coat"), null); assert.ok(withCityCloth(start, him, { who: "liss", id: "coat-none" }, when).problem); assert.ok(withCityCloth(world(0), him, { who: "liss", id: "hat-straw" }, when).problem);
});
test("where two sums differ by less than one sees, both are said to the thousandth", () => {
  assert.equal(creditsApart(105, 100), "0.105 cr"); assert.equal(creditsApart(100, 105), "0.1 cr"); assert.equal(creditsApart(100, 100), "0.1 cr"); assert.equal(creditsApart(1200, 900000), "1.2 cr");
});
test("nobody pays for one more than the game can keep", () => {
  const [row] = armsSoldBy("liss"), one = withCityArm(world(100), him, { who: "liss", id: row.id }, when).world, full = { ...one, character: { ...one.character, possessions: one.character.possessions.map((item) => ({ ...item, quantity: 1e6 })) } }, got = withCityArm(full, him, { who: "liss", id: row.id }, when); assert.match(got.problem, /as many/); assert.equal(spaceHolds(got.world, him), spaceHolds(full, him));
});
