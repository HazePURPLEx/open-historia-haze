// Run: node --test src/runtime/bodyScreen.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCharacter } from "./character.js";
import { LEFT_SIDE, PLACE_LABEL, RIGHT_SIDE, bagsOnHim, howHeIs, inBox, leftText, listFor, putAt, takeOut, takeWord, whereText, withTakes } from "./bodyScreen.js";
import { PLACES, needsPlace } from "./belongings.js";
import { takeOne } from "./drugs.js";
import { amountOf } from "./taking.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";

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

test("what he did on the page is told in the history, and its Undo gives the glass and the place back", () => {
  const before = { character: things() }, note = { source: "You (Your page)", date: DAY, round: 1, player: "Him" };
  const drunk = withRecordChange(before, takeFrom(before, "whisky", DAY).world, note), moved = withRecordChange(drunk, { ...drunk, character: putAt(normalizeCharacter(drunk.character), "whisky", "left-hand") }, note);
  assert.equal(moved.recordChanges.length, 2);
  assert.ok(moved.recordChanges.every((entry) => entry.notes.length && entry.undoable), JSON.stringify(moved.recordChanges.map((entry) => entry.notes)));
  const back = undoRecordChange(moved, moved.recordChanges[0].id), world = back.world || back;
  const bottle = one(normalizeCharacter(world.character), "whisky");
  assert.deepEqual([bottle.left, bottle.inside, bottle.place], [5, "pack", undefined]);
  assert.equal(amountOf(world, "", "drink", DAY), 0);
});
