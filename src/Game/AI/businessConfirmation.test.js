import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prepareHouseholdFiling, confirmBusinessTransfer } from "./householdFiling.js";
import { executeAdvisorCommand } from "../../runtime/advisorCommands.js";
import { normalizeWorldState } from "../../runtime/gameState.js";
import { fortuneOf } from "../../runtime/character.js";
import { undoRecordChange } from "../../runtime/recordChanges.js";

const game = { country: "P", gameDate: "2016-01-05", round: 2 };
const ctx = { chief: true, player: "P", date: game.gameDate, round: 2, id: "approval" };
const reopen = w => normalizeWorldState(JSON.parse(JSON.stringify(w)));
const initial = () => reopen({
  countryStats: { P: { customStats: { fortune: 500 } } },
  character: { businesses: [{ id: "co", name: "Nova Ltd", bank: 1000, account: true }] },
  ventures: { ventures: [{ id: "app", name: "Wave", kind: "app", stage: "growing", quality: 60 }] },
});
const line = "[CHARACTER] business money | name: Nova Ltd | amount: 200 | from: him";
const propose = async (w, lines = [line], proposalId = "ask") => {
  const apply = await prepareHouseholdFiling(["Paid.", ...lines].join("\n"), {
    advisor: true, asked: "Could I afford to do this?", proposalId,
  }, game);
  return apply(w);
};
const confirm = async (world, id = ctx.id, proposalId = "ask") => {
  const command = executeAdvisorCommand(world, "Do it", { ...ctx, id });
  return confirmBusinessTransfer(world, command, { ...ctx, id, proposalId });
};
function check(world, bank, fortune, status) {
  assert.equal(world.character.businesses[0].bank, bank);
  assert.equal(fortuneOf(world, ctx.player), fortune);
  assert.equal(world.advisorOrders.proposals.at(-1).status, status);
}

test("a held transfer, company and product update commit together in the first save, survive reload and undo together", async () => {
  const pending = await propose(initial(), [
    "[VENTURE] update | name: Wave | quality: 63",
    "[CHARACTER] business update | name: Nova Ltd | location: Leeds", line,
  ]);
  assert.match(pending.reply, /^Transfer pending/);
  const held = reopen(pending.world);
  assert.equal(held.ventures.ventures[0].quality, 60);
  check(held, 1000, 500, "held");
  const result = await confirm(held);
  const paid = reopen(result.world);
  check(paid, 1200, 300, "confirmed");
  assert.equal(result.fileLines, undefined);
  assert.equal(result.recordChangeId, ctx.id);
  assert.equal(paid.character.businesses[0].location, "Leeds");
  assert.equal(paid.ventures.ventures[0].quality, 63);
  assert.equal(paid.character.businesses[0].books.length, 1);
  assert.equal(paid.character.ledger.length, 1);
  assert.equal((await confirm(paid)).world, paid);
  const undone = reopen(undoRecordChange(paid, ctx.id).world);
  check(undone, 1000, 500, "held");
  assert.equal(undone.ventures.ventures[0].quality, 60);
  assert.equal((await confirm(undone)).world, undone);
  const again = await confirm(reopen((await propose(paid, [line], "ask2")).world), "approve2", "ask2");
  check(again.world, 1400, 100, "confirmed");
});

test("a missing account, insufficient funds, or stale confirmation leaves the proposal and every balance alone", async () => {
  for (const invalid of [line.replace("200", "501"), line.replace("Nova", "Missing"), line.replace("200", "1001").replace("from:", "to:")]) {
    const { world } = await propose(initial(), ["[CHARACTER] business update | name: Nova Ltd | location: Leeds", invalid]);
    const result = await confirm(world);
    assert.equal(result.world, world);
    assert.equal(result.fileLines, undefined);
    check(world, 1000, 500, "held");
  }
  const { world } = await propose(initial(), [line], "new");
  assert.equal((await confirm(world)).world, world);
});

test("the local Advisor awaits verification inside its guarded mutation before the legacy filing path", () => {
  const ui = readFileSync(new URL("../GameUI/advisor.jsx", import.meta.url), "utf8");
  const start = ui.indexOf("outcome = executeAdvisorCommand(world, text");
  const end = ui.indexOf("return outcome.world === world", start);
  assert.ok(start >= 0 && end > start);
  assert.match(ui.slice(start, end), /await confirmBusinessTransfer/);
});
