import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CATALOG, catalogText } from "../../../scripts/rules/build.mjs";
import { FIXED } from "../../../scripts/rules/fixed.mjs";
import { hasGuidance } from "../../Game/AI/promptGuidance.js";
import { ADULTS_ONLY } from "../bedroom.js";
import { normalizeWorldState } from "../gameState.js";
import { NUMBERS, ruleHolds, ruleNumber } from "./numbers.js";
import { roomToAsk } from "../waiting.js";
import { listensAt } from "../grip.js";
import { worldProjectGate } from "../projectEngine.js";
import { RULE, applyRules, applyToLookups, applyToTalk, changesOf, isDeleted, loadCatalog, ruleChanges, withRule, withRuleChanges } from "./builtIn.js";

const catalog = await loadCatalog(), find = (start) => catalog.rules.find((rule) => rule[RULE.text].startsWith(start));
test("no secret rules: everything the code tells the AI is on the list, and the list is the code's own words", () => {
  assert.equal(fs.readFileSync(CATALOG, "utf8") === catalogText(), true, "run node scripts/rules/build.mjs");
  assert.ok(catalog.rules.length > 3000); assert.equal(new Set(catalog.rules.map((rule) => rule[RULE.id])).size, catalog.rules.length);
  const pages = new Set(["simulationRules", "chatRules", "generationLimits", "makerRules", "intimacyRules"]);
  for (const [section] of catalog.headings) assert.ok(pages.has(section) || hasGuidance(section), section);
});
test("only the four that are always on are fixed", () => {
  const fixed = catalog.rules.filter((rule) => rule[RULE.fixed]).map((rule) => rule[RULE.text]);
  assert.deepEqual([...FIXED].filter((text) => !fixed.includes(text)), [], "each is still said by the code");
  assert.equal(ADULTS_ONLY.split("\n").length, 6);
  const world = { builtInRules: withRule({}, find("1. Only adults, 18 or over.")[RULE.id], "") };
  assert.deepEqual(ruleChanges(world, catalog.rules), []);
  const small = ruleChanges({ builtInRules: withRule({}, "a", "") }, [["a", 0, "No family."], ["f", 0, "2. No family.", 1]]);
  assert.equal(withRuleChanges("2. No family.\nNo family.\nEnd.", small), "2. No family.\nEnd.");
});
test("a rule he changes or deletes goes out as he has it, and with nothing changed nothing is touched", () => {
  const rule = ["a1", 0, "- {name} pays {money} a month, never more."], text = "Rules:\n- Rowan Marsh pays £5 a month, never more.\n- Another.\nEnd.";
  const change = (his) => ruleChanges({ builtInRules: withRule({}, "a1", his) }, [rule]);
  assert.equal(withRuleChanges(text, change("- {name} pays whatever he likes, not {money}.")), "Rules:\n- Rowan Marsh pays whatever he likes, not £5.\n- Another.\nEnd.");
  assert.equal(withRuleChanges(text, change("")), "Rules:\n- Another.\nEnd."); assert.equal(withRuleChanges(text, []), text);
  assert.deepEqual(change(rule[2]), [], "his words the same as the game's");
  const inside = ruleChanges({ builtInRules: withRule({}, "b", "") }, [["b", 0, "Never this."]]);
  assert.equal(withRuleChanges("One. Never this. Two.", inside), "One. Two."); assert.equal(withRuleChanges("- Never this.\nTwo.", inside), "Two.");
  const prompt = "Never this. Kept.\n---\nNever this. Live.", end = prompt.indexOf("---"), tool = { name: "x", schema: { type: "object", description: "Never this. A form." } };
  const sent = applyRules({ systemPrompt: prompt, staticPrefixEnd: end, sharedPrefixEnd: null, tool }, inside);
  assert.equal(sent.systemPrompt, "Kept.\n---\nLive."); assert.equal(sent.systemPrompt.slice(sent.staticPrefixEnd), "---\nLive."); assert.equal(sent.tool.schema.description, "A form."); assert.equal(sent.tool.schema.type, "object");
});
test("a changed rule changes in the conversation and the look-ups too, never in the AI's own answers", () => {
  const changes = ruleChanges({ builtInRules: withRule({}, "b", "") }, [["b", 0, "Never this."]]), talk = [{ role: "user", parts: [{ text: "Never this. Two." }] }, { role: "model", parts: [{ text: "Never this. Two." }] }];
  assert.deepEqual(applyToTalk(talk, changes).map((turn) => turn.parts[0].text), ["Two.", "Never this. Two."]); assert.equal(applyToTalk(talk, []), talk);
  const execute = () => "", lookups = { tools: [{ name: "find", description: "Never this. Finds." }], execute };
  assert.deepEqual(applyToLookups(lookups, changes), { tools: [{ name: "find", description: "Finds." }], execute }); assert.equal(applyToLookups(lookups, []), lookups);
});
test("every rule on the list can be found, changed and deleted in the words the game sends", () => {
  let missed = 0;
  for (const rule of catalog.rules) {
    if (rule[RULE.fixed]) continue;
    const said = rule[RULE.text].replace(/\{([^{}\n]*)\}/g, "Some Thing"), out = withRuleChanges(`Before.\n${said}\nAfter.`, [[rule[RULE.text], ""]]);
    if (out !== "Before.\nAfter.") { missed += 1; if (missed < 5) console.log(rule[RULE.text].slice(0, 200), "→", out.slice(0, 200)); }
  }
  assert.equal(missed, 0);
});
test("a scenario and a game made from it keep his changes, and an Undo of one is the game's own words again", () => {
  const his = withRule({ builtInRules: withRule({}, "b2", "") }, "a1", "Mine.");
  assert.equal(his, '{"a1":"Mine.","b2":""}'); assert.equal(normalizeWorldState({ builtInRules: his }).builtInRules, his); assert.equal(normalizeWorldState({}).builtInRules, "");
  assert.equal(normalizeWorldState({ builtInRules: "not a list" }).builtInRules, ""); assert.deepEqual(changesOf({ builtInRules: his }), { a1: "Mine.", b2: "" });
  assert.ok(isDeleted({ builtInRules: his }, "b2") && !isDeleted({ builtInRules: his }, "a1")); assert.equal(withRule({ builtInRules: '{"a1":"Mine."}' }, "a1", null), "");
  for (const file of ["../../../server/libraryStore.js", "../web/storeConstants.js", "../../multiplayer/host/projection.js", "../../Game/GameUI/libraryBar.jsx"]) assert.match(fs.readFileSync(new URL(file, import.meta.url), "utf8"), /"intimacyRules",\n\s*"builtInRules",/, file);
  assert.equal((fs.readFileSync(new URL("../../Game/AI/main.jsx", import.meta.url), "utf8").match(/await rulesOfWorld\(world\)/g) || []).length, 2, "both ways out");
});
test("the numbers in the code are his as well: as they were, changed, or gone", () => {
  const his = (id, text) => ({ builtInRules: withRule({}, id, text) });
  for (const one of NUMBERS) { assert.equal(ruleNumber({}, one.id), one.usual); assert.equal(ruleNumber(his(one.id, "7"), one.id), 7); assert.equal(ruleNumber(his(one.id, "lots"), one.id), one.usual); assert.equal(ruleHolds(his(one.id, ""), one.id), false); assert.ok(ruleHolds({}, one.id)); }
  assert.deepEqual([roomToAsk({}), roomToAsk(his("n-asks", "9")), roomToAsk(his("n-asks", ""))], [2, 9, 1000]); assert.deepEqual([listensAt(null), listensAt(his("n-say", "")), listensAt(his("n-say", "20"))], [60, 0, 20]);
  const plan = { durationDays: 90, monthlyCost: 1 }, opened = (world) => { const may = worldProjectGate({ world }); return Array.from({ length: 9 }, (_, i) => may({ name: `P${i}`, ownerCode: `Land ${i}`, plan })).filter((why) => why === "").length; }; assert.deepEqual([opened(null), opened(his("n-projects", "6")), opened(his("n-projects", ""))], [4, 6, 9]);
});
