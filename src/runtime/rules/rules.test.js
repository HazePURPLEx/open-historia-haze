import { readFile } from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CATALOG, catalogText } from "../../../scripts/rules/build.mjs";
import { FIXED } from "../../../scripts/rules/fixed.mjs";
import { hasGuidance } from "../../Game/AI/promptGuidance.js";
import { ADULTS_ONLY } from "../bedroom.js";
import { normalizeWorldState } from "../gameState.js";
import { FAMILY, LINKS, MOSTS, NUMBERS, RELIGION, SPACE_EXOTIC, SPACE_FINDS, SPACE_GOODS, SPACE_OTHERS, STATION_NUMBERS, STEP_IN, fitsRule, keptOf, mostOf, noMore, ruleHolds, ruleNumber, takeLimits } from "./numbers.js";
import * as LISTS from "./numbers.js";
import { roomToAsk } from "../waiting.js";
import { listensAt } from "../grip.js";
import { worldProjectGate } from "../projectEngine.js";
import { withCharacterRecord } from "../character.js";
import { ANSWER_SENTINEL_DIRECTIVE } from "../../Game/AI/jsonSalvage.js";
import { RULE, applyRules, applyToLookups, applyToTalk, asHeSays, asShown, designing, rulesOfWorld, changesOf, isDeleted, loadCatalog, ruleChanges, withRule, withRuleChanges } from "./builtIn.js";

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
test("a rule that begins with what is put into it is changed in a long request at once, and only from the start of its line", () => {
  const rule = "{first}{second} {third} is said once one starts.", change = [[rule, "Mine: {third}.", []], [`${rule} Never here.`, "", []]], filler = "A line of a long request, about this and that and the other. ".repeat(60);
  const text = `${filler}\n${filler}\nThe old rule is said once one starts.\n${filler}`, long = Array(20).fill(text).join("\n"), from = performance.now();
  assert.equal(withRuleChanges(text, change), `${filler}\n${filler}\nMine: old rule.\n${filler}`);
  assert.equal(withRuleChanges(long, change).match(/Mine: old rule\./g).length, 20); assert.ok(performance.now() - from < 2000);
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
  for (const one of [...NUMBERS, ...RELIGION, ...FAMILY, ...SPACE_GOODS, ...SPACE_FINDS, ...LINKS, ...STEP_IN, ...SPACE_EXOTIC, ...SPACE_OTHERS, ...STATION_NUMBERS]) { assert.equal(ruleNumber({}, one.id), one.usual); assert.equal(ruleNumber(his(one.id, "7"), one.id), 7); assert.equal(ruleNumber(his(one.id, "lots"), one.id), one.usual); assert.equal(ruleHolds(his(one.id, ""), one.id), false); assert.ok(ruleHolds({}, one.id)); }
  assert.deepEqual([roomToAsk({}), roomToAsk(his("n-asks", "9")), roomToAsk(his("n-asks", ""))], [2, 9, 1000]); assert.deepEqual([listensAt(null), listensAt(his("n-say", "")), listensAt(his("n-say", "20"))], [60, 0, 20]);
  const plan = { durationDays: 90, monthlyCost: 1 }, opened = (world) => { const may = worldProjectGate({ world }); return Array.from({ length: 9 }, (_, i) => may({ name: `P${i}`, ownerCode: `Land ${i}`, plan })).filter((why) => why === "").length; }; assert.deepEqual([opened(null), opened(his("n-projects", "6")), opened(his("n-projects", ""))], [4, 6, 9]);
});

test("a rule is shown with the number it has here, and only a number it can have is taken", () => {
  const work = FAMILY.find(({ id }) => id === "f-work"), row = [work.id, -1, work.text, 0, work], begins = (his) => asShown(row, his).split(".")[0];
  assert.deepEqual([undefined, "25", "", "21"].map(begins), [21, 25, 21, 21].map((n) => `They take a job when they are ${n}`));
  assert.equal(asShown(["a", 0, "The game's words {x}", 0], undefined), "The game's words {x}"); assert.equal(asShown(["a", 0, "The game's words", 0], "His words"), "His words"); assert.equal(asShown(["a", 0, "The game's words", 0], ""), "The game's words");
  assert.deepEqual(["0", "25", "100", "101", "", "-1", "2.5", "1e2", "ten"].map((words) => fitsRule("f-work", words)), [true, true, true, false, false, false, true, false, false]);
  assert.deepEqual(["9", "2.5"].map((words) => fitsRule("n-asks", words)), [true, false]);
});

