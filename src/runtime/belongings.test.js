// What he wears, what is on him, what is at home, and his outfits (HazePURPLEx, 2026-12-16).
import test from "node:test";
import assert from "node:assert/strict";
import { isWearingOutfit, needsPlace, placesTaken, seenHeld, stateOf, thingsIn, withItemInside, withItemState, withOutfitOn, withOutfitSaved, withSlot } from "./belongings.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { advisorCharacterBlock, applyCharacterOps, characterSheetText, onHimTold, normalizeCharacter, presenceCharacterBlock, readCharacterLines, withCharacterRecord } from "./character.js";
import { advisorScheduleBlock, fileScheduleReply, normalizeSchedule, plansWithBlock, whereaboutsBlock } from "./schedule.js";

const DAY = "2016-02-06";
const item = (name, category, rest = {}) => ({ id: name.toLowerCase().replace(/\W+/g, "-"), name, category, ...rest });
// His save's, as it was kept before this: one tick for all of it.
const SHEET = { possessions: [
  item("The First Ring", "Artifacts", { wearing: true }), item("Mobile phone", "Gear", { wearing: true }), item("Bank card", "Documents", { wearing: true }),
  item("Oud Wood", "Other", { wearing: true }), item("White shirt", "Wardrobe", { wearing: true }), item("Blue shirt", "Wardrobe"),
  item("Black shoes", "Wardrobe", { wearing: true, slot: "shoes" }), item("Trainers", "Wardrobe", { slot: "shoes" }), item("Navy suit", "Wardrobe", { slot: "suit" }),
  item("Wool trousers", "Wardrobe", { wearing: true, slot: "bottoms" }), item("Passport", "Documents"), item("Flat", "Properties", { carried: true }),
] };
const sheet = () => normalizeCharacter(SHEET);
const at = (c, name) => c.possessions.find((entry) => entry.name === name);
const file = (c, reply, date = DAY) => applyCharacterOps(c, readCharacterLines(reply), { date });

test("an old sheet's phone and card are on him, not worn, and people are told only what shows", () => {
  const c = sheet();
  assert.deepEqual(["The First Ring", "Mobile phone", "Bank card", "White shirt", "Blue shirt", "Flat"].map((name) => stateOf(at(c, name))), ["worn", "carried", "carried", "worn", "away", "away"]);
  const seen = presenceCharacterBlock(c, { player: "Zandar" });
  assert.match(seen, /Wearing: White shirt, Black shoes, Wool trousers/);
  assert.doesNotMatch(seen, /Ring|phone|card|Oud|Passport/);
  assert.match(presenceCharacterBlock(withSlot(c, "oud-wood", "scent")), /Scent, noticed only up close: Oud Wood/);
  assert.deepEqual(normalizeCharacter(c), c, "read again, it stands");
});

test("what goes on takes the place of what was there, and the day each came off is kept", () => {
  const c = withItemState(sheet(), "navy-suit", "worn", { date: DAY });
  assert.equal(stateOf(at(c, "Wool trousers")), "away");
  assert.equal(at(c, "Wool trousers").lastWorn, DAY);
  assert.equal(stateOf(at(c, "White shirt")), "worn");
  assert.equal(stateOf(at(withItemState(c, "trainers", "worn"), "Black shoes")), "away");
});

test("the Advisor dresses him, hands him things and leaves them, and a gift remembers who gave it", () => {
  const first = file(sheet(), "[CHARACTER] item wear | name: Trainers\n[CHARACTER] item carry | name: Passport\n[CHARACTER] item leave | name: Mobile phone | at: the office\n[CHARACTER] item add | name: Silver watch | category: Wardrobe | slot: accessories | from: Clemency Ashworth | wearing: yes");
  const c = first.character;
  assert.equal(stateOf(at(c, "Black shoes")), "away");
  assert.equal(stateOf(at(c, "Passport")), "carried");
  assert.deepEqual([stateOf(at(c, "Mobile phone")), at(c, "Mobile phone").location], ["away", "the office"]);
  assert.deepEqual([at(c, "Silver watch").slot, at(c, "Silver watch").from, at(c, "Silver watch").got], ["accessory", "Clemency Ashworth", DAY]);
  assert.deepEqual(first.notes.filter((note) => /with him|left/.test(note)), ["Passport: with him now", "Mobile phone: left at the office"]);
  assert.match(presenceCharacterBlock(c, { to: "Clemency Ashworth" }), /Silver watch \(you gave him this\)/);
  assert.doesNotMatch(presenceCharacterBlock(c, { to: "Nell Draycott" }), /gave him/);
  assert.match(advisorCharacterBlock(c), /Silver watch \(wearing\) \(from Clemency Ashworth, 2016-02-06\)/);
  assert.match(characterSheetText(c, { secrets: true }), /Mobile phone @ the office/);
  assert.match(characterSheetText(c, { secrets: true }), /With him are only the things marked/);
  assert.equal(at(file(c, "[CHARACTER] item leave | name: Passport").character, "Passport").location, "");
  assert.equal(file(sheet(), "[CHARACTER] item carry | name: Golden gun").character.possessions.length, 12, "nothing is made by carrying it");
});

