import { readFile } from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CATALOG, catalogText } from "../../../scripts/rules/build.mjs";
import { FIXED } from "../../../scripts/rules/fixed.mjs";
import { ALWAYS } from "../../../scripts/rules/table.mjs";
import { hasGuidance } from "../../Game/AI/promptGuidance.js";
import { ADULTS_ONLY } from "../bedroom.js";
import { normalizeWorldState } from "../gameState.js";
import { FAMILY, FIGURES, LINKS, MOSTS, NUMBERS, RELIGION, SPACE_EXOTIC, SPACE_GOODS, SPACE_OTHERS, STATION_NUMBERS, STEP_IN, keptOf, mostOf, noMore, ruleHolds, ruleNumber, takeLimits } from "./numbers.js";
import * as LISTS from "./numbers.js";
import { roomToAsk } from "../waiting.js";
import { listensAt } from "../grip.js";
import { worldProjectGate } from "../projectEngine.js";
import { withCharacterRecord } from "../character.js";
import { ANSWER_SENTINEL_DIRECTIVE } from "../../Game/AI/jsonSalvage.js";
import { RULE, inPieces, applyRules, applyToLookups, applyToTalk, asHeSays, designing, rulesOfWorld, changesOf, isDeleted, loadCatalog, ruleChanges, withRule, withRuleChanges } from "./builtIn.js";

