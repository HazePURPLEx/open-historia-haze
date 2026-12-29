// Run: node --test src/runtime/rules/locks.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ADULTS_ONLY } from "../bedroom.js";
import { normalizeWorldState } from "../gameState.js";
import catalog from "./catalog.js";
import { applyRules, changesOf, normalizeBuiltInRules, ownChangesOf, ruleChanges, rulesOfWorld, withRule } from "./builtIn.js";
import { GLOBAL_HEADING, TO_WRITE, alwaysBlock, globalBlock, globalRules, lockOf, lockedRulesOf, takeGlobalRules, withGlobalRules, withLock, withToWrite } from "./locks.js";
import { mostOf, ruleHolds, ruleNumber, takeLimits } from "./numbers.js";

const A = "0123456789", B = "abcdef0123", locked = (rules) => ({ lockedRules: JSON.stringify({ body: JSON.stringify({ scenario: "s", rules }), signature: "x" }), lockedScenario: "s" });
const without = (run) => { takeGlobalRules(""); return run(); };
test("the global words win, then the scenario's locked ones, then what was changed in it", () => without(() => {
  const world = { ...locked({ [A]: "Locked.", "n-asks": "7", "n-cash": "" }), builtInRules: JSON.stringify({ [A]: "Mine.", [B]: "Mine.", "n-asks": "1", "m-wives": "3" }) };
  assert.equal(changesOf(world)[A], "Locked."); assert.equal(changesOf(world)[B], "Mine."); assert.equal(ruleNumber(world, "n-asks"), 7); assert.equal(ruleHolds(world, "n-cash"), false); assert.equal(lockOf(world, A), "scenario"); assert.equal(lockOf(world, B), "");
  takeLimits(world); assert.equal(mostOf("m-wives"), 3);
  takeGlobalRules({ number: 1, rules: { [A]: "Global.", "n-asks": "9", "m-wives": "50" } });
  assert.equal(changesOf(world)[A], "Global."); assert.equal(ruleNumber(world, "n-asks"), 9); assert.equal(mostOf("m-wives"), 50, "also where the world was taken up before the rules came in"); assert.equal(lockOf(world, A), "global"); assert.equal(ruleNumber({}, "n-asks"), 9, "in a world that says nothing");
  assert.deepEqual(ownChangesOf(world), JSON.parse(world.builtInRules)); assert.deepEqual(JSON.parse(withRule(world, B, null)), { [A]: "Mine.", "n-asks": "1", "m-wives": "3" }, "what is written back is never the locked words");
  assert.equal(normalizeBuiltInRules(world.builtInRules), withRule(world, B, "Mine.")); takeGlobalRules("");
}));
// What stands under the owner's two while the two that are the admin's to write are empty: the words of the Windows client 0.0.23.
const UNTIL = "\n3. Never a real person, under their own name or another.\n4. A no is kept to. Either of them can say no or stop at any time, and no power, drink, drug or order overrides it.";
test("with nothing locked, every request is the same to the byte, but for the two not written yet", () => without(async () => {
  const text = `Rules.\n${ADULTS_ONLY}\nEnd.`;
  const changes = await rulesOfWorld({}), once = applyRules({ systemPrompt: text }, changes).systemPrompt; assert.equal(once, `Rules.\n${ADULTS_ONLY}${UNTIL}\nEnd.`); assert.equal(applyRules({ systemPrompt: once }, changes).systemPrompt, once, "never twice"); for (const other of ["Rules.\nEnd.", ""]) assert.equal(applyRules({ systemPrompt: other }, changes).systemPrompt, other);
  assert.deepEqual(withGlobalRules({ systemPrompt: text, taskKey: "advisor", staticPrefixEnd: 4 }), { systemPrompt: text, staticPrefixEnd: 4 }); assert.equal(globalBlock(), ""); assert.equal(alwaysBlock(), ADULTS_ONLY + UNTIL);
  const world = normalizeWorldState({}); assert.ok(!Object.hasOwn(world, "lockedRules") && !Object.hasOwn(world, "lockedScenario"));
  assert.deepEqual(ruleChanges(locked({ [A]: "The game's words." }), [[A, 0, "The game's words."]]), [], "locked in the game's own words");
}));
test("the two that are always on can be put in other words, and by nothing taken out", () => without(async () => {
  const [head, one, two] = ADULTS_ONLY.split("\n"), text = `Rules.\n${ADULTS_ONLY}\nEnd.`;
  takeGlobalRules({ number: 1, always: { adults: "Everybody is an adult." } }); const sent = applyRules({ systemPrompt: text }, await rulesOfWorld({})).systemPrompt;
  assert.equal(sent, `Rules.\n${head}\n1. Adults only. Everybody is an adult.\n${two}${UNTIL}\nEnd.`);
  for (const nothing of ["", "   ", null, false, {}]) { takeGlobalRules({ number: 2, always: { adults: nothing, family: nothing }, rules: {} }); assert.equal(alwaysBlock(), ADULTS_ONLY + UNTIL); }
  // A rule of the list that is found inside one of them can be left out everywhere but there.
  for (const inside of [one.slice(3), two.slice(3), head]) assert.equal(applyRules({ systemPrompt: `${text}\n${inside}` }, ruleChanges(locked({ [A]: "" }), [[A, 0, inside]])).systemPrompt.startsWith(text), true);
  takeGlobalRules("");
}));
test("the two that are the admin's to write: until they are, today's words hold, and empty is never allowed; once they are, his stand there", () => without(async () => {
  const text = `Rules.\n${ADULTS_ONLY}\nEnd.`, sent = async () => applyRules({ systemPrompt: text }, await rulesOfWorld({})).systemPrompt, [people, no] = TO_WRITE;
  for (const nothing of ["", "  ", null, false, {}]) { takeGlobalRules({ number: 1, always: { people: nothing, no: nothing } }); assert.equal(await sent(), `Rules.\n${ADULTS_ONLY}${UNTIL}\nEnd.`); assert.equal(withToWrite("Nights."), `Nights. ${people.until} ${no.until}`); }
  takeGlobalRules({ number: 2, always: { people: "The owner's words {here} cost $1." } }); assert.equal(await sent(), `Rules.\n${ADULTS_ONLY}\n3. No real people. The owner's words {here} cost $1.\n4. ${no.until}\nEnd.`); assert.equal(withToWrite("Nights."), `Nights. No real people. The owner's words {here} cost $1. ${no.until}`); assert.equal(withToWrite(""), "");
  takeGlobalRules({ number: 3, always: { no: "Other words." } }); assert.ok((await sent()).endsWith(`3. ${people.until}\n4. A no is kept to. Other words.\nEnd.`));
  // Not a player's to take out, by a rule of the list that is found inside one of them.
  takeGlobalRules(""); const world = locked({ [A]: "" }); for (const { until } of TO_WRITE) assert.equal(applyRules({ systemPrompt: withToWrite("Nights.") }, ruleChanges(world, [[A, 0, until]])).systemPrompt, withToWrite("Nights."));
  // What is told while one is empty is in the page's list of built-in rules, and the skip is told it too. Written and not sent yet, it says so.
  // (The page reads the block itself, so the list of built-in rules has none of its lines, and nothing to go out of date.)
  const page = fs.readFileSync(new URL("../../Game/GameUI/BuiltInRules.jsx", import.meta.url), "utf8"); assert.match(page, /alwaysBlock\(now\)\.split/); assert.match(page, /withToWrite\(part, sent\)/);
  assert.equal(catalog.rules.filter(([, , , fixed]) => fixed === 2).length, 1, "the skip's line");
  for (const now of ["", { number: 4, always: { adults: "Words A.", people: "Words B." } }]) { takeGlobalRules(now); for (const line of alwaysBlock().split("\n")) assert.ok(!catalog.rules.some(([, , words]) => words === line), line); } takeGlobalRules("");
  assert.match(fs.readFileSync(new URL("../../Game/GameUI/GlobalRules.jsx", import.meta.url), "utf8"), /name=\{name\} text=""[\s\S]*unsent\("always", id\) \? NOT_SENT/); assert.match(fs.readFileSync(new URL("../../Game/AI/gameplay.js", import.meta.url), "utf8"), /if \(nights\) blocks\.push\(withToWrite\(nights\)\);/);
}));
test("a rule the admin added leads each request about the world, once, and is on the page word for word", () => without(() => {
  takeGlobalRules({ number: 1, added: [{ id: "g-1", words: "Nobody can fly." }, { id: "g-2", words: "  " }] });
  assert.equal(globalBlock(), `${GLOBAL_HEADING}\n- Nobody can fly.`); const sent = withGlobalRules({ systemPrompt: "Rules.", taskKey: "advisor", staticPrefixEnd: 3 });
  assert.equal(sent.systemPrompt, `${globalBlock()}\n\nRules.`); assert.equal(sent.systemPrompt.slice(sent.staticPrefixEnd), "es."); assert.deepEqual(withGlobalRules({ ...sent, taskKey: "advisor" }), sent);
  assert.equal(withGlobalRules({ systemPrompt: "Rules.", taskKey: "translation" }).systemPrompt, "Rules."); assert.equal(withGlobalRules({ systemPrompt: "Rules." }).systemPrompt, "Rules."); takeGlobalRules("");
  assert.match(fs.readFileSync(new URL("../../Game/GameUI/GlobalRules.jsx", import.meta.url), "utf8"), / sent = globalBlock\([\s\S]*<pre[^>]*>\{sent\}<\/pre>/);
}));
test("a scenario's draft of its locks, and what can't be read is no lock", () => without(() => {
  let world = {}; world = { lockedRules: withLock(world, A, "One.") }; world = { lockedRules: withLock(world, B, "") }; assert.deepEqual(lockedRulesOf(world), { [A]: "One.", [B]: "" }); world = { lockedRules: withLock(world, B, null) }; assert.deepEqual(lockedRulesOf(world), { [A]: "One." }); assert.equal(withLock(world, A, null), "");
  assert.deepEqual(lockedRulesOf({ lockedRules: withLock({ ...world, lockedScenario: "s" }, A, null) }), {}, "the last one of a scenario that had locks is taken out by a save");
  for (const text of ["x", "{}", "[]", '{"body":5}', '{"body":"x"}', 5, null]) assert.deepEqual(lockedRulesOf({ lockedRules: text }), {});
  const kept = normalizeWorldState(locked({ [A]: "One." })); assert.deepEqual([kept.lockedRules, kept.lockedScenario], [locked({ [A]: "One." }).lockedRules, "s"]); assert.equal(globalRules().number, 0);
}));