test("no two numbers of the game go by one name", () => {
  const rows = [...new Set(Object.values(LISTS).filter(Array.isArray).flatMap((list) => list.filter((one) => one?.id && "usual" in one)))], ids = rows.map(({ id }) => id); assert.deepEqual(ids.filter((id, n) => ids.indexOf(id) !== n), []); assert.ok(ids.length > 100);
});
test("the most of each thing: the usual where he says nothing, his where he does, none where he deleted it, and never fewer than are there", () => {
  const game = (rules) => ({ builtInRules: JSON.stringify(rules) }), rows = (n) => Array.from({ length: n }, (_, i) => ({ id: `a${i}` }));
  takeLimits({}); for (const { id, usual } of MOSTS) { assert.equal(mostOf(id), usual); assert.equal(keptOf(id), usual); }
  takeLimits(game({ "m-ais": "2" })); assert.equal(mostOf("m-ais"), 2); assert.equal(keptOf("m-ais"), 30, "nothing is thrown away");
  assert.equal(noMore("m-ais", rows(1), rows(4)).length, 2); assert.equal(noMore("m-ais", rows(3), rows(4)).length, 3); assert.equal(noMore("m-ais", rows(5), rows(5)).length, 5);
  takeLimits(game({ "m-ais": "50", "m-powers": "", "m-cast": "" })); assert.equal(mostOf("m-ais"), 50); assert.equal(mostOf("m-powers"), Infinity); assert.equal(mostOf("m-cast"), 10);
  takeLimits({}); assert.equal(mostOf("m-ais"), 30); assert.equal(keptOf("m-ais"), 50, "another world read in between loses nothing of his");
});
test("more powers than usual are kept by a world that says so, and a smaller number refuses one more", () => {
  const powers = (n) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Power ${i}` }));
  const kept = normalizeWorldState({ builtInRules: JSON.stringify({ "m-powers": "90" }), character: { powers: powers(80) } });
  assert.equal(kept.character.powers.length, 80); assert.equal(withCharacterRecord(kept.character, "powers", { name: "One more" }).powers.length, 81);
  const few = normalizeWorldState({ builtInRules: JSON.stringify({ "m-powers": "3" }), character: { powers: powers(5) } });
  assert.equal(few.character.powers.length, 5); assert.equal(withCharacterRecord(few.character, "powers", { name: "One more" }).powers.length, 5); normalizeWorldState({});
});
test("how an answer is laid out, and what is asked for in the Scenario Designer, go by what he wrote", async () => {
  const rule = catalog.rules.find((one) => one[RULE.text].startsWith("Think silently if you must")), said = ANSWER_SENTINEL_DIRECTIVE;
  assert.ok(rule); await rulesOfWorld({}); assert.equal(asHeSays(said), said);
  const world = { builtInRules: withRule({}, rule[RULE.id], "Write the line <<<JSON>>> and then the answer.") };
  await rulesOfWorld(world); assert.equal(asHeSays(said), "Write the line <<<JSON>>> and then the answer."); await rulesOfWorld({}); assert.equal(asHeSays(said), said);
  const none = (await rulesOfWorld({})).length; designing(world); assert.equal((await rulesOfWorld({})).length, none + 1); designing(null); assert.equal((await rulesOfWorld({})).length, none);
});

test("the phone's own copy of the world has the scenario's rules, so the Shop knows when cash only is deleted", async () => {
  const phone = await readFile(new URL("../../Game/GameUI/phone.jsx", import.meta.url), "utf8");
  assert.match(phone, /const world = useMemo\(\(\) => \(\{ builtInRules, /); assert.match(phone, /\[builtInRules, storedSheet/);
});
