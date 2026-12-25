/*! Open Historia — what can and can't be generated: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/generationLimits.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GENERATION_HEADING, GENERATION_MOST, TASKS_WITHOUT_GENERATION, generationBlock, withGenerationLimits } from "./generationLimits.js";
import { withDifficultyPriority } from "./difficulty.js";
import { normalizeWorldState } from "./gameState.js";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const world = { canGenerate: "Startups\nStreet festivals", cannotGenerate: "Zombies\nAnybody called Dave" };

test("with nothing typed, nothing at all is sent", () => {
  for (const none of [null, {}, { canGenerate: "  ", cannotGenerate: "\n" }]) { assert.equal(generationBlock(none), ""); assert.deepEqual(withGenerationLimits({ systemPrompt: "Go.", taskKey: "jumpForward", world: none, staticPrefixEnd: 2 }), { systemPrompt: "Go.", staticPrefixEnd: 2 }); }
});
test("his words go as he typed them, each list only where he filled it in", () => {
  const both = generationBlock(world); assert.ok(both.includes(world.canGenerate) && both.includes(world.cannotGenerate)); assert.match(both, /CAN'T wins/); assert.match(both, /happen exactly as he wrote them/);
  assert.doesNotMatch(generationBlock({ cannotGenerate: "Zombies" }), /CAN be generated/); assert.doesNotMatch(generationBlock({ canGenerate: "Startups" }), /CAN'T be generated:/);
});
test("what makes things up is given them, once, behind the difficulty's line; what only tidies, translates or carries out his orders is not", () => {
  for (const taskKey of ["jumpForward", "advisor", "diplomacy", "projects", "rostraFeed", "phoneText", "datingProfiles", "newPerson", "interactiveCreation", "sceneBeat"]) {
    const one = withGenerationLimits({ systemPrompt: "Rules. Now.", taskKey, world, staticPrefixEnd: 6 }), lead = one.systemPrompt.length - "Rules. Now.".length; assert.ok(one.systemPrompt.startsWith(GENERATION_HEADING), taskKey); assert.equal(one.staticPrefixEnd, 6 + lead);
    assert.equal(withGenerationLimits({ ...one, taskKey, world }).systemPrompt, one.systemPrompt); assert.ok(withDifficultyPriority({ ...one, taskKey, difficulty: "standard" }).systemPrompt.includes(GENERATION_HEADING));
  }
  for (const taskKey of ["", ...TASKS_WITHOUT_GENERATION]) assert.equal(withGenerationLimits({ systemPrompt: "Go.", taskKey, world }).systemPrompt, "Go.");
});
test("every request goes through it, and a scenario, a game and both editors keep the two lists", () => {
  assert.equal((read("../Game/AI/main.jsx").match(/withGenerationLimits\(\{/g) || []).length, 2);
  const kept = normalizeWorldState({ canGenerate: "  a\r\nb ", cannotGenerate: "x".repeat(GENERATION_MOST + 50) }); assert.equal(kept.canGenerate, "a\nb"); assert.equal(kept.cannotGenerate.length, GENERATION_MOST + 50, "never cut"); assert.equal(normalizeWorldState({}).canGenerate, "");
  for (const file of ["../../server/libraryStore.js", "./web/storeConstants.js", "../multiplayer/host/projection.js", "../Game/GameUI/libraryBar.jsx"]) assert.match(read(file), /"canGenerate",\n\s*"cannotGenerate",/, file);
});
test("everything about them is on the page, word for word: nothing hidden", () => { const page = read("../Game/GameUI/DesignerRulesAIWorkspace.jsx"); assert.match(page, /Exactly what is sent/); assert.match(page, /<pre[^>]*>\{generationBlock\(form\)\}<\/pre>/); });
test("the rules for people he describes are his to change, and the writing assistant may work on all three", async () => {
  const { planPromptWriting } = await import("../Game/AI/scenarioPromptWriting.js"), form = { features: {} };
  for (const [sectionKey, segmentId] of [["generationLimits", "can"], ["generationLimits", "cannot"], ["makerRules", "rules"], ["intimacyRules", "rules"]]) { const plan = planPromptWriting({ form, scenarioId: "s", sectionKey, segmentId, current: "", mode: "draft", intent: "Keep it cheerful." }); assert.equal(plan.limit, GENERATION_MOST); }
  assert.equal(normalizeWorldState({ makerRules: " Red hair. " }).makerRules, "Red hair."); assert.match(read("../Game/GameUI/sceneStage.jsx"), /soundRules\(world\?\.makerRules\)/);
});
