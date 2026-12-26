import { rostraPeopleOf } from "../rostraLife.js";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { ageOn } from "../ages.js";
import { findPerson, withPerson } from "../circle.js";
import { DRUGS, drugById } from "../drugs.js";
import { addGameDays } from "../gameDates.js";
import { undoRecordChange, withRecordChange } from "../recordChanges.js";
import { buyGround, fightPlan, settleFights, startFight } from "./ground.js";
import { SHARES, supplierById, supplierNamed, SUPPLIERS } from "./supplierList.js";
import { betterDeal, betterFrom, buyOut, callOffSupplier, cutOut, dealWith, fightSupplier, meetSupplier, putIn, settleSuppliers, supplierFight, suppliersOf, supplyOf } from "./suppliers.js";
import { dealerBrings, dealerMonth, gangsKept, hireDealer, settleTrade, streetsRecap, tradeMonth } from "./trade.js";

const date = "2016-01-01", area = "hackney", COCA = "colombia", MEX = "mexico";
const start = (drug = "cocaine") => hireDealer(buyGround({ character: { cash: 1e7, turf: [], rivals: [] } }, "p", { gang: "gasworks-firm", area, date }).world, "p", { id: "a", area, drug, date }).world;
const row = (world, id) => suppliersOf(world).find((one) => one.id === id), share = (world, drug = "cocaine") => supplyOf(world, drug).share;
const does = (world, ...steps) => steps.reduce((now, step) => { const out = step(now); assert.equal(out.problem, ""); return out.world; }, world);
const deal = (id, on = date) => (now) => dealWith(now, id, on), meet = (id) => (now) => meetSupplier(now, id, date), better = (id, on = date) => (now) => betterDeal(now, id, on), buy = (id) => (now) => buyOut(now, "p", { id, date }), fight = (id) => (now) => fightSupplier(now, { id, date });
const paid = (world, from, to) => settleTrade(world, from, to).payments.reduce((sum, one) => sum + one.amount, 0);

