// What he wears, what is on him, what is at home, and his outfits (HazePURPLEx, 2026-12-16).
import test from "node:test";
import assert from "node:assert/strict";
import { stateOf, withItemState, withOutfitOn, withOutfitSaved, withSlot } from "./belongings.js";
import { advisorCharacterBlock, applyCharacterOps, characterSheetText, normalizeCharacter, presenceCharacterBlock, readCharacterLines } from "./character.js";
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
