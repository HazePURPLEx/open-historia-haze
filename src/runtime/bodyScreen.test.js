// Run: node --test src/runtime/bodyScreen.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCharacter } from "./character.js";
import { LEFT_SIDE, PLACE_LABEL, RIGHT_SIDE, bagsOnHim, howHeIs, inBox, leftText, listFor, putAt, takeOut, takeWithHim, takeWord, whereText, withTakes } from "./bodyScreen.js";
import { PLACES, needsPlace } from "./belongings.js";
import { takeOne } from "./drugs.js";
import { amountOf } from "./taking.js";

const DAY = "2016-01-05";
const him = (possessions) => normalizeCharacter({ possessions });
const things = () => him([
  { id: "jumper", name: "Grey jumper", category: "Wardrobe", slot: "top", wearing: true },
  { id: "coat", name: "Dark wool coat", category: "Wardrobe", slot: "coat" },
  { id: "suit", name: "Navy suit", category: "Wardrobe", slot: "suit" },
  { id: "jeans", name: "Dark jeans", category: "Wardrobe", slot: "legs", wearing: true },
  { id: "pack", name: "Backpack", category: "Gear", slot: "back", place: "back", wearing: true, holds: true },
  { id: "pouch", name: "Pouch", category: "Gear", holds: true },
  { id: "holster", name: "Shoulder holster", category: "Gear", slot: "holster", wearing: true, holds: true },
  { id: "gun", name: "Pistol", category: "Weapons" },
  { id: "phone", name: "Phone", category: "Gear", carried: true },
  { id: "whisky", name: "Bottle of whisky", category: "Other", inside: "pack", takes: "drink", unit: "glasses", per: 20, left: 5 },
  { id: "ring", name: "The First Ring", category: "Other", wearing: true },
  { id: "house", name: "A house", category: "Properties" },
]);
const one = (c, id) => c.possessions.find((item) => item.id === id);

test("every place of his body has one box, and only one", () => {
  assert.deepEqual([...RIGHT_SIDE, ...LEFT_SIDE, "pockets", "scent"].sort(), [...PLACES].sort());
  assert.ok(PLACES.every((place) => PLACE_LABEL[place]));
});

test("what is dropped on a place is there, and goes there from now on only if it had no place of its own", () => {
  let c = things();
  c = putAt(c, "ring", "fingers", { date: DAY });
  assert.equal(one(c, "ring").slot, "fingers");
  assert.equal(needsPlace(one(c, "ring")), false);
  c = putAt(c, "coat", "back", { date: DAY });
  assert.deepEqual([one(c, "coat").slot, one(c, "coat").place, one(c, "pack").wearing], ["coat", "back", false]);
  c = putAt(c, "phone", "right-hand");
  assert.equal(whereText(one(c, "phone"), c.possessions), "in your right hand");
  assert.equal(putAt(c, "house", "back"), c);
});

test("taken with him from its card, a thing goes in the bag he has on, and else on him as it always did", () => {
  const c = things(), packed = normalizeCharacter(takeWithHim(c, "gun", { date: DAY }));
  assert.deepEqual([one(packed, "gun").inside, one(packed, "gun").carried, whereText(one(packed, "gun"), packed.possessions)], ["pack", true, "in your Backpack"]);
  assert.equal(one(normalizeCharacter(takeWithHim(c, "pouch", { date: DAY })), "pouch").inside, "pack");
  // The bag at home, or only in his hand, or a holster: as before.
  for (const bag of [putAt(c, "pack", "home"), putAt(c, "pack", "left-hand"), him(c.possessions.filter((item) => item.id !== "pack"))]) {
    assert.deepEqual(takeWithHim(bag, "gun", { date: DAY }), putAt(bag, "gun", "pockets", { date: DAY }));
  }
  assert.equal(takeWithHim(c, "house"), c);
});

test("a suit dropped on his top or his legs is on both, over the jumper", () => {
  const c = putAt(things(), "suit", "legs", { date: DAY });
  assert.equal(one(c, "jumper").wearing, true);
  assert.equal(one(c, "jeans").wearing, false);
  assert.deepEqual(inBox(c.possessions, "top").map((item) => item.id), ["jumper", "suit"]);
  assert.deepEqual(inBox(c.possessions, "legs").map((item) => item.id), ["suit"]);
});

