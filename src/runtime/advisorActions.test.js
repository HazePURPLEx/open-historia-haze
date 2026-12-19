import test from "node:test";
import assert from "node:assert/strict";
import { advisorIntent, executeAdvisorCommand } from "./advisorCommands.js";

test("unrecognised gameplay reaches the provider, valid orders stay native", () => {
  for (const text of ["Buy a coat for £80", "I buy a suit for £500 and wear it home.",
    "I walk over to Sophie and invite her to dinner tomorrow.", "Register a robotics company and explain what a factory might cost."])
    assert.equal(advisorIntent(text), null, text);
  for (const verb of ["Register", "Establish"]) {
    const text = verb + " a robotics company and recruit a CEO.";
    assert.deepEqual(advisorIntent(text).clauses.map(step => step.domain), ["company", "recruit"]);
    const result = executeAdvisorCommand({person:{name:"Lee"}}, text, {player:"UK", date:"2016-01-01", round:1, id:"company", chief:true});
    assert.equal(result.world.advisorOrders.receipts.length, 1);
    assert.match(result.text, /robotics/i);
  }
});