const catalog = await loadCatalog(), find = (start) => catalog.rules.find((rule) => rule[RULE.text].startsWith(start));
test("no secret rules: everything the code tells the AI is on the list, and the list is the code's own words", () => {
  assert.equal(fs.readFileSync(CATALOG, "utf8") === catalogText(), true, "run node scripts/rules/build.mjs");
  assert.ok(catalog.rules.length > 3000); assert.equal(new Set(catalog.rules.map((rule) => rule[RULE.id])).size, catalog.rules.length);
  const pages = new Set(["simulationRules", "chatRules", "generationLimits", "makerRules", "intimacyRules"]);
  for (const [section] of catalog.headings) assert.ok(pages.has(section) || hasGuidance(section), section);
});
test("only the four that are always on are fixed", () => {
  // (Those of the block are read from the code as the page opens. The owner may shorten any of them: a line that says the start of one stays always on.)
  const fixed = catalog.rules.filter((rule) => rule[RULE.fixed]).map((rule) => rule[RULE.text]), block = ADULTS_ONLY.split("\n");
  for (const text of fixed) assert.ok([...FIXED, ...ALWAYS].some((one) => one.startsWith(text)), text);
  for (const text of ALWAYS) assert.ok(fixed.includes(text), text);
  for (const rule of catalog.rules) assert.ok(!block.includes(rule[RULE.text]), rule[RULE.text]);
  const line = catalog.rules.find((rule) => rule[RULE.fixed] === 1), all = [...catalog.rules, ["block", 0, block[1]]];
  assert.deepEqual(ruleChanges({ builtInRules: withRule({}, line[RULE.id], "") }, catalog.rules), []);
  assert.equal(withRuleChanges(ADULTS_ONLY, ruleChanges({ builtInRules: withRule({}, "block", "") }, all)), ADULTS_ONLY, "nor by a rule with its words");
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
test("a changed rule changes in the conversation and the look-ups too, never in the AI's own answers", async () => {
  const changes = ruleChanges({ builtInRules: withRule({}, "b", "") }, [["b", 0, "Never this."]]), talk = [{ role: "user", parts: [{ text: "Never this. Two." }] }, { role: "model", parts: [{ text: "Never this. Two." }] }];
  assert.deepEqual(applyToTalk(talk, changes).map((turn) => turn.parts[0].text), ["Two.", "Never this. Two."]); assert.equal(applyToTalk(talk, []), talk);
  const execute = async () => ({ name: "Never this. A place.", hint: "Never this. Look again.", regions: [{ note: "Never this. Far." }] }), lookups = { tools: [{ name: "find", description: "Never this. Finds." }], execute };
  const his = applyToLookups(lookups, changes); assert.deepEqual(his.tools, [{ name: "find", description: "Finds." }]);
  assert.deepEqual(await his.execute({}), { name: "Never this. A place.", hint: "Look again.", regions: [{ note: "Far." }] }); assert.equal(applyToLookups(lookups, []), lookups);
});
test("what is asked again is in pieces, each changed by itself, and a few words are only changed where they stand alone", () => {
  const change = (text, his) => ruleChanges({ builtInRules: withRule({}, "a", his) }, [["a", 0, text]]);
  const turn = (part, changes) => applyToTalk([{ role: "user", parts: [part] }], changes)[0].parts[0].text;
  const part = inPieces(["It failed: ", "$.title is required.", " Try again."]);
  assert.equal(part.text, "It failed: $.title is required. Try again."); assert.equal(turn(part, change("{key} is required.", "{key} is missing.")), "It failed: $.title is missing. Try again.");
  assert.equal(withRuleChanges("Who: Nobody yet.\nNobody yet.\nThere is Nobody yet.", change("Nobody yet.", "None.")), "Who: None.\nNone.\nThere is Nobody yet.");
  assert.equal(withRuleChanges("[Wars]\nAs in [Wars] above.", change("[Wars]", "[Fighting]")), "[Fighting]\nAs in [Wars] above.");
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
  for (const one of [...NUMBERS, ...RELIGION, ...FAMILY, ...SPACE_GOODS, ...LINKS, ...STEP_IN, ...SPACE_EXOTIC, ...SPACE_OTHERS, ...STATION_NUMBERS, ...FIGURES]) { assert.equal(ruleNumber({}, one.id), one.usual); assert.equal(ruleNumber(his(one.id, "7"), one.id), 7); assert.equal(ruleNumber(his(one.id, "lots"), one.id), one.usual); assert.equal(ruleHolds(his(one.id, ""), one.id), false); assert.ok(ruleHolds({}, one.id)); }
  assert.deepEqual([roomToAsk({}), roomToAsk(his("n-asks", "9")), roomToAsk(his("n-asks", ""))], [2, 9, 1000]); assert.deepEqual([listensAt(null), listensAt(his("n-say", "")), listensAt(his("n-say", "20"))], [60, 0, 20]);
  const plan = { durationDays: 90, monthlyCost: 1 }, opened = (world) => { const may = worldProjectGate({ world }); return Array.from({ length: 9 }, (_, i) => may({ name: `P${i}`, ownerCode: `Land ${i}`, plan })).filter((why) => why === "").length; }; assert.deepEqual([opened(null), opened(his("n-projects", "6")), opened(his("n-projects", ""))], [4, 6, 9]);
});

test("no two numbers of the game go by one name", () => {
  const rows = [...new Set(Object.values(LISTS).filter(Array.isArray).flatMap((list) => list.filter((one) => one?.id && "usual" in one)))], ids = rows.map(({ id }) => id); assert.deepEqual(ids.filter((id, n) => ids.indexOf(id) !== n), []); assert.ok(ids.length > 100);
});
test("the most of each thing: the usual where he says nothing, his where he does, none where he deleted it, and never fewer than are there", () => {
  const game = (rules) => ({ builtInRules: JSON.stringify(rules) }), rows = (n) => Array.from({ length: n }, (_, i) => ({ id: `a${i}` }));
  takeLimits({}); for (const { id, usual } of MOSTS) { assert.equal(mostOf(id), usual); assert.equal(keptOf(id), usual); }
  takeLimits(game({ "m-ais": "2" })); assert.equal(mostOf("m-ais"), 2); assert.equal(keptOf("m-ais"), 30, "nothing is thrown away");
  assert.equal(noMore("m-ais", rows(1), rows(4)).length, 2); assert.equal(noMore("m-ais", rows(3), rows(4)).length, 3); assert.equal(noMore("m-ais", rows(5), rows(5)).length, 5);
  takeLimits(game({ "m-ais": "50", "m-powers": "", "m-cast": "" })); assert.equal(mostOf("m-ais"), 50); assert.equal(mostOf("m-powers"), Infinity); assert.equal(mostOf("m-cast"), Infinity);
  takeLimits({}); assert.equal(mostOf("m-ais"), 30); assert.equal(keptOf("m-ais"), 50, "another world read in between loses nothing of his");
});
test("the figures of projects, war and peace follow the world as well, and go back with the next one", async () => {
  const projects = await import("../projectEngine.js"), strikes = await import("../strikes.js"), state = await import("../gameState.js"), game = (rules) => ({ builtInRules: JSON.stringify(rules) });
  const now = () => [projects.DURATION_LEAST, projects.DURATION_MOST, projects.EFFECTS_MOST, strikes.STRIKE_COUNT_MOST, strikes.STRIKES_PER_TURN_MOST, state.PROJECT_BOARD_LIMIT];
  takeLimits({}); const usual = now(); assert.deepEqual(usual, [14, 3650, 8, 500, 16, 120]);
  takeLimits(game({ "q-days-least": "1", "q-days-most": "9000", "q-effects": "20", "q-weapons": "2000", "q-strikes": "40", "m-board": "200" })); assert.deepEqual(now(), [1, 9000, 20, 2000, 40, 200]);
  takeLimits({}); assert.deepEqual(now().slice(0, 5), usual.slice(0, 5));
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
