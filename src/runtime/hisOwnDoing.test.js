import test from "node:test";
import assert from "node:assert/strict";
import { hisDeeds, hisDoingBlock, lifeMostFor, hadHisSay, notHisChoice, withoutHisChoices } from "./hisOwnDoing.js";
import { normalizeEventEntry } from "./gameState.js";
import { lifeMixTally, lifeMixTargets } from "./lifeEvents.js";

const period = { from: "2016-01-01", to: "2016-02-01" };
const busy = { schedule: { plans: [{ id: "p", what: "Dinner", date: "2016-01-09", with: "Daisy Holt", status: "planned" }], entries: [{ what: "Boxing", every: "Monday", kind: "routine" }] },
  circle: { people: [{ name: "Daisy Holt", stage: "dating" }, { name: "Stranger" }] }, ventures: { ventures: [{ name: "Pump", stage: "launched" }] } };

test("a skip has as many events of his life as there is matter for, and is told last what he did", () => {
  const nothing = hisDeeds({}, period);
  // Three to start with: his home and city, his name and what he has made, and the people who know him live on.
  assert.equal(lifeMostFor({}, nothing), 3);
  assert.match(hisDoingBlock(nothing, { player: "Zandar" }), /This and Nothing Else\]\n- Nothing: he ordered and planned nothing[\s\S]*slept with nobody new/);
  const deeds = hisDeeds(busy, { ...period, orders: 1 });
  assert.deepEqual(deeds, { orders: 1, plans: ["Dinner on 2016-01-09, with Daisy Holt"], routines: ["Boxing"] });
  assert.equal(lifeMostFor(busy, deeds), 8);
  assert.match(hisDoingBlock(deeds), /His orders under[\s\S]*Planned: Dinner on 2016-01-09[\s\S]*Routines: Boxing/);
  // His household's people count as his circle's do, each name once (Daisy is in both), at most four.
  const household = { ...busy, household: { contacts: [{ name: "Daisy Holt" }, { name: "Ida Lane" }], brides: [{ name: "Mia Torres" }], lovers: [{ name: "Ana Reed" }, { name: "Bea Holt" }] } };
  assert.equal(lifeMostFor(household, deeds), 8 - 1 + 4);
  // "why are events so basic" (HazePURPLEx, 2026-12-20): only he is held to his list; everyone else lives on in full,
  // and only what reaches him waits at his door.
  const told = hisDoingBlock(deeds, { player: "Zandar" });
  assert.match(told, /Zandar did not buy, sell, rent, start, join[\s\S]*slept with nobody new\./);
  assert.match(told, /Everyone else lives their own life, whether he is there or not\.[\s\S]*their steps happen in full/);
  assert.match(told, /Only what reaches him stops at his door, waiting for his answer/);
  assert.match(told, /Never fill it with something he did that is not on the list\./);
  assert.doesNotMatch(told, /If that leaves few events of his life, write few/);
  const asked = lifeMixTargets({ min: 8, max: 12, spanDays: 31 });
  const quiet = lifeMixTargets({ min: 8, max: 12, spanDays: 31, most: 1 });
  assert.deepEqual([quiet.life, quiet.country, quiet.world, asked.total - quiet.total], [1, asked.country, asked.world, asked.life - 1]);
  assert.equal(lifeMixTally([], { life: 6, country: 0, world: 0 }).short, "", "too few of his life is no fault");
});

test("what he never chose is taken out: his own idea, and the lines only he could have written", () => {
  assert.ok(notHisChoice({ because: "his own idea" }));
  assert.ok(!notHisChoice({ because: "his own idea", impacts: { actionIds: ["a1"] } }));
  assert.ok(!notHisChoice({ because: "chance" }) && !notHisChoice({}));
  const his = ["item add | name: Workshop in Bow | category: Properties | price: 45000", "business add | name: Zandar Ltd", "[CHARACTER] job add | name: Grind", "item sell | name: Ring box | price: 20", "[VENTURE] add | name: Bots", "home | France | moved", "[HOUSEHOLD] girlfriend add | name: Ana", "away | date: 2016-01-08 | where: Paris", "identity become | name: Daniel Crane"];
  const theirs = ["item add | name: A letter from a fan | category: Documents", "injury add | what: a cut lip", "regular add | name: Rent | kind: cost | amount: 500 | every: month", "text | from: Ida Lane | says: hi", "stat | stress | +2 | a bad week", "circle update | name: Sophie Sterling | deed: gave a speech", "power use | name: Absolute Mind", "business update | name: Zandar Ltd | status: growing", "item lose | name: Phone", "health set | condition: a cold", "rival add | name: The Bow boys"];
  const { lines, dropped } = withoutHisChoices([...his, ...theirs]);
  assert.deepEqual(dropped, his);
  assert.deepEqual(lines, theirs);
  assert.deepEqual(withoutHisChoices(his, { ordered: true }).lines, his, "he ordered something: nothing is touched");
  // With an order, each line goes by the event that tells of it.
  const events = [{ title: "He buys a workshop in Bow", impacts: { actionIds: ["a1"] }, because: "his order" }, { title: "A girl at a party", description: "He meets Ana Reed.", because: "chance" }, { title: "Dinner", description: "Bea Holt comes to his dinner.", because: "his plan" }, { title: "He opens Zandar Ltd", because: "his own idea" }];
  assert.deepEqual(withoutHisChoices(["item add | name: Workshop in Bow | price: 45000", "circle add | name: Ana Reed | met: At a party", "circle add | name: Bea Holt | met: At dinner", "business add | name: Zandar Ltd", "item add | name: Van | price: 900"], { ordered: true, events }),
    { lines: ["item add | name: Workshop in Bow | price: 45000", "circle add | name: Ana Reed", "circle add | name: Bea Holt | met: At dinner", "item add | name: Van | price: 900"], dropped: ["business add | name: Zandar Ltd"] });
  assert.equal(normalizeEventEntry({ title: "A letter", life: "life", because: "others" }).because, "others");
  assert.equal(normalizeEventEntry({ title: "Budget", life: "country", because: "others" }).because, undefined);
  assert.deepEqual(withoutHisChoices(["circle add | name: Ana Reed | role: Model | met: At a club | stage: talking | age: 24", "[CIRCLE] add | name: Bea | met: a bar"]).lines, ["circle add | name: Ana Reed | role: Model | age: 24", "[CIRCLE] add | name: Bea"], "someone new is nobody he has met");
  assert.ok(hadHisSay({}, { ...period, events: [{}, { impacts: { actionIds: ["a1"] } }] }) && hadHisSay({}, { ...period, orders: 1 }) && hadHisSay(busy, period));
  assert.ok(!hadHisSay({}, { ...period, events: [{ impacts: {} }] }) && !hadHisSay(busy, { from: "2016-02-01", to: "2016-03-01" }));
});
