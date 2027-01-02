// What players see while the Liss wait: nothing of them. The tests run without a build, so without the switch.
import assert from "node:assert/strict";
import { test } from "node:test";
import { lissOpen, madeOpen } from "./madeSwitch.js";
import { RULE, loadCatalog } from "../rules/builtIn.js";
import { GREAT_HOMES } from "./age/homes.js";

test("without the word at the build neither is open", () => { assert.equal(lissOpen(), false); assert.equal(madeOpen(), false); });
test("both sentences about prison are still those the rules page leaves out", async () => {
  const { rules } = await loadCatalog(), text = (id) => rules.find((rule) => rule[RULE.id] === id)?.[RULE.text];
  assert.match(text("b0cfb2d398"), /prison of \{people\}/); assert.match(text("8c6bfacaac"), /prisonEscape/);
  assert.equal(rules.filter((rule) => /prison of \{people\}|prisonEscape/.test(rule[RULE.text])).length, 2);
});
test("the home of the Liss is still the world everything of theirs stands by", () => { assert.equal(GREAT_HOMES["p:r165-3:3"].people, "liss"); });
