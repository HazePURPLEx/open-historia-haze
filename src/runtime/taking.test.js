// What he drinks, smokes and takes (HazePURPLEx, 2026-12-25; the inventory's second job).
import test from "node:test";
import assert from "node:assert/strict";
import { characterSheetText, fileCharacterReply, normalizeCharacter, presenceCharacterBlock } from "./character.js";
import { besideHimText, highText, onNow, startsHighText, takeOne, textedHighText } from "./drugs.js";
import { offerSaid, theirHighText, tookIt } from "./drugs.js";
import { canOffer, soberGate } from "./mayOffer.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { amountLeft, amountOf, drunkNow, drunkOn, highNow, hungover, smokedOn, takenRows, usedUp, withTaken, wornOff } from "./taking.js";

const day = "2016-03-04", next = "2016-03-05";
const world = (more = {}) => ({ person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }], values: { fortune: 1000 } }, character: { cash: 100, settings: { fortuneStat: "fortune" }, possessions: [
  { id: "whisky", name: "Bottle of whisky", category: "Other", quantity: 2, takes: "drink", unit: "glasses", per: 20 }, { id: "cigs", name: "Cigarettes", category: "Other", takes: "smoke", unit: "cigarettes", per: 20, left: 1 },
  { id: "drug-weed", name: "Weed", category: "Other", quantity: 2, secret: true }, { id: "cola", name: "Can of cola", category: "Other", quantity: 3 }] }, ...more });
const file = (w, line, date = day, how = {}) => fileCharacterReply(w, line, { player: "p", date, ...how }), thing = (w, name) => normalizeCharacter(w.character).possessions.find((one) => one.name === name);