test("six grown people in six countries, women and men, and every drug has two of them", () => {
  assert.equal(new Set(SUPPLIERS.map((one) => one.country)).size, 6); assert.equal(new Set(SUPPLIERS.map((one) => one.name)).size, 6);
  assert.ok(SUPPLIERS.every((one) => one.age >= 25 && one.men > 0 && one.price > 0 && one.manner && one.drugs.length && one.drugs.every(drugById))); assert.equal(SUPPLIERS.filter((one) => one.who === "her").length, 3);
  for (const drug of DRUGS) assert.equal(SUPPLIERS.filter((one) => one.drugs.includes(drug.id)).length, 2, drug.id);
  assert.equal(supplierNamed("  ximena arbeláez ").id, COCA); assert.equal(supplierNamed("Ximena"), null); assert.equal(supplierNamed(""), null);
});
test("with nobody it is as it was, and each step leaves him more: £50, £60, £70 and £80 of a hundred", () => {
  const none = start(), month = dealerMonth("cocaine");
  assert.equal(month, 5400); assert.equal(share(none), SHARES.none); assert.equal(tradeMonth(none), month);
  assert.equal(tradeMonth(does(none, meet(COCA))), month, "to have met is no deal");
  const had = does(none, meet(MEX), deal(COCA)); assert.equal(tradeMonth(had), 6500);
  const good = does(had, better(COCA)); assert.equal(tradeMonth(good), 7550); // (5,400 × 1.4 to the nearest fifty)
  assert.equal(dealerBrings(does(good, buy(COCA)), "cocaine"), 8650); assert.equal(share(does(good, buy(COCA))), SHARES.his);
  assert.equal(share(good, "weed"), SHARES.none, "only for what they sell"); assert.equal(share(good, "mushrooms"), SHARES.better);
});
test("a better deal takes trust or somebody else's offer; it ends when he cuts them out, and the drug goes to the other or back to £50", () => {
  const had = does(start(), deal(COCA));
  assert.equal(betterFrom(had, COCA), null); assert.ok(betterDeal(had, COCA, date).problem); assert.ok(betterDeal(start(), COCA, date).problem);
  assert.equal(betterFrom(does(had, meet("india")), COCA), null, "who sells nothing of the same");
  assert.equal(betterFrom(does(had, meet(MEX)), COCA).offer.id, MEX); assert.equal(betterFrom(does(had, meet("netherlands")), COCA).offer.id, "netherlands");
  const warm = { ...had, circle: withPerson(had.circle, { ...findPerson(had.circle, "Ximena Arbeláez"), standing: "warm" }) };
  assert.deepEqual(betterFrom(warm, COCA), { trust: true });
  const both = does(warm, better(COCA), deal(MEX)); assert.equal(supplyOf(both, "cocaine").from, COCA);
  const left = does(both, (now) => cutOut(now, COCA)); assert.deepEqual([supplyOf(left, "cocaine").from, share(left), share(left, "mushrooms")], [MEX, SHARES.deal, SHARES.none]);
  assert.equal(share(does(left, (now) => cutOut(now, MEX))), SHARES.none);
  assert.equal(findPerson(left.circle, "Ximena Arbeláez").standing, "warm", "what is between them is theirs");
});
test("bought at the price said, or fought for as a gang is and in the same queue; a deal goes on till it is won", () => {
  const poor = { character: { cash: 10 } }; assert.ok(buyOut(poor, "p", { id: COCA, date }).problem); assert.equal(buyOut(poor, "p", { id: COCA, date }).world, poor);
  const before = start(), bought = does(before, buy(COCA)); assert.equal(before.character.cash - bought.character.cash, supplierById(COCA).price);
  assert.equal(buyOut(bought, "p", { id: COCA, date }).world, bought); assert.equal(cutOut(bought, COCA).world, bought);
  const street = startFight(before, { id: "f", gang: "dockmen", area: "newham", date }).world, due = fightPlan(before, { gang: "dockmen", area: "newham", date }).due;
  const plan = supplierFight(street, COCA, date); assert.equal(plan.begun, due); assert.equal(plan.due, addGameDays(due, plan.days)); assert.equal(plan.men, 60);
  const at = does(street, deal(COCA), fight(COCA)); assert.equal(share(at), SHARES.deal); assert.equal(fightPlan(at, { gang: "hill-family", area: "sutton", date }).begun, plan.due);
  assert.equal(fightSupplier(at, { id: COCA, date }).world, at); assert.equal(row(does(at, (now) => callOffSupplier(now, COCA)), COCA).fight, null);
  assert.equal(settleSuppliers(at, addGameDays(plan.due, -1)).world, at);
  const won = settleSuppliers(at, "2017-01-01"); assert.equal(row(won.world, COCA).his, plan.due); assert.equal(won.notes.length, 1); assert.equal(share(won.world), SHARES.his);
});
test("one long skip and many short ones come to the same", () => {
  const begun = does(start(), meet(MEX), deal(COCA), fight(COCA)), to = "2016-04-01", step = (world, day) => settleSuppliers(settleFights(world, day).world, day).world;
  const whole = paid(step(begun, to), date, to);
  for (const days of [1, 7, 30]) {
    let world = begun, day = date, sum = 0;
    while (day < to) { const next = [addGameDays(day, days), to].sort()[0]; world = step(world, next); sum += paid(world, day, next); day = next; }
    assert.ok(Math.abs(sum - whole) < 1, `${days}: ${sum} and ${whole}`);
  }
  assert.ok(whole > paid(does(start(), deal(COCA)), date, to) && whole < paid(does(start(), buy(COCA)), date, to));
  // (A deal made with a skip half done counts from its own day.)
  const late = paid(does(start(), deal(COCA, "2016-02-15")), date, to); assert.ok(late > paid(start(), date, to) && late < paid(does(start(), deal(COCA)), date, to));
});
test("whoever he meets is somebody he knows, as old as they are, and once it is his they run it or somebody of his does", () => {
  const met = does({ character: {} }, meet(COCA)), card = findPerson(met.circle, "Ximena Arbeláez");
  assert.deepEqual([card.group, card.stage, card.where, card.origin, card.role], ["people", "met", "Cartagena, Colombia", "Colombia", "sells cocaine and magic mushrooms from Cartagena"]); assert.equal(ageOn(card.born, date), 44);
  assert.equal(meetSupplier(met, COCA, date).world, met); assert.equal(putIn(met, COCA, "Ray", date).world, met);
  const own = { ...met, character: { cash: 5e6 }, circle: withPerson(met.circle, { ...card, stage: "friend", standing: "close", notes: "Likes chess" }) }, his = does(own, buy(COCA)), now = findPerson(his.circle, card.name);
  assert.deepEqual([now.stage, now.standing, now.notes], ["friend", "close", "Likes chess"]); assert.match(now.role, /for him$/);
  const put = does(his, (world) => putIn(world, COCA, "Ray Stone", date)); assert.equal(row(put, COCA).runBy, "Ray Stone"); assert.match(findPerson(put.circle, card.name).role, /until he took it over$/);
  assert.equal(row(does(put, (world) => putIn(world, COCA, card.name, date)), COCA).runBy, ""); assert.equal(share(put), SHARES.his);
});
test("an old save is as it was, and Undo takes back each step with its money", () => {
  const old = start(); assert.equal(settleSuppliers(old, "2020-01-01").world, old); assert.equal(old.gangs.suppliers, undefined); assert.deepEqual(gangsKept(old.gangs).suppliers, []);
  const before = { ...old, recordChanges: [] }, bought = withRecordChange(before, does(before, buy(COCA)), { id: "one", source: "You (Power)", date, player: "p" });
  assert.match(bought.recordChanges[0].notes.join("\n"), /Met Ximena Arbeláez, who sells cocaine and magic mushrooms\nXimena Arbeláez's business is yours/);
  const { world, blocked } = undoRecordChange(bought, "one"); assert.equal(blocked, ""); assert.equal(share(world), SHARES.none); assert.equal(world.character.cash, before.character.cash); assert.equal(findPerson(world.circle, "Ximena Arbeláez"), null);
  const dealt = withRecordChange(before, does(before, meet(MEX), deal(COCA), better(COCA)), { id: "two", date, player: "p" }); assert.match(dealt.recordChanges[0].notes.join("\n"), /A better deal with Ximena/);
  const fought = withRecordChange(dealt, does(dealt, fight(COCA)), { id: "three", date, player: "p" }); assert.match(fought.recordChanges[1].notes.join("\n"), /Fight for Ximena Arbeláez's business, yours on 2016-/); assert.equal(row(undoRecordChange(fought, "three").world, COCA).fight, null);
  const over = settleSuppliers(fought, "2018-01-01").world; assert.deepEqual(streetsRecap(fought, over).won, ["Ximena Arbeláez's business"]); assert.equal(streetsRecap(over, over), null);
});
test("somebody he only buys from isn't among the people who post", () => {
  const w = meetSupplier({}, "india", "2016-01-01").world; assert.equal(w.circle.people.length, 1); assert.deepEqual(rostraPeopleOf(w, { date: "2016-01-01" }), []);
});
