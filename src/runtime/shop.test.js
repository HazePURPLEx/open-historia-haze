import test from "node:test";
import assert from "node:assert/strict";
import { DRUGS, canOffer, drugById, hisDrugs, highText, offerText, onNow, saidYes, takeOne, theirHighText, tookIt, withoutTakes } from "./drugs.js";
import { ARMOURY, BLACK_MARKET, SHELVES, SHOP, buyFrom, canPayIn, goodsById } from "./shop.js";
import { ARMS, armsWithHim } from "./carriedArms.js";
import { withArm } from "./bodyScreen.js";
import { beginBuild } from "./workshopRecords.js";
import { isWorker } from "./workers.js";
import { fortuneOf, normalizeCharacter, withBuildsDone } from "./character.js";
import { sendGift, sendMoney } from "./phoneLife.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";

const day = "2016-03-04";
const world = (more = {}) => ({
  person: { home: "London", stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }], values: { fortune: 1000 } }, character: { born: "1990-01-01", cash: 400, settings: { fortuneStat: "fortune" }, possessions: [] },
  circle: { people: [{ name: "Mara Finch", group: "friends", born: "1991-02-03" }, { name: "Teddy Finch", group: "friends", born: "2003-02-03" }, { name: "Olu Bright", group: "friends" }] }, ...more,
});
const things = (w) => normalizeCharacter(w.character).possessions;