test("one glass takes one glass, and the bottle goes when it is empty", () => {
  const one = file(world(), "[CHARACTER] item use | name: Bottle of whisky"); assert.deepEqual([thing(one.world, "Bottle of whisky").quantity, thing(one.world, "Bottle of whisky").left, amountOf(one.world, "", "drink", day)], [2, 19, 1]); assert.match(one.notes.join(), /^Bottle of whisky: 1 drunk, glasses left: 39$/);
  const many = file(one.world, "[CHARACTER] item use | name: Bottle of whisky | quantity: 19").world; assert.deepEqual([thing(many, "Bottle of whisky").quantity, thing(many, "Bottle of whisky").left], [1, undefined]);
  const all = file(many, "[CHARACTER] item use | name: Bottle of whisky | quantity: 50").world; assert.equal(thing(all, "Bottle of whisky"), undefined); assert.equal(amountOf(all, "", "drink", day), 40);
  const last = file(world(), "[CHARACTER] item use | name: Cigarettes").world; assert.equal(thing(last, "Cigarettes"), undefined); assert.equal(smokedOn(last, "", day), true); assert.equal(drunkNow(last, "", day), null);
  assert.deepEqual([amountLeft({ quantity: 2, per: 20, left: 3 }), usedUp({ quantity: 2, per: 20, left: 3 }, 3).item], [23, { quantity: 1, per: 20 }]);
  const cola = file(world(), "[CHARACTER] item use | name: Can of cola"); assert.equal(thing(cola.world, "Can of cola").quantity, 2); assert.deepEqual(takenRows(cola.world), [], "what isn't said to be a drink is used up as before");
});
test("weed through the Advisor makes him high, as it does from the phone, and a second one very high", () => {
  const one = file(world(), "[CHARACTER] item use | name: Weed").world; assert.deepEqual(onNow(one, "", day).map((drug) => drug.id), ["weed"]); assert.equal(thing(one, "Weed").quantity, 1); assert.match(highText(one, day), /he is on weed \(talks/);
  assert.deepEqual(takenRows(takeOne(world(), "weed", day).world), takenRows(one)); const two = file(one, "[CHARACTER] item use | name: Weed").world; assert.equal(highNow(two, "", day)[0].very, true); assert.match(highText(two, day), /he is very high on weed \(talks/); assert.equal(highText(two, next), "");
});
test("four pints in a pub are paid for and counted, and he need not own them", () => {
  const { world: out, notes } = file(world(), "[CHARACTER] spend | amount: 20 | on: four pints | drinks: 4 | with: cash"); assert.equal(normalizeCharacter(out.character).cash, 80); assert.equal(drunkNow(out, "", day).id, "tipsy"); assert.match(notes.join(), /spent £?20 in cash \(four pints\),4 drinks/);
  assert.deepEqual(takenRows(file(world(), "[CHARACTER] spend | amount: 20 | on: a taxi").world), []);
});
test("the steps, and what a few hours take off: a step, and only from what was drunk before them", () => {
  assert.deepEqual([2, 3, 4, 5, 7, 8].map((n) => drunkOn(n)?.id), [undefined, "tipsy", "tipsy", "drunk", "drunk", "very drunk"]);
  const had = (n) => withTaken({}, "", "drink", n, day), after = (n) => amountOf(wornOff(had(n), day), "", "drink", day); assert.deepEqual([9, 6, 3, 2].map(after), [6, 3, 0, 2]);
  assert.equal(amountOf(withTaken(wornOff(had(5), day), "", "drink", 4, day), "", "drink", day), 7); const high = withTaken({}, "", "weed", 1, day); assert.equal(wornOff(high, day), high);
});
test("each on its own day: a new day is clear, yesterday's is kept for one, a skip's night out is over when it lands", () => {
  const w = withTaken({}, "", "drink", 9, day); assert.equal(drunkNow(w, "", next), null); assert.equal(amountOf(withTaken(w, "", "smoke", 1, next), "", "drink", day), 9); assert.equal(amountOf(withTaken(w, "", "smoke", 1, "2016-03-09"), "", "drink", day), 0);
  const skip = file(world(), ["spend | amount: 30 | on: a night out | drinks: 8 | date: 2016-03-04"], "2016-03-09", { public: true }).world; assert.equal(drunkNow(skip, "", "2016-03-09"), null); assert.equal(drunkNow(skip, "", day).id, "very drunk");
  assert.equal(drunkNow(file(world(), ["spend | amount: 30 | on: a night out | drinks: 8 | date: 2016-05-01"], "2016-03-09", { public: true }).world, "", "2016-03-09").id, "very drunk", "a day that hasn't come is today");
});
test("others have theirs apart, an older save's drugs are read, and nothing unknown is kept", () => {
  const w = withTaken(withTaken({}, "Mara Finch", "drink", 5, day), "", "drink", 1, day); assert.equal(drunkNow(w, "mara finch", day).id, "drunk"); assert.equal(drunkNow(w, "", day), null);
  const old = { high: [{ who: "", drug: "lsd", date: day }, { who: "", drug: "tea", date: day }] }; assert.deepEqual(onNow(old, "", day).map((drug) => drug.id), ["lsd"]); const now = withTaken(old, "", "smoke", 1, day); assert.equal(now.high, undefined); assert.equal(takenRows(now).length, 2);
  assert.equal(withTaken({}, "", "tea", 3, day).taken, undefined); const kept = normalizeCharacter({ possessions: [{ name: "Tea", category: "Other", takes: "tea", per: 4 }, { name: "Gin", category: "Other", takes: "Drink", per: "16", left: 16, unit: "glasses" }] }).possessions; assert.equal(kept[0].takes, undefined); assert.deepEqual([kept[1].takes, kept[1].per, kept[1].left], ["drink", 16, undefined]);
});
test("an Undo gives back the glass and takes away what it did", () => {
  const before = { ...world(), recordChanges: [] }, after = file(before, "[CHARACTER] item use | name: Bottle of whisky | quantity: 3").world, kept = withRecordChange(before, after, { id: "one", date: day, player: "p" });
  assert.match(kept.recordChanges[0].notes.join("\n"), /You: 3 drinks/); const { world: back, blocked } = undoRecordChange(kept, "one"); assert.equal(blocked, ""); assert.equal(thing(back, "Bottle of whisky").left, undefined); assert.equal(amountOf(back, "", "drink", day), 0);
});
test("an older save's change of a drug is undone as it was", () => {
  const old = { high: [{ who: "", drug: "lsd", date: day }, { who: "Mara Finch", drug: "weed", date: day }], recordChanges: [{ id: "one", date: day, notes: ["You: LSD, till the day is over"], sections: ["high"], snapshot: { high: { __parts: { 0: null } } } }] };
  const { world: back, blocked } = undoRecordChange(old, "one"); assert.equal(blocked, ""); assert.deepEqual(takenRows(back).map((one) => one.who), ["Mara Finch"]);
  const moved = undoRecordChange(withTaken(old, "", "drink", 1, day), "one").world; assert.deepEqual(takenRows(moved).map((one) => one.what), ["weed", "drink"]);
  const first = { ...old, recordChanges: [] }, kept = withRecordChange(first, withTaken(first, "", "smoke", 2, day), { id: "two", date: day }); assert.deepEqual(kept.recordChanges[0].notes, ["You: 2 smokes"]); assert.deepEqual(takenRows(undoRecordChange(kept, "two").world), takenRows(first));
});
test("the lines the Advisor writes say where a thing goes, which hand, which bag, and what a drink is", () => {
  const w = world({ character: { ...world().character, possessions: [...world().character.possessions, { id: "beanie", name: "Black beanie", category: "Wardrobe" }, { id: "phone", name: "Phone", category: "Gear" }, { id: "bag", name: "Black backpack", category: "Wardrobe", slot: "back", wearing: true }, { id: "gin", name: "Bottle of gin", category: "Other" }] } });
  const beanie = thing(file(w, "[CHARACTER] item wear | name: Black beanie | slot: head").world, "Black beanie"); assert.deepEqual([beanie.wearing, beanie.place, beanie.slot], [true, "head", "head"]);
  const held = file(w, "[CHARACTER] item carry | name: Phone | hand: right"); assert.equal(thing(held.world, "Phone").place, "right-hand"); assert.match(held.notes.join(), /Phone: in his right hand/);
  const inBag = file(held.world, "[CHARACTER] item carry | name: Phone | in: his black backpack"); assert.deepEqual([thing(inBag.world, "Phone").inside, thing(inBag.world, "Phone").carried], ["bag", true]); assert.match(inBag.notes.join(), /Phone: in Black backpack/);
  const none = file(w, "[CHARACTER] item carry | name: Phone | in: Shoulder holster"); assert.equal(thing(none.world, "Phone").place, "pockets"); assert.match(none.notes.join(), /he has no Shoulder holster to put it in, so it is on him/);
  const gin = file(w, "[CHARACTER] item use | name: Bottle of gin | quantity: 2 | takes: drink | per: 16").world; assert.deepEqual([thing(gin, "Bottle of gin").takes, thing(gin, "Bottle of gin").left, amountOf(gin, "", "drink", day)], ["drink", 14, 2]);
  assert.equal(thing(file(gin, "[CHARACTER] item use | name: Bottle of gin").world, "Bottle of gin").left, 13);
  const sheet = characterSheetText(file(inBag.world, "[CHARACTER] item use | name: Bottle of whisky").world.character, { secrets: true }); assert.match(sheet, /Black backpack \(wearing, back\)/); assert.match(sheet, /Phone \(on him, in Black backpack\)/); assert.match(sheet, /2× Bottle of whisky, 19 glasses left in the open one/);
  assert.match(presenceCharacterBlock(held.world.character, { player: "X" }), /In his hands: Phone/); assert.doesNotMatch(presenceCharacterBlock(inBag.world.character, { player: "X" }), /Phone/);
});
test("who is told, and only on the day: with him, by text, the Advisor and a skip; smoking only to whoever is with him", () => {
  const drunk = withTaken(withTaken({}, "", "drink", 5, day), "", "smoke", 1, day), fine = withTaken({}, "", "drink", 2, day);
  assert.match(besideHimText(drunk, day, "Tom"), /^Today, till the day is over, Tom is drunk \(loud, honest, rambling\)\..*Tom has smoked today\. Most people take no notice/); assert.match(textedHighText(drunk, day, "Tom"), /Tom is drunk .*You can't see it/); assert.doesNotMatch(textedHighText(drunk, day), /smoked/);
  assert.match(highText(drunk, day), /he is drunk/); assert.match(startsHighText(drunk, day, "Tom"), /^As the period begins Tom is drunk/); assert.match(highText(withTaken(drunk, "", "weed", 1, day), day), /he is drunk \(loud, honest, rambling\) and on weed \(/);
  for (const tell of [besideHimText, textedHighText, highText, startsHighText]) { assert.equal(tell(fine, day), ""); assert.equal(tell(drunk, next), ""); }
});
const people = { circle: { people: [{ id: "p1", name: "Mia Stone", group: "friend", born: "1995" }, { id: "p2", name: "Lily Stone", group: "friend", born: "2000" }, { id: "p3", name: "Ned Frost", group: "friend" }] } };
const grown = () => { const w = world(people); return { ...w, character: { ...w.character, born: "1995-05-05" } }; };
test("shared through the Advisor: each has the same, and never anybody under 18 or whose age isn't known", () => {
  const w = grown(), two = file(w, "[CHARACTER] item use | name: Bottle of whisky | quantity: 2 | with: Mia"); assert.deepEqual([amountOf(two.world, "", "drink", day), amountOf(two.world, "Mia Stone", "drink", day), thing(two.world, "Bottle of whisky").left], [2, 2, 16]); assert.match(two.notes.join(), /Mia Stone had 2/);
  const no = file(w, "[CHARACTER] item use | name: Weed | with: Lily Stone, Ned Frost and Nobody Known"); assert.deepEqual(takenRows(no.world).map((one) => one.who), [""]); assert.equal(thing(no.world, "Weed").quantity, 1); assert.equal((no.notes.join().match(/isn't known to be 18 or over/g) || []).length, 3);
  const short = file(w, "[CHARACTER] item use | name: Cigarettes | with: Mia Stone").world; assert.deepEqual(takenRows(short).map((one) => one.who), [""], "one cigarette left is his");
});
test("offered by text: a drink or a smoke as a drug is, said plainly, and only a yes takes it", () => {
  const w = grown(); assert.match(offerSaid(w, "whisky", "Tom"), /^Tom is offering you a drink \(bottle of whisky\), and you know what it is\. Say yes or no/); assert.match(offerSaid(w, "weed"), /offering you weed,/); assert.equal(offerSaid(w, "cola"), ""); assert.equal(offerSaid(w, "lsd"), "");
  const yes = tookIt(w, "Mia Stone", "whisky", day); assert.equal(thing(yes, "Bottle of whisky").left, 19); assert.equal(amountOf(yes, "Mia Stone", "drink", day), 1); assert.equal(theirHighText(yes, "Mia Stone", day), "");
  for (const who of ["Lily Stone", "Ned Frost", "Nobody"]) { assert.equal(canOffer(w, who, day), false); assert.equal(tookIt(w, who, "whisky", day), w); }
});
test("no scene starts while either of them is drunk or high; fine or tipsy changes nothing", () => {
  const on = (who, what, amount) => soberGate(withTaken(people, who, what, amount, day), ["Mia Stone"], day);
  assert.ok(soberGate(people, ["Mia Stone"], day).ok); assert.ok(on("", "drink", 4).ok); assert.ok(on("Mia Stone", "drink", 4).ok); assert.ok(on("", "smoke", 9).ok); assert.ok(on("Ned Frost", "drink", 9).ok);
  assert.equal(on("", "drink", 5).problem, "You're drunk today. Wait till it has worn off."); assert.equal(on("Mia Stone", "drink", 8).problem, "Mia Stone is drunk today. Wait till it has worn off."); assert.equal(on("Mia Stone", "weed", 1).problem, "Mia Stone is high today. Wait till it has worn off.");
  assert.ok(soberGate(withTaken(people, "", "drink", 9, day), ["Mia Stone"], next).ok);
});
test("the morning after eight drinks, though some wore off that night; that day alone, him alone, and never with the switch off", () => {
  const night = withTaken({}, "", "drink", 9, day), slept = wornOff(wornOff(wornOff(night, day), day), day); assert.equal(amountOf(slept, "", "drink", day), 0); assert.equal(drunkNow(slept, "", day), null);
  for (const w of [night, slept]) { assert.ok(hungover(w, next)); assert.ok(!hungover(w, day)); assert.ok(!hungover(w, "2016-03-06")); assert.match(besideHimText(w, next, "Tom"), /^Tom drank far too much yesterday/); assert.match(highText(w, next), /He drank far too much/); assert.match(startsHighText(w, next, "Tom"), /Tom drank far too much/); assert.equal(textedHighText(w, next), ""); }
  const off = { ...night, character: normalizeCharacter({ settings: { noHangover: true } }) }; assert.equal(off.character.settings.noHangover, true); assert.equal(besideHimText(off, next) + highText(off, next) + startsHighText(off, next), "");
  assert.ok(!hungover(withTaken({}, "", "drink", 7, day), next)); assert.ok(!hungover(withTaken({}, "Mara Finch", "drink", 12, day), next));
  assert.equal(amountOf(withTaken(slept, "", "drink", 2, day), "", "drink", day), 2, "one more that night is counted from there");
});