test("each bag opens, a holster by its own box, and a bag is never put in itself", () => {
  let c = putAt(putAt(things(), "gun", "bag:holster"), "pouch", "bag:pack");
  assert.deepEqual(bagsOnHim(c.possessions).map((item) => item.id), ["pack", "pouch"]);
  assert.deepEqual(inBox(c.possessions, "bag:holster").map((item) => item.id), ["gun"]);
  assert.equal(whereText(one(c, "gun"), c.possessions), "in your Shoulder holster");
  const list = listFor(c.possessions, "bag:pouch"), all = [...list.here, ...list.near, ...list.home].map((item) => item.id);
  assert.ok(!all.includes("pack") && !all.includes("pouch") && !all.includes("house"));
  assert.equal(putAt(c, "pack", "bag:pouch"), c);
  c = takeOut(c, "whisky");
  assert.deepEqual([one(c, "whisky").place, one(c, "whisky").inside], ["pockets", undefined]);
  // From a bag that is at home, it stays at home.
  c = takeOut(putAt(c, "pack", "home"), "pouch");
  assert.deepEqual([one(c, "pouch").carried, one(c, "pouch").inside], [undefined, undefined]);
});

test("a place lists what he owns for it, and a pocket what is with him; nothing is listed twice", () => {
  const { possessions } = things();
  assert.deepEqual(listFor(possessions, "coat").near.map((item) => item.id), ["coat"]);
  assert.deepEqual(listFor(possessions, "pockets"), { here: [possessions.find((item) => item.id === "phone")], near: possessions.filter((item) => item.id === "whisky"), home: possessions.filter((item) => !["phone", "whisky", "house"].includes(item.id)) });
});

test("one glass from the bottle, told once, and he is as he has drunk", () => {
  let world = { character: things() };
  assert.equal(takeWord(one(world.character, "whisky")), "Have a glass");
  assert.equal(leftText(one(world.character, "whisky")), "5 glasses left");
  assert.equal(takeWord(one(world.character, "phone")), "");
  assert.deepEqual(howHeIs(world, DAY), { clear: true, text: "Clear-headed" });
  for (let n = 0; n < 3; n += 1) world = takeOne(world, "whisky", DAY).world;
  assert.equal(leftText(one(world.character, "whisky")), "2 glasses left");
  assert.equal(amountOf(world, "", "drink", DAY), 3);
  assert.deepEqual(howHeIs(world, DAY), { clear: false, text: "Tipsy" });
  for (let n = 0; n < 2; n += 1) world = takeOne(world, "whisky", DAY).world;
  assert.equal(one(world.character, "whisky"), undefined);
  assert.match(takeOne(world, "whisky", DAY).problem, /haven't got/);
  assert.match(takeOne(world, "phone", DAY).problem, /haven't got/);
});

test("he says himself that a thing is to drink or to smoke, and can take it back", () => {
  let c = normalizeCharacter(withTakes(things(), "phone", "smoke", 20));
  assert.deepEqual([takeWord(one(c, "phone")), leftText(one(c, "phone"))], ["Smoke one", "20 smokes left"]);
  c = normalizeCharacter(withTakes(c, "phone", "", 1));
  assert.deepEqual([takeWord(one(c, "phone")), one(c, "phone").per], ["", undefined]);
});
test("what he takes in his hand changes places with what was in it, and nothing goes home by itself", () => {
  const all = [{ id: "pack", name: "Backpack", slot: "back", wearing: true, holds: true }, { id: "one", name: "Rifle" }, { id: "two", name: "Shotgun" }, { id: "three", name: "Lamp" }], c = putAt(putAt(putAt(normalizeCharacter({ possessions: all }), "one", "right-hand"), "two", "bag:pack"), "three", "pockets"), it = (from, id) => from.possessions.find((item) => item.id === id);
  const swapped = putAt(c, "two", "right-hand"); assert.equal(it(swapped, "two").place, "right-hand"); assert.equal(it(swapped, "one").inside, "pack"); assert.ok(it(swapped, "one").carried);
  const lamp = putAt(c, "three", "right-hand"); assert.equal(it(lamp, "one").place, "pockets"); assert.ok(it(lamp, "one").carried); assert.equal(it(putAt(c, "one", "right-hand"), "one").place, "right-hand");
});
