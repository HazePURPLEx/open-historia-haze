import assert from "node:assert/strict";
import { test } from "node:test";
import { fileLedgerSkipLines, turfPaymentsFor, warlordsLedgerBlock } from "../warlordsLedger.js";
import { ageOn } from "../ages.js";
import { areaById, areaNamed, areaSaid, CITIES } from "./areas.js";
import { tradeOf } from "./trade.js";
import { buyGround, cityGangs, cityGround, fightPlan, hisMen, joinWith, partWays, settleFights, startFight } from "./ground.js";
import { bossBlock, fileStreetsReply, streetsBlock, streetsGrammar } from "./told.js";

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
test("nothing is told of gangs he has nothing to do with", () => { assert.equal(streetsBlock(world(), { skip: true }), ""); assert.equal(streetsBlock({}), ""); assert.equal(streetsGrammar("1890-01-01"), ""); });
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
  assert.match(streetsBlock(now, { skip: true }), /The Hill Family \(Tobias Hill\): at war with him; he wins Sutton on 2016-01-04/);
  assert.equal(warlordsLedgerBlock(now.character, { skip: true }), "");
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
  assert.match(streetsBlock(next, { skip: true }), /His: Hackney\./);
});
test("lost to a gang, it is that gang's", () => {
  const held = buyGround(world(1e9), "p", { gang: "gasworks-firm", area: "hackney", date }).world;
  const { world: next } = fileLedgerSkipLines(held, ["turf update | name: Hackney | status: lost | contested by: The Dockmen"], { date });
  assert.equal(at(next, "hackney").gang.id, "dockmen");
});
test("the boss has a card from the day he deals with the gang, grown up, once, and knows his own side", () => {
  let now = startFight(world(), { id: "a", gang: "dockmen", area: "newham", date }).world;
  now = startFight(now, { id: "b", gang: "dockmen", area: "havering", date }).world;
  const cards = now.circle.people.filter((one) => one.name === "Frankie Pell");
  assert.equal(cards.length, 1); assert.equal(ageOn(cards[0].born, date), 47); assert.equal(now.circle.people.length, 1);
  assert.match(bossBlock(now, "Frankie Pell"), /You run The Dockmen.*at war with him, who is moving/); assert.equal(bossBlock(now, "Somebody Else"), "");
});
test("what he decides in chat is done as the page does it, and said", () => {
  const { world: next, reply, notes, changed } = fileStreetsReply(world(1e7), "Done.\n[LEDGER] streets | do: buy | where: Hackney\n[LEDGER] streets | do: dealer | where: hackney | what: Weed\n[LEDGER] streets | do: racket | where: Hackney | what: Card rooms\n[LEDGER] streets | do: house | where: Hackney\n[LEDGER] streets | do: join | where: Dockmen\n[LEDGER] streets | do: fight | where: Camden\n[LEDGER] rival add | name: Kane", { player: "p", date });
  assert.equal(reply, "Done.\n[LEDGER] rival add | name: Kane"); assert.ok(changed); assert.equal(notes.length, 6);
  const trade = tradeOf(next); assert.deepEqual([trade.dealers.length, trade.rackets[0].kind, trade.houses.length], [1, "cards", 1]);
  assert.equal(next.gangs.fights[0].area, "camden"); assert.equal(next.gangs.stands.dockmen.how, "allied");
  const shut = fileStreetsReply(next, "[LEDGER] streets | do: close | where: Hackney | what: weed\n[LEDGER] streets | do: close | where: Camden | what: fight", { player: "p", date });
  assert.equal(tradeOf(shut.world).dealers.length, 0); assert.equal(shut.world.gangs.fights.length, 0);
});
test("what can't be done says why, and changes nothing", () => {
  const { changed, reply } = fileStreetsReply(world(), "[LEDGER] streets | do: buy | where: Hackney\n[LEDGER] streets | do: dealer | where: Hackney | what: weed\n[LEDGER] streets | do: fight | where: Atlantis", { player: "p", date });
  assert.equal(changed, false); assert.equal(reply, "Not done: Hackney. You don't have that much.\n\nNot done: Hackney, weed. You don't hold those streets.\n\nNot done: Atlantis. No borough or gang is called Atlantis.");
});
test("each borough he takes raises his Underworld standing, however he takes it, and one lost takes nothing off", () => {
  const known = { ...world(1e9), person: { stats: [{ key: "underworld", label: "Underworld standing", kind: "index", minimum: 0, maximum: 100 }], values: { underworld: 0 } } }, of = (now) => now.person.values.underworld;
  const bought = buyGround(known, "p", { gang: "hill-family", area: "sutton", date }).world;
  assert.equal(of(bought), 3);
  const won = settleFights(startFight(bought, { id: "a", gang: "elmgrove", date }).world, "2017-01-01").world;
  assert.equal(of(won), 15);
  const lost = fileLedgerSkipLines(won, ["turf update | name: Sutton | status: lost | contested by: The Dockmen", "turf update | name: Hackney | status: held"], { date }).world;
  assert.equal(of(lost), 18);
  assert.equal(buyGround(world(1e9), "p", { gang: "hill-family", area: "sutton", date }).world.person, undefined);
});
test("a borough is known by what everybody calls it in chat, and by its whole name in a record", () => {
  for (const [said, id] of [["Kingston", "kingston-upon-thames"], ["Richmond", "richmond-upon-thames"], ["Chelsea", "kensington-and-chelsea"], ["the City", "city-of-london"], ["Hammersmith & Fulham", "hammersmith-and-fulham"], ["London Borough of Camden", "camden"], ["City of Westminster", "westminster"]]) assert.equal(areaSaid(said)?.id, id, said);
  assert.equal(areaSaid("Hackney Road club"), null); assert.equal(areaNamed("Chelsea"), null);
  assert.equal(at(settleFights(fileStreetsReply(world(), "[LEDGER] streets | do: fight | where: Kingston", { player: "Him", date }).world, "2016-02-01").world, "kingston-upon-thames").his, true);
});
test("a boss who joined him is somebody he knows, one he fights isn't", () => {
  const bossOf = (now) => now.circle.people.find((one) => one.name === "Colette Frayne");
  assert.equal(bossOf(joinWith(world(), "airport-road", date).world).stage, "met");
  assert.equal(bossOf(buyGround(world(1e6), "Him", { gang: "airport-road", date }).world).stage, "met");
  assert.equal(bossOf(startFight(world(), { id: "f", gang: "airport-road", date }).world).stage, "");
});
