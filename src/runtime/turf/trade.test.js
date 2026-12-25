import assert from "node:assert/strict";
import { test } from "node:test";
import { DRUGS } from "../drugs.js";
import { withMoneyIn } from "../character.js";
import { moneyAYear } from "../phoneLife.js";
import { buildRecap } from "../recap.js";
import { turfPaymentsFor } from "../warlordsLedger.js";
import { undoRecordChange, withRecordChange } from "../recordChanges.js";
import { buyGround, settleFights, startFight } from "./ground.js";
import { askingAt, dealerMonth, endTrade, hireDealer, HOUSE_COST, hisFromHer, openHouse, RACKETS, racketMonth, settleTrade, setUpRacket, streetsRecap, takeOn, tradeMonth, tradeOf } from "./trade.js";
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
test("an Undo takes back what he ran and gives the money back, and the history says what it was", () => {
  const before = { ...start(), recordChanges: [] }, hired = hireDealer(before, "p", { id: "a", area, drug: "cocaine", date }).world;
  const kept = withRecordChange(before, hired, { id: "one", source: "You (Power)", date, player: "p" });
  assert.match(kept.recordChanges[0].notes.join("\n"), /^Cocaine dealer in Hackney: /m);
  const { world, blocked } = undoRecordChange(kept, "one");
  assert.equal(blocked, ""); assert.equal(tradeOf(world).dealers.length, 0); assert.equal(world.character.cash, before.character.cash);
  const fighting = withRecordChange(before, startFight(before, { id: "f", gang: "dockmen", area: "newham", date }).world, { id: "two", date, player: "p" });
  assert.match(fighting.recordChanges[0].notes.join("\n"), /Fight for Newham, yours on 2016-01-03/);
  assert.equal(undoRecordChange(fighting, "two").world.gangs.fights.length, 0);
});
test("the week's card says what was won, lost, and who has left", () => {
  const before = { ...start(), schedule: {} }, fight = startFight(takeOn(openHouse(before, "p", { id: "h", area, date }).world, { id: askingAt(before, area, date)[0].id, area, date }).world, { id: "f", gang: "hill-family", area: "sutton", date }).world;
  const after = settleTrade(settleFights(fight, "2019-01-01").world, date, "2019-01-01").world;
  const recap = buildRecap({ before: fight, after, from: date, to: "2019-01-01" });
  assert.deepEqual(recap.streets, { won: ["Sutton"], lost: [], left: [askingAt(before, area, date)[0].name] });
  assert.equal(streetsRecap(before, before), null); assert.equal(streetsRecap({}, {}), null);
});
test("what the streets pay is on the week's card and in a year's money", () => {
  const before = { ...start(), schedule: {} }, after = withMoneyIn(before, "p", { amount: 2958.9, text: "Turf: Hackney, 6 days", date: "2016-01-07", cash: true }).world;
  const { money } = buildRecap({ before, after, from: date, to: "2016-01-07" });
  assert.equal(money.in, 2958.9); assert.equal(money.lines[0].text, "Turf: Hackney, 6 days");
  const hired = hireDealer(before, "p", { id: "a", area, drug: "cocaine", date }).world, year = moneyAYear(hired, "p", { date });
  assert.ok(Math.abs(year.streets - (15000 + 5400) * 12) < 200); assert.ok(year.in >= year.streets);
  assert.equal(moneyAYear({ character: {} }, "p", { date }).streets, 0);
});
test("streets he buys as one of his identities are paid by that man and pay him, with what stands on them; his own stay his", () => {
  const own = start(), as = { ...own, character: { ...own.character, wearing: "e", identities: [{ id: "e", name: "The Emperor", status: "active", fortune: 1e6, cash: 5e5 }] } };
  const sutton = buyGround(as, "p", { gang: "hill-family", area: "sutton", date }), spent = (w) => { const e = w.character.identities[0]; return 1.5e6 - e.fortune - e.cash; };
  assert.equal(sutton.problem, ""); assert.ok(spent(sutton.world) > 0); assert.equal(sutton.world.character.cash, own.character.cash);
  const world = hireDealer(hireDealer(sutton.world, "p", { id: "a", area: "sutton", drug: "weed", date }).world, "p", { id: "b", area, drug: "weed", date }).world, to = "2016-03-01";
  assert.equal(world.character.cash, own.character.cash, "that man pays for both, as he is him now");
  const turf = turfPaymentsFor(world.character, date, to); assert.equal(turf.find((one) => one.name === "Sutton").to, "The Emperor"); assert.equal(turf.find((one) => one.name === "Hackney").to, "");
  const { payments } = settleTrade(world, date, to); assert.deepEqual(payments.map((one) => one.to).sort(), ["", "The Emperor"]);
  assert.equal(tradeMonth(world), dealerMonth("weed") * 2); assert.equal(tradeMonth(world, "", { his: true }), dealerMonth("weed"));
  const himself = { ...world, character: { ...world.character, wearing: "" } }; assert.equal(turfPaymentsFor(himself.character, date, to).find((one) => one.name === "Sutton").to, "The Emperor", "it stays that man's");
});
