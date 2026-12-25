import assert from "node:assert/strict";
import { test } from "node:test";
import { DRUGS } from "../drugs.js";
import { buyGround, settleFights, startFight } from "./ground.js";
import { askingAt, dealerMonth, endTrade, hireDealer, HOUSE_COST, hisFromHer, openHouse, RACKETS, racketMonth, settleTrade, setUpRacket, takeOn, tradeMonth, tradeOf } from "./trade.js";
import { streetsBlock } from "./told.js";

const date = "2016-01-01", area = "hackney";
const start = () => buyGround({ character: { cash: 1e7, turf: [], rivals: [] } }, "p", { gang: "gasworks-firm", area, date }).world;

test("nothing runs where he holds nothing, and nothing is told", () => {
  const none = { character: { cash: 1e6 } };
  assert.ok(hireDealer(none, "p", { id: "a", area, drug: "weed", date }).problem);
  assert.equal(streetsBlock(none), ""); assert.doesNotMatch(streetsBlock(start()), /There:/); assert.deepEqual(settleTrade(none, date, "2016-02-01").payments, []);
});
test("a dealer costs his first month's drugs, once a drug, and brings his month", () => {
  const before = start(), { world } = hireDealer(before, "p", { id: "a", area, drug: "cocaine", date });
  assert.equal(before.character.cash - world.character.cash, dealerMonth("cocaine")); assert.equal(dealerMonth("cocaine"), 5400);
  assert.equal(hireDealer(world, "p", { id: "b", area, drug: "cocaine", date }).world, world);
  for (const drug of DRUGS) assert.ok(dealerMonth(drug.id) > 0);
  const { payments } = settleTrade(world, date, "2017-01-01");
  assert.equal(payments[0].text, "Dealers"); assert.ok(Math.abs(payments[0].amount - 5400 * 12) < 200);
});
test("a racket brings its share of the borough, and a fight started leaves what he runs alone", () => {
  let now = start();
  for (const one of RACKETS) now = setUpRacket(now, "p", { id: one.id, area, kind: one.id, date }).world;
  assert.equal(tradeMonth(now), RACKETS.reduce((sum, one) => sum + racketMonth(one.id, area), 0));
  now = settleFights(startFight(now, { id: "f", gang: "gasworks-firm", area: "islington", date }).world, "2016-03-01").world;
  assert.equal(tradeOf(now).rackets.length, RACKETS.length);
  const lost = { ...now, character: { ...now.character, turf: now.character.turf.map((one) => ({ ...one, status: "lost" })) } };
  assert.equal(tradeMonth(lost), 0);
});
test("the house: grown women, by name, who keep most and leave on their own day", () => {
  let now = openHouse(start(), "p", { id: "h", area, date }).world;
  assert.equal(HOUSE_COST, 20000);
  const asking = askingAt(now, area, date);
  assert.equal(asking.length, 3); assert.deepEqual(asking, askingAt(now, area, date));
  assert.ok(asking.every((one) => one.age >= 21 && one.why && one.until > date)); assert.equal(new Set(asking.map((one) => one.name)).size, 3);
  now = takeOn(now, { id: asking[0].id, area, date }).world;
  assert.equal(tradeMonth(now), hisFromHer); assert.ok(hisFromHer < 12000 / 2);
  assert.match(streetsBlock(now), /an escort house \(grown women, there by choice, free to refuse or leave\)/);
  const after = settleTrade(now, date, "2019-01-01");
  assert.deepEqual(after.left, [asking[0].name]); assert.equal(tradeOf(after.world).women.length, 0);
  assert.equal(tradeOf(endTrade(now, "h").world).women.length, 0);
});
