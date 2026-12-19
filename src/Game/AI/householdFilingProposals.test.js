import test from "node:test";
import assert from "node:assert/strict";
import { prepareHouseholdFiling } from "./householdFiling.js";
import { commitmentsOf } from "../../runtime/commitments.js";

const game = { country: "P1", gameDate: "2016-01-06", round: 1 };
const world = () => ({ household: { mirrors: [{ name: "Sophie Sterling" }] }, ventures: { ventures: [] }, countryStats: { P1: { customStats: { fortune: 1000 } } } });

test("an Advisor reply to talk is filed without its lasting changes, which wait as a proposal", async () => {
  const reply = "It could be glorious.\n[VENTURES] add | name: Northgate Robotics | kind: other";
  const apply = await prepareHouseholdFiling(reply, { advisor: true, asked: "Imagine starting a robotics company." }, game);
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