test("of two beanies he wears one, and that is what the Advisor is told (report 162)", () => {
  const c = file(sheet(), "[CHARACTER] item add | name: Beanie | category: Wardrobe | slot: head | quantity: 2 | wearing: yes\n[CHARACTER] item add | name: Flat cap | category: Wardrobe | slot: head | quantity: 1").character;
  assert.ok(onHimTold(c).includes("2× Beanie (wearing one, head)"), onHimTold(c).join("; "));
  assert.match(characterSheetText(c, { secrets: true }), /2× Beanie \(wearing one, head\)/);
  assert.match(advisorCharacterBlock(file(c, "[CHARACTER] item unwear | name: Beanie\n[CHARACTER] item wear | name: Flat cap").character), /2× Beanie \(last worn [^)]*\); Flat cap \(wearing, head\)/);
});

test("an outfit is what he had on, put on whole, and leaves the Ring where it is", () => {
  let c = withOutfitSaved(sheet(), "Work");
  c = withItemState(withItemState(c, "navy-suit", "worn"), "trainers", "worn");
  c = normalizeCharacter(withOutfitSaved(c, "Date night"));
  assert.deepEqual(c.outfits.map((outfit) => outfit.name), ["Work", "Date night"]);
  const back = withOutfitOn(c, "work", { date: DAY });
  assert.deepEqual(back.possessions.filter((entry) => entry.wearing).map((entry) => entry.name), ["The First Ring", "Oud Wood", "White shirt", "Black shoes", "Wool trousers"]);
  const told = file(back, "[CHARACTER] outfit wear | name: Date night");
  assert.equal(stateOf(at(told.character, "Navy suit")), "worn");
  assert.deepEqual(told.notes, ["changed into his Date night outfit"]);
  assert.match(file(back, "[CHARACTER] outfit wear | name: Tuxedo").notes[0], /not one of his outfits/);
  assert.match(advisorCharacterBlock(c), /Outfits he has saved: Work \(.*White shirt.*\); Date night \(/);
  assert.equal(normalizeCharacter({ ...c, possessions: c.possessions.filter((entry) => entry.category !== "Wardrobe") }).outfits, undefined, "an outfit with nothing left is gone");
});

test("a plan names what he wears to it: his Advisor is told, the person he meets is not", () => {
  const { world } = fileScheduleReply({ schedule: normalizeSchedule({}) }, "[SCHEDULE] plan add | date: 2016-02-09 | time: 8pm | what: Dinner | with: Clemency Ashworth | where: Lokal | outfit: Date night", { date: DAY });
  assert.equal(world.schedule.plans[0].outfit, "Date night");
  assert.match(advisorScheduleBlock(world, DAY), /Dinner.*dressed in his "Date night" outfit/);
  assert.doesNotMatch(`${whereaboutsBlock(world, "2016-02-09")}${plansWithBlock(world, "Clemency Ashworth", DAY)}`, /dressed/);
});

// --- The places on his body (HazePURPLEx, 2026-12-25) ------------------------------------------------------------------------------
const KIT = () => normalizeCharacter({ possessions: [
  item("White shirt", "Wardrobe", { slot: "top", wearing: true }), item("Jeans", "Wardrobe", { slot: "bottoms", wearing: true }), item("Navy suit", "Wardrobe", { slot: "suit" }), item("Black shoes", "Wardrobe", { slot: "shoes", wearing: true }),
  item("Wool coat", "Wardrobe", { slot: "coat" }), item("Backpack", "Gear", { slot: "back", wearing: true, holds: true }), item("Pouch", "Gear", { holds: true }), item("Shoulder holster", "Gear", { slot: "holster", wearing: true }), item("Pistol", "Weapons"),
  item("Laptop", "Gear"), item("Gold ring", "Wardrobe", { slot: "fingers" }), item("Silver ring", "Wardrobe", { slot: "fingers" }), item("Steel watch", "Wardrobe", { slot: "accessory", wearing: true }), item("Sunglasses", "Wardrobe", { slot: "accessories" }), item("Secret vest", "Wardrobe", { slot: "under", secret: true, wearing: true }),
] });
const on = (c) => c.possessions.filter((entry) => entry.wearing).map((entry) => entry.name);

test("an old save opens with everything still on him, each in the place its old one says and nothing guessed", () => {
  const c = sheet(), places = Object.fromEntries(c.possessions.filter((entry) => entry.place).map((entry) => [entry.name, entry.place]));
  assert.deepEqual(places, { "The First Ring": "on", "Mobile phone": "pockets", "Bank card": "pockets", "Oud Wood": "on", "White shirt": "on", "Black shoes": "feet", "Wool trousers": "legs" });
  const k = KIT(); assert.equal(at(k, "Steel watch").place, "on"); assert.equal(at(k, "Steel watch").slot, "accessory"); assert.equal(needsPlace(at(k, "Steel watch")), true); assert.equal(needsPlace(at(k, "Sunglasses")), true); assert.equal(needsPlace(at(k, "Jeans")), false);
  const sorted = withSlot(k, "steel-watch", "left-wrist"); assert.deepEqual([at(sorted, "Steel watch").place, at(sorted, "Steel watch").wearing, needsPlace(at(sorted, "Steel watch"))], ["left-wrist", true, false]);
  assert.deepEqual(normalizeCharacter(sorted), sorted); assert.deepEqual(normalizeCharacter(JSON.parse(JSON.stringify(k))), k);
});
test("a suit goes over the shirt and takes the trousers off, and trousers take off the suit", () => {
  const suited = withItemState(KIT(), "navy-suit", "worn"); assert.equal(stateOf(at(suited, "White shirt")), "worn"); assert.equal(stateOf(at(suited, "Jeans")), "away"); assert.deepEqual(placesTaken(at(suited, "Navy suit")), ["top", "legs"]);
  assert.equal(stateOf(at(withItemState(suited, "jeans", "worn"), "Navy suit")), "away");
});
test("rings lie beside one another; a hand holds one thing, and the other goes home; gloves or not", () => {
  const rings = withItemState(withItemState(KIT(), "gold-ring", "worn"), "silver-ring", "worn"); assert.ok(on(rings).includes("Gold ring") && on(rings).includes("Silver ring"));
  const gun = withItemState(KIT(), "pistol", "carried", { place: "right hand" }), both = withItemState(gun, "laptop", "carried", { place: "left-hand" });
  assert.deepEqual([at(both, "Pistol").place, at(both, "Laptop").place, at(both, "Pistol").wearing, at(both, "Pistol").carried], ["right-hand", "left-hand", false, true]);
  const swapped = withItemState(both, "laptop", "carried", { place: "right-hand" }); assert.equal(stateOf(at(swapped, "Pistol")), "away"); assert.equal(at(swapped, "Laptop").place, "right-hand");
  assert.deepEqual(seenHeld(both.possessions).map((entry) => entry.name), ["Pistol", "Laptop"]);
});
test("what is in a bag goes where the bag goes, and a bag is never in itself", () => {
  let c = withItemInside(withItemInside(KIT(), "laptop", "pouch"), "pouch", "backpack"); assert.deepEqual([at(c, "Laptop").carried, at(c, "Laptop").place, at(c, "Pouch").carried], [true, undefined, true]);
  assert.equal(withItemInside(c, "backpack", "pouch"), c); assert.equal(withItemInside(c, "pouch", "pouch"), c); assert.deepEqual(thingsIn(c.possessions, at(c, "Backpack")).map((entry) => entry.name), ["Pouch"]);
  c = normalizeCharacter(withItemState(c, "backpack", "away", { where: "the office" })); assert.deepEqual(["Backpack", "Pouch", "Laptop"].map((name) => [stateOf(at(c, name)), at(c, name).location]), Array(3).fill(["away", "the office"]));
  c = withItemState(c, "backpack", "worn"); assert.equal(stateOf(at(c, "Laptop")), "carried");
  const out = withItemState(c, "laptop", "carried"); assert.deepEqual([at(out, "Laptop").inside, at(out, "Laptop").place], [undefined, "pockets"]);
  const sold = normalizeCharacter({ ...c, possessions: c.possessions.filter((entry) => entry.name !== "Backpack") }); assert.deepEqual([at(sold, "Pouch").place, at(sold, "Pouch").inside, stateOf(at(sold, "Laptop"))], ["pockets", undefined, "carried"], "nothing in it is lost with it");
  const loop = normalizeCharacter({ possessions: [item("A", "Gear", { holds: true, inside: "b" }), item("B", "Gear", { holds: true, inside: "a" })] }); assert.deepEqual(loop.possessions.map((entry) => entry.inside), [undefined, undefined]);
});
test("a change of outfit changes clothes and nothing else: the bag, the holster, what is in them and in his hands stay", () => {
  let c = withItemInside(KIT(), "pistol", "shoulder-holster"); c = withItemState(withItemInside(c, "laptop", "backpack"), "sunglasses", "carried", { place: "left-hand" }); c = normalizeCharacter(withOutfitSaved(c, "Day"));
  assert.deepEqual(c.outfits[0].items, ["white-shirt", "jeans", "black-shoes", "steel-watch"]);
  c = normalizeCharacter(withOutfitSaved(withItemState(withItemState(c, "navy-suit", "worn"), "wool-coat", "worn"), "Night")); c = withOutfitOn(c, "Day");
  assert.deepEqual(on(c), ["White shirt", "Jeans", "Black shoes", "Backpack", "Shoulder holster", "Steel watch", "Secret vest"]); assert.deepEqual(["Pistol", "Laptop", "Sunglasses"].map((name) => stateOf(at(c, name))), ["carried", "carried", "carried"]); assert.equal(isWearingOutfit(c, c.outfits[0]), true);
});
test("people see what shows: no holster under a coat, nothing hidden, in a pocket or in a bag", () => {
  const c = withItemInside(KIT(), "pistol", "shoulder-holster"), bare = presenceCharacterBlock(c); assert.match(bare, /Shoulder holster/); assert.doesNotMatch(bare, /Pistol|vest/);
  assert.doesNotMatch(presenceCharacterBlock(withItemState(c, "wool-coat", "worn")), /holster/);
});
test("a thing said to go somewhere else is there, and an Undo gives back its place and what it was in", () => {
  const moved = file(KIT(), "[CHARACTER] item update | name: Steel watch | slot: right-wrist").character; assert.equal(at(moved, "Steel watch").place, "right-wrist");
  assert.equal(at(withCharacterRecord(KIT(), "possessions", { ...at(KIT(), "Steel watch"), slot: "left-wrist" }), "Steel watch").place, "left-wrist");
  const before = { character: withItemInside(KIT(), "laptop", "backpack"), recordChanges: [] }, after = { ...before, character: withItemState(before.character, "laptop", "carried", { place: "right-hand" }) };
  const kept = withRecordChange(before, after, { id: "one", date: DAY, player: "p" }), { world, blocked } = undoRecordChange(kept, "one"); assert.equal(blocked, ""); assert.deepEqual([at(world.character, "Laptop").inside, at(world.character, "Laptop").place], ["backpack", undefined]);
  const worn = withRecordChange({ character: KIT(), recordChanges: [] }, { character: withItemState(KIT(), "wool-coat", "worn"), recordChanges: [] }, { id: "two", date: DAY, player: "p" }); assert.deepEqual(worn.recordChanges[0].notes, ["Now wearing: Wool coat"]);
});
test("a car, a home, a coat and a phone are still his when he uses them; a bottle and one of a stack are gone (B-467)", () => {
  const start = () => normalizeCharacter({ builds: [{ name: "Atlas Mark 1", size: "robot", status: "ready", worker: true, count: 3 }], possessions: [{ name: "Jaguar", category: "Vehicles" }, { name: "Vans", category: "Vehicles", quantity: 3 }, { name: "Flat in Hackney", category: "Properties" }, { name: "Wool coat", category: "Wardrobe" }, { name: "Mum's photo", category: "Other" }, { name: "Atlas Mark 1", category: "Gear", quantity: 3 },
    { name: "Bottle of gin", category: "Other", takes: "drink", per: 1 }, { name: "Medkits", category: "Gear", quantity: 3 }, { name: "Sandwich", category: "Other" }] });
  const run = (c, line) => { const done = file(c, `[CHARACTER] ${line}`); return { ...done, many: (name) => at(done.character, name)?.quantity ?? 0 }; };
  for (const [name, many] of [["Jaguar", 1], ["Vans", 3], ["Flat in Hackney", 1], ["Wool coat", 1], ["Mum's photo", 1], ["Atlas Mark 1", 3]]) { const done = run(start(), `item use | name: ${name}`); assert.equal(done.many(name), many, name); assert.match(done.notes.join(), /used, and still his/); }
  assert.equal(run(start(), "item use | name: Jaguar | quantity: all").many("Jaguar"), 1);
  assert.deepEqual([run(start(), "item use | name: Bottle of gin").many("Bottle of gin"), run(start(), "item use | name: Medkits").many("Medkits"), run(start(), "item use | name: Medkits | quantity: all").many("Medkits"), run(start(), "item eat | name: Sandwich").many("Sandwich")], [0, 2, 0, 0]);
  for (const line of ["item give | name: Jaguar | to: Mia", "item lose | name: Jaguar", "item sell | name: Jaguar | price: 9000", "item remove | name: Jaguar"]) assert.equal(run(start(), line).many("Jaguar"), 0, line);
});
