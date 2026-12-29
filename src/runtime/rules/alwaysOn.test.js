// Run: node --test src/runtime/rules/alwaysOn.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { ADULTS_ONLY } from "../bedroom.js";
import { ALWAYS_ON, alwaysAsTold, withLastTwo } from "./alwaysOn.js";
import { ALWAYS_TOLD } from "./alwaysTold.js";
import { ALWAYS_CHANGES, ruleChanges, rulesOfWorld, withRuleChanges } from "./builtIn.js";

test("the four rules go out whole, once, whatever a scenario or an old lock says", async () => {
  assert.equal(ALWAYS_TOLD.length, 4); ALWAYS_TOLD.forEach((rule, i) => assert.ok(ALWAYS_ON.includes(`\n${i + 1}. ${rule}`)));
  for (const world of [null, {}, { builtInRules: "" }, { lockedRules: "{\"body\":\"{}\",\"signature\":\"x\"}", lockedScenario: "s" }]) {
    const changes = await rulesOfWorld(world);
    assert.equal(withRuleChanges(`Before.\n${ADULTS_ONLY}\nAfter.`, changes), `Before.\n${ALWAYS_ON}\nAfter.`);
    assert.equal(withRuleChanges(`Before.\n${ALWAYS_ON}\nAfter.`, changes), `Before.\n${ALWAYS_ON}\nAfter.`, "a text that comes by twice");
  }
  assert.equal(withRuleChanges("Nothing of the kind.", ALWAYS_CHANGES), "Nothing of the kind.");
  assert.equal(withLastTwo(""), ""); assert.equal(withLastTwo("A night."), `A night.\n${ALWAYS_TOLD[2]}\n${ALWAYS_TOLD[3]}`);
});
test("the list of built-in rules has the four as they are sent, and a rule beside them can still be changed", () => {
  for (const at of [1, 2, 3, 4]) assert.ok(ALWAYS_ON.includes(alwaysAsTold(`${at}. As it once was.`)));
  assert.equal(alwaysAsTold("Another rule."), "Another rule.");
  const changes = ruleChanges({ builtInRules: "{\"a\":\"Two.\"}" }, [["a", 0, "One."]]);
  assert.equal(withRuleChanges(`One.\n${ALWAYS_ON}`, changes), `Two.\n${ALWAYS_ON}`);
});
