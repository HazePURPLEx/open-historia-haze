import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import catalog from "./catalog.js";
import { CHECKS, TOLD } from "./adultRules.js";
import { RULE } from "./builtIn.js";
import { FIXED_RULES } from "../sceneRules.js";
import { linesOf, textsOf } from "../../../scripts/rules/build.mjs";

const read = (file) => fs.readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
test("every check in the set is where it says, and says what sets it off and what happens", () => {
  for (const heading of FIXED_RULES) assert.ok(CHECKS.some((group) => group.heading === heading), heading);
  for (const { checks } of CHECKS) for (const { rule, sets, then, where } of checks) {
    assert.ok(rule && sets && then && where.length, rule);
    for (const [file, name] of where) assert.ok(read(file).includes(name), `${file}: ${name}`);
  }
});
test("every place in the code that asks the scene's own check is in the set", () => {
  const named = new Set(CHECKS.flatMap(({ checks }) => checks.flatMap(({ where }) => where.map(([file]) => file))));
  const asks = fs.readdirSync(new URL("..", import.meta.url), { recursive: true }).map((file) => `runtime/${String(file).replaceAll("\\", "/")}`).filter((file) => file.endsWith(".js") && !file.endsWith(".test.js") && /\b(sceneGate|adultsEligible)\(/.test(read(file)));
  assert.deepEqual(asks.filter((file) => !named.has(file) && file !== "runtime/rules/adultRules.js"), []);
});
test("what the AI is told of them: every line that is always on, each from the file it names", () => {
  const rules = new Map(catalog.rules.map((rule) => [rule[RULE.id], rule]));
  for (const rule of catalog.rules) if (rule[RULE.fixed]) assert.ok(TOLD[rule[RULE.id]], rule[RULE.text]);
  for (const [id, [when, file, name]] of Object.entries(TOLD)) { assert.ok(when && rules.has(id), id); assert.ok(textsOf(file).some(({ parts, top }) => top === name && linesOf(parts).includes(rules.get(id)[RULE.text])), `${file} ${name}`); }
});
test("nothing in the game asks the list what to do: only the page reads it", () => {
  const readers = fs.readdirSync(new URL("../..", import.meta.url), { recursive: true }).map((file) => String(file).replaceAll("\\", "/")).filter((file) => /\.jsx?$/.test(file) && !file.includes(".test.") && /rules\/adultRules\.js"/.test(read(file)));
  assert.deepEqual(readers.sort(), ["Game/GameUI/BuiltInRules.jsx", "Game/GameUI/DesignerRulesAIWorkspace.jsx"]);
});
