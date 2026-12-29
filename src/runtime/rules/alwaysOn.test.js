// Run: node --test src/runtime/rules/alwaysOn.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { ADULTS_ONLY } from "../bedroom.js";
import { ALWAYS_ON, alwaysAsTold, withLastTwo } from "./alwaysOn.js";
import { ALWAYS_TOLD } from "./alwaysTold.js";
import { ALWAYS_CHANGES, ruleChanges, rulesOfWorld, withRuleChanges } from "./builtIn.js";

test("the four rules go out whole, once, whatever a scenario or an old lock says", async () => {
  assert.equal(ALWAYS_TOLD.length, 4);
  const filled = ALWAYS_TOLD.filter((rule) => rule.trim()); assert.equal(ALWAYS_ON, [ADULTS_ONLY.split("\n")[0], ...filled.map((rule, i) => `${i + 1}. ${rule}`)].join("\n"));
  for (const world of [null, {}, { builtInRules: "" }, { lockedRules: "{\"body\":\"{}\",\"signature\":\"x\"}", lockedScenario: "s" }]) {
    const changes = await rulesOfWorld(world);
    assert.equal(withRuleChanges(`Before.\n${ADULTS_ONLY}\nAfter.`, changes), `Before.\n${ALWAYS_ON}\nAfter.`);
    assert.equal(withRuleChanges(`Before.\n${ALWAYS_ON}\nAfter.`, changes), `Before.\n${ALWAYS_ON}\nAfter.`, "a text that comes by twice");
  }
  assert.equal(withRuleChanges("Nothing of the kind.", ALWAYS_CHANGES), "Nothing of the kind.");
  assert.equal(withLastTwo(""), ""); assert.equal(withLastTwo("A night."), ["A night.", ...ALWAYS_TOLD.slice(2).filter((rule) => rule.trim())].join("\n"));
});
test("the list of built-in rules has the four as they are sent, and a rule beside them can still be changed", () => {
  ALWAYS_TOLD.forEach((rule, i) => { const said = alwaysAsTold(`${i + 1}. As it once was.`); assert.ok(rule.trim() ? said.endsWith(rule) && ALWAYS_ON.includes(said) : said === ""); });
  assert.equal(alwaysAsTold("Another rule."), "Another rule.");
  const changes = ruleChanges({ builtInRules: "{\"a\":\"Two.\"}" }, [["a", 0, "One."]]);
  assert.equal(withRuleChanges(`One.\n${ALWAYS_ON}`, changes), `Two.\n${ALWAYS_ON}`);
});