test("everything sold has its own id, a price, and is known by it", () => {
  const all = [...SHOP, ...BLACK_MARKET];
  assert.equal(new Set(all.map((one) => one.id)).size, all.length);
  for (const one of all) { assert.ok(one.price > 0, one.name); assert.equal(goodsById(one.id), one); }
  assert.deepEqual(DRUGS.map((drug) => drug.id), ["weed", "cocaine", "ecstasy", "mushrooms", "lsd", "ketamine", "viagra"]);
});
test("bought: his bank pays exactly that, and it is a thing of his; a second goes on its stack", () => {
  const start = world(), has = fortuneOf(start, "United Kingdom");
  assert.ok(has > 0, "the test's world gives him money");
  const one = buyFrom(start, "United Kingdom", { id: "boots", date: day });
  assert.equal(one.problem, ""); assert.equal(one.paid, 130); assert.equal(fortuneOf(one.world, "United Kingdom"), has - 130);
  assert.equal(things(one.world)[0].slot, "feet");
  const two = buyFrom(one.world, "United Kingdom", { id: "boots", date: day });
  assert.equal(things(two.world).length, 1); assert.equal(things(two.world)[0].quantity, 2);
  const dear = buyFrom(two.world, "United Kingdom", { id: "laptop", many: 50, date: day });
  assert.equal(dear.problem, "You don't have that much."); assert.equal(dear.world, two.world);
});
test("what the black market sells is hidden, and his statement doesn't name it", () => {
  const done = buyFrom(world(), "United Kingdom", { id: "drug-weed", many: 2, date: day });
  assert.equal(things(done.world)[0].secret, true);
  assert.equal(JSON.stringify(normalizeCharacter(done.world.character).ledger).includes("Weed"), false);
});
test("he takes one: it is gone from what he has, he is on it today and not tomorrow", () => {
  assert.equal(takeOne(world(), "weed", day).problem, "You haven't got any.");
  const bought = buyFrom(world(), "United Kingdom", { id: "drug-weed", date: day }).world;
  const on = takeOne(bought, "weed", day).world;
  assert.equal(hisDrugs(on).length, 0);
  assert.equal(onNow(on, "", day)[0].id, "weed"); assert.deepEqual(onNow(on, "", "2016-03-05"), []);
  assert.match(highText(on, day), /giggly/); assert.equal(highText(on, "2016-03-05"), ""); assert.equal(highText(bought, day), "");
});
test("somebody else takes it only by saying yes, grown up and known to be", () => {
  const bought = buyFrom(world(), "United Kingdom", { id: "drug-ecstasy", date: day }).world;
  assert.equal(canOffer(bought, "Mara Finch", day), true);
  assert.equal(canOffer(bought, "Teddy Finch", day), false, "twelve");
  assert.equal(canOffer(bought, "Olu Bright", day), false, "no age on record");
  assert.equal(canOffer(bought, "Nobody Known", day), false);
  assert.equal(tookIt(bought, "Teddy Finch", "ecstasy", day), bought);
  const on = tookIt(bought, "Mara Finch", "ecstasy", day);
  assert.match(theirHighText(on, "Mara Finch", day), /You chose/); assert.equal(theirHighText(on, "Olu Bright", day), "");
  assert.equal(hisDrugs(on).length, 0);
  assert.equal(saidYes(["TAKES > yes"]), true); assert.equal(saidYes(["TAKES > no"]), false); assert.equal(saidYes(["She takes it, yes"]), false); assert.equal(saidYes(undefined), false);
  assert.deepEqual(withoutTakes(["TAKES > yes", "[HOUSEHOLD] x"]), ["[HOUSEHOLD] x"]);
  assert.match(offerText(drugById("ecstasy")), /you know what it is/);
});
test("an Undo of a drug gives it back and takes away what it did (B-131)", () => {
  const has = { ...buyFrom(world(), "United Kingdom", { id: "drug-weed", many: 3, date: day }).world, recordChanges: [] }, taken = takeOne(has, "weed", day).world;
  assert.equal(hisDrugs(taken)[0].item.quantity, 2); assert.equal(onNow(taken, "", day).length, 1);
  const kept = withRecordChange(has, taken, { id: "one", date: day, player: "United Kingdom" }); assert.match(kept.recordChanges[0].notes.join("\n"), /You: Weed, till the day is over/);
  const { world: back, blocked } = undoRecordChange(kept, "one"); assert.equal(blocked, ""); assert.equal(hisDrugs(back)[0].item.quantity, 3); assert.equal(onNow(back, "", day).length, 0);
});
test("while he is one of his identities, what he buys is that man's: his bank, his gear", () => {
  const as = (fortune) => { const start = world(); return { ...start, character: { ...start.character, wearing: "identity-1", identities: [{ id: "identity-1", name: "The Emperor", status: "active", fortune }] } }; };
  assert.equal(buyFrom(as(0), "United Kingdom", { id: "boots", date: day }).problem, "You don't have that much.");
  const done = buyFrom(as(500), "United Kingdom", { id: "boots", date: day }), after = normalizeCharacter(done.world.character);
  assert.equal(done.problem, ""); assert.equal(after.identities[0].fortune, 370); assert.equal(fortuneOf(done.world, "United Kingdom"), 1000);
  assert.equal(after.possessions[0].heldBy, "The Emperor");
});
test("the black market takes cash and nothing else, and the shop never touches it (his word, 2026-12-25)", () => {
  const start = world(), weed = goodsById("drug-weed").price, done = buyFrom(start, "United Kingdom", { id: "drug-weed", many: 2, date: day });
  assert.equal(done.paid, weed * 2); assert.equal(normalizeCharacter(done.world.character).cash, 400 - weed * 2); assert.equal(fortuneOf(done.world, "United Kingdom"), 1000);
  const none = world(); none.character.cash = 0;
  const no = buyFrom(none, "United Kingdom", { id: "drug-weed", date: day }); assert.equal(no.problem, "You don't have that much in cash."); assert.equal(no.world, none);
  const boots = buyFrom(start, "United Kingdom", { id: "boots", date: day }); assert.equal(normalizeCharacter(boots.world.character).cash, 400);
});
test("while he is one of his identities, the black market, a gift and money sent are paid by that man", () => {
  const start = world(), as = { ...start, character: { ...start.character, wearing: "identity-1", identities: [{ id: "identity-1", name: "The Emperor", status: "active", fortune: 500, cash: 100 }] } };
  const emperor = (w) => normalizeCharacter(w.character).identities[0];
  const weed = buyFrom(as, "United Kingdom", { id: "drug-weed", date: day }).world; assert.equal(emperor(weed).cash, 100 - goodsById("drug-weed").price); assert.equal(normalizeCharacter(weed.character).cash, 400);
  const gift = sendGift(as, "United Kingdom", { to: "Mara Finch", item: "Book", price: 15, date: day }).world; assert.equal(emperor(gift).fortune, 485); assert.equal(fortuneOf(gift, "United Kingdom"), 1000);
  const sent = sendMoney(as, "United Kingdom", { to: "Mara Finch", amount: 200, date: day }).world; assert.equal(emperor(sent).fortune, 300); assert.equal(fortuneOf(sent, "United Kingdom"), 1000);
  assert.equal(sendMoney(as, "United Kingdom", { to: "Mara Finch", amount: 900, date: day }).problem, "You don't have that much.");
  assert.equal(emperor(sendMoney(start, "United Kingdom", { to: "Mara Finch", amount: 900, date: day }).world), undefined);
});
test("what he buys goes somewhere on him, looks like something, holds things or is drunk by the glass", async () => {
  const { piecesFor, figureDressed, COLOURS } = await import("./figureClothes.js"), { SLOTS, slotOf, withItemInside, withItemState } = await import("./belongings.js"), { takesOf } = await import("./taking.js");
  for (const one of SHOP) {
    if (one.slot) assert.ok(SLOTS.includes(slotOf(one.slot)), one.name);
    if (one.looks?.piece) assert.ok(piecesFor(slotOf(one.slot)).some((piece) => piece.key === one.looks.piece), one.name);
    if (one.looks?.colour) assert.ok(COLOURS.some((colour) => colour.key === one.looks.colour), one.name);
  }
  const rich = () => { const start = world(); return { ...start, character: { ...start.character, wearing: "i", identities: [{ id: "i", name: "Tester", status: "active", fortune: 5000, cash: 0 }] } }; };
  let w = rich(); for (const id of ["flat-cap", "backpack", "bottle-of-whisky", "shoulder-holster"]) { const out = buyFrom(w, "United Kingdom", { id, date: day }); assert.equal(out.problem, ""); w = out.world; }
  const had = (name) => things(w).find((one) => one.name === name), whisky = had("Bottle of whisky"); assert.deepEqual([takesOf(whisky), whisky.per, whisky.unit], ["drink", 16, "glasses"]); assert.ok(had("Backpack").holds && had("Shoulder holster").holds);
  let him = withItemState(normalizeCharacter(w.character), had("Flat cap").id, "worn"); assert.equal(figureDressed(him).look.wear.hat, "flatcap");
  him = withItemInside(withItemState(him, had("Backpack").id, "worn"), whisky.id, had("Backpack").id); assert.ok(normalizeCharacter(him).possessions.find((one) => one.id === whisky.id).carried);
});
test("a weapon bought is one by its mark: hidden from the black market, open from a garrison, and an old one of the same name gets the mark too", () => {
  const old = world({ character: { ...world().character, cash: 90000, possessions: [{ name: "Pistol with no papers", category: "Weapons", secret: true }] } }), again = things(buyFrom(old, "United Kingdom", { id: "pistol-with-no-papers", date: day }).world);
  assert.deepEqual([again.length, again[0].quantity, again[0].arm, again[0].secret], [1, 2, "pistol", true]);
  const rich = world({ person: { ...world().person, values: { fortune: 1e6 } } }); let now = rich, sum = 0;
  for (const goods of ARMOURY) { const done = buyFrom(now, "United Kingdom", { id: goods.id, date: day }); assert.equal(done.problem, ""); now = done.world; sum += goods.price; }
  assert.deepEqual(things(now).map((one) => [one.arm, one.slot, one.secret]), Object.keys(ARMS).map((id) => [id, "right-hand", false])); assert.equal(fortuneOf(now, "United Kingdom"), 1e6 - sum); assert.deepEqual(armsWithHim(normalizeCharacter(now.character)), [], "at home until he takes it");
  assert.match(JSON.stringify(normalizeCharacter(now.character).ledger), /Bought at the garrison: Beam rifle/);
});
test("a weapon he builds is one among his things, never a robot; and he can say of any thing that it is one", () => {
  const { build } = beginBuild([], { name: "Sunbeam", does: "Burns through a hull", size: "gadget", arm: "beam", quantity: 2 }, day), c = withBuildsDone(normalizeCharacter({ builds: [build] }), day), [item] = c.possessions;
  assert.deepEqual([item.name, item.arm, item.category, item.quantity, item.slot], ["Sunbeam", "beam", "Weapons", 2, "right-hand"]); assert.equal(isWorker(c.builds[0]), false);
  assert.equal(beginBuild([], { name: "Beam rifle", size: "gadget" }, day).build.arm, undefined, "not by its name");
  const marked = normalizeCharacter(withArm(c, item.id, "coil")); assert.equal(marked.possessions[0].arm, "coil"); assert.equal(normalizeCharacter(withArm(marked, item.id, "")).possessions[0].arm, undefined);
});
test("food is a thing of his that is eaten, and nobody is any different for it", () => {
  const bought = buyFrom(world(), "United Kingdom", { id: "loaf-of-bread", date: day, at: "Corner Shop, London" }), loaf = things(bought.world)[0];
  assert.equal(loaf.takes, "food"); assert.equal(loaf.per, 8); assert.match(JSON.stringify(normalizeCharacter(bought.world.character).ledger), /Bought at Corner Shop, London: Loaf of bread/);
  const ate = takeOne(bought.world, loaf.id, day);
  assert.equal(things(ate.world)[0].left, 7); assert.deepEqual(ate.world.taken || [], []); assert.deepEqual(onNow(ate.world, "", day), []);
});
test("every shelf has something on it, and every thing a shelf", () => {
  const shelves = SHELVES.map(([key]) => key).filter((key) => key !== "gifts");
  for (const key of shelves) assert.ok(SHOP.some((one) => one.shelf === key), key);
  for (const one of SHOP) assert.ok(shelves.includes(one.shelf), one.name);
});
test("in a shop he stands in, cash pays where the bank has too little; on his phone it doesn't", () => {
  const poor = world(); poor.person.values.fortune = 0;
  const cashOf = (now) => normalizeCharacter(now.character).cash;
  assert.equal(buyFrom(poor, "United Kingdom", { id: "loaf-of-bread", date: day }).paid, 0);
  const bought = buyFrom(poor, "United Kingdom", { id: "loaf-of-bread", date: day, at: "Corner Shop, London" });
  assert.equal(bought.paid, 1.1); assert.equal(cashOf(bought.world), cashOf(poor) - 1.1); assert.equal(things(bought.world)[0].name, "Loaf of bread");
  const rich = buyFrom(world(), "United Kingdom", { id: "loaf-of-bread", date: day, at: "Corner Shop, London" });
  assert.equal(cashOf(rich.world), cashOf(world()), "the bank first");
  assert.equal(buyFrom(poor, "United Kingdom", { id: "television", date: day, at: "Corner Shop, London" }).problem, "You don't have that much.");
  assert.equal(canPayIn({ bank: 0, cash: 5 }, 5), true); assert.equal(canPayIn({ bank: 3, cash: 3 }, 5), false);
});
