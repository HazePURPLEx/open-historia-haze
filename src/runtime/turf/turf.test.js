import assert from "node:assert/strict";
import { test } from "node:test";
import { fileLedgerSkipLines, turfPaymentsFor, warlordsLedgerBlock } from "../warlordsLedger.js";
import { areaById, CITIES } from "./areas.js";
import { buyGround, cityGangs, cityGround, fightPlan, gangsBlock, hisMen, joinWith, partWays, settleFights, startFight } from "./ground.js";

const london = CITIES[0], date = "2016-01-01";
const world = (cash = 0) => ({ character: { cash, turf: [], rivals: [] } });
const at = (now, id) => cityGround(now, london).find((one) => one.id === id);
const gang = (now, id) => cityGangs(now, london).find((one) => one.id === id);

test("every area is somebody's, each once, and every gang has some", () => {
  assert.equal(london.areas.length, 33);
  assert.equal(new Set(london.areas.map((one) => one.id)).size, 33);
  for (const one of london.gangs) assert.ok(gang(world(), one.id).areas.length > 0 && one.boss);
  assert.ok(cityGround(world(), london).every((one) => one.gang && !one.his));
});
test("nothing is told of gangs he has nothing to do with", () => { assert.equal(gangsBlock(world(), { skip: true }), ""); assert.equal(gangsBlock({}), ""); });
test("bought: a year of what it brings, in cash first, his from that day", () => {
  const price = areaById("sutton").pays * 12;
  assert.ok(buyGround(world(price - 1), "p", { gang: "hill-family", area: "sutton", date }).problem);
  const { world: next, problem } = buyGround(world(price + 5), "p", { gang: "hill-family", area: "sutton", date });
  assert.equal(problem, ""); assert.equal(next.character.cash, 5);
  assert.equal(at(next, "sutton").his, true); assert.equal(hisMen(next), 5 + areaById("sutton").men);
  assert.equal(turfPaymentsFor(next.character, date, "2016-01-31").length, 1);
});
test("a fight is always won, in the days it said, one after another, and pays from the day it is won", () => {
  const plan = fightPlan(world(), { gang: "hill-family", area: "sutton", date });
  assert.equal(plan.days, 3);
  let now = startFight(world(), { id: "a", gang: "hill-family", area: "sutton", date }).world;
  now = startFight(now, { id: "b", gang: "hill-family", area: "merton", date }).world;
  assert.equal(now.character.rivals[0].status, "at war");
  assert.equal(now.gangs.fights[1].begun, "2016-01-04");
  assert.match(gangsBlock(now, { skip: true }), /The Hill Family.*at war.*Sutton \(his on 2016-01-04\)/);
  assert.equal(at(settleFights(now, "2016-01-03").world, "sutton").his, false);
  const { world: next, notes } = settleFights(now, "2016-02-01");
  assert.equal(notes.length, 2); assert.equal(at(next, "merton").his, true); assert.equal(next.gangs.fights.length, 0);
  const paid = turfPaymentsFor(next.character, date, "2016-02-01").find((one) => one.name === "Sutton");
  assert.equal(paid.days, 28);
});
test("all of a gang: beaten, it is broken; bought out, its men are his", () => {
  const now = settleFights(startFight(world(), { id: "a", gang: "elmgrove", date }).world, "2017-01-01").world;
  assert.equal(gang(now, "elmgrove").areas.length, 0); assert.equal(now.character.rivals[0].status, "broken");
  const bought = buyGround(world(1e9), "p", { gang: "elmgrove", date }).world;
  assert.equal(gang(bought, "elmgrove").how, "his"); assert.equal(hisMen(bought), 5 + 44);
});
test("one that stands with him lends him its men, and keeps its streets", () => {
  const now = joinWith(world(), "dockmen", date).world;
  assert.equal(hisMen(now), 5 + 68); assert.equal(at(now, "newham").his, false);
  assert.equal(hisMen(partWays(now, "dockmen").world), 5);
});
test("a borough he takes by an Action is his; nothing else is added by a skip", () => {
  const { world: next } = fileLedgerSkipLines(world(), ["turf update | name: Hackney | status: held | why: He walked in", "turf update | name: A club in Soho | status: held"], { date });
  assert.deepEqual(next.character.turf.map((one) => [one.name, one.area, one.pays]), [["Hackney", "hackney", 15000]]);
  assert.equal(at(next, "hackney").his, true);
  assert.match(warlordsLedgerBlock(next.character), /The streets of Hackney, held/);
});
test("lost to a gang, it is that gang's", () => {
  const held = buyGround(world(1e9), "p", { gang: "gasworks-firm", area: "hackney", date }).world;
  const { world: next } = fileLedgerSkipLines(held, ["turf update | name: Hackney | status: lost | contested by: The Dockmen"], { date });
  assert.equal(at(next, "hackney").gang.id, "dockmen");
});
