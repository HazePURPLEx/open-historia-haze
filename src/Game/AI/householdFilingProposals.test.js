import test from "node:test";
import assert from "node:assert/strict";
import { prepareHouseholdFiling } from "./householdFiling.js";
import { fortuneOf } from "../../runtime/character.js";
import { commitmentsOf } from "../../runtime/commitments.js";

const game = { country: "P1", gameDate: "2016-01-06", round: 1 };
const world = () => ({ household: { mirrors: [{ name: "Sophie Sterling" }] }, ventures: { ventures: [] }, countryStats: { P1: { customStats: { fortune: 1000 } } } });

test("an Advisor reply to talk is filed without its lasting changes, which wait as a proposal", async () => {
  const reply = "It could be glorious.\n[VENTURES] add | name: Northgate Robotics | kind: other";
  const apply = await prepareHouseholdFiling(reply, { advisor: true, asked: "Should I start a robotics company?" }, game);
  const out = apply(world());
  assert.equal(out.world.ventures.ventures.length, 0);
  assert.equal(out.world.advisorOrders.proposals[0].status, "held");
  assert.match(out.reply, /Say "do it" to go ahead/);
});

test("an Advisor reply to an order files its lines, and its [ORDER] lines only through the game's parser", async () => {
  const reply = "Done.\n[ORDER] invite Sophie for Friday\n[ORDER] conjure a dragon";
  const apply = await prepareHouseholdFiling(reply, { advisor: true, asked: "Invite Sophie for Friday and get me a dragon." }, game);
  const out = apply(world());
  assert.equal(commitmentsOf(out.world, "P1").length, 1);
  assert.doesNotMatch(out.reply, /\[ORDER\]/);
  assert.match(out.reply, /Not done \(not something I can do directly\): conjure a dragon/);
});

// BUGS.md B-41 (HazePURPLEx, 22 December 2026).
test("a purchase he says he makes is paid and kept whatever words he uses; one the Advisor marks as only asked waits for do it", async () => {
  const buy = "[CHARACTER] item add | name: Silver watch | price: 400";
  const start = () => ({ ...world(), character: { possessions: [], settings: { fortuneStat: "fortune" } } });
  const said = async (asked, reply) => (await prepareHouseholdFiling(reply, { advisor: true, asked }, game))(start());
  const done = await said("I buy the silver watch, I don't haggle. What time is it?", `He wraps it. Ten past four.\n${buy}`);
  assert.equal(fortuneOf(done.world, "P1"), 600);
  assert.equal(done.world.character.possessions[0].name, "Silver watch");
  assert.doesNotMatch(done.reply, /do it|\[CHARACTER\]/);
  const waits = await said("Maybe I'll buy the silver watch.", `It is £400.\n[ONLY ASKED]\n${buy}`);
  assert.equal(fortuneOf(waits.world, "P1"), 1000);
  assert.deepEqual(waits.world.advisorOrders.proposals[0].lines, [buy]);
  assert.match(waits.reply, /It is £400\.[\s\S]*Say "do it" to go ahead/);
  assert.doesNotMatch(waits.reply, /ONLY ASKED/);
  // Held even where the caller does not know what he asked.
  assert.equal(fortuneOf((await said(null, `[ONLY ASKED]\n${buy}`)).world, "P1"), 1000);
});

test("streets he says he takes are taken from chat; ones he only asks about wait for do it", async () => {
  const start = () => ({ ...world(), character: { cash: 1e6, possessions: [], settings: { fortuneStat: "fortune" } } }), buy = "[LEDGER] streets | do: buy | where: Sutton";
  const said = async (asked, reply) => (await prepareHouseholdFiling(reply, { advisor: true, asked }, game))(start());
  const done = await said("I buy Sutton off them.", `They take the money.\n${buy}`);
  assert.equal(done.world.character.turf[0].name, "Sutton");
  assert.equal(done.world.character.cash, 1e6 - 72000);
  assert.doesNotMatch(done.reply, /\[LEDGER\]/);
  assert.equal(done.world.circle.people[0].name, "Tobias Hill");
  const waits = await said("What would Sutton cost me?", `A year of what it brings.\n[ONLY ASKED]\n${buy}`);
  assert.equal(waits.world.character.cash, 1e6);
  assert.match(waits.reply, /Say "do it" to go ahead/);
});
