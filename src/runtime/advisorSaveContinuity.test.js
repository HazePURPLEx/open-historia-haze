// Exercise the same world normaliser used when reopening a saved campaign.
import test from "node:test";
import assert from "node:assert/strict";
import { normalizeWorldState } from "./gameState.js";
import { executeAdvisorCommand } from "./advisorCommands.js";
import { settleCharacterPeriod } from "./character.js";
import { undoRecordChange } from "./recordChanges.js";

test("reopen a funded company, replay the order, run payroll and undo the original order", () => {
  const ctx = {chief:true, date:"2026-12-19", player:"UK", id:"order-1", round:2};
  const reopen = world => normalizeWorldState(JSON.parse(JSON.stringify(world)));
  const w = reopen({
    countryStats:{ UK:{ customStats:{fortune:2000} } },
    character:{
      businesses:[{id:"b1", name:"Astra", account:true, bank:0, directors:[{name:"Lee", role:"CEO", salary:36500}]}],
      ais:[{id:"a", name:"JAX", tier:"core"}],
    },
  });
  const order = "Please fund Astra with £1,000 and have JAX manage payroll for Astra now";
  const loaded = reopen(executeAdvisorCommand(w, order, ctx).world);
  assert.equal(executeAdvisorCommand(loaded, order, ctx).world, loaded);
  assert.equal(loaded.character.businesses[0].bank, 1000);
  const after = reopen(settleCharacterPeriod(loaded,"UK",ctx.date,"2026-12-26").world);
  assert.equal(after.character.businesses[0].bank, 300);
  assert.equal(after.character.businesses[0].books.length, 2);
  assert.match(after.advisorOrders.payrollReports[0].text, /JAX paid £700/);
  const back = reopen(undoRecordChange(loaded,ctx.id).world);
  assert.equal(back.countryStats.UK.customStats.fortune, 2000);
  assert.equal(back.character.businesses[0].bank, 0);
  assert.ok(!back.advisorOrders?.payroll?.length);
});
