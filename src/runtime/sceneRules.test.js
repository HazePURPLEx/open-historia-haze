import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import JSZip from "jszip";
import { SCENE_RULES_HEADING, sceneRulesBlock, withSceneRules } from "./sceneRules.js";
import { normalizeWorldState } from "./gameState.js";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8"), world = { intimacyRules: "Nobody drunk or high\nCandles, always" };
test("his rules for intimacy scenes go to the Advisor and with a scene, and with nothing else, word for word; none, and nothing goes", () => {
  for (const taskKey of ["advisor", "sceneBeat", "sceneEnd"]) { const one = withSceneRules({ systemPrompt: "Go. Now.", taskKey, world, staticPrefixEnd: 3 }); assert.equal(one.systemPrompt, `${SCENE_RULES_HEADING}\n${world.intimacyRules}\n\nGo. Now.`); assert.equal(one.systemPrompt.slice(0, one.staticPrefixEnd).endsWith("Go."), true); assert.equal(withSceneRules({ ...one, taskKey, world }).systemPrompt, one.systemPrompt, "once"); }
  for (const [taskKey, his] of [["jumpForward", world], ["", world], ["sceneBeat", {}], ["sceneBeat", { intimacyRules: " \n" }], ["sceneBeat", null]]) assert.deepEqual(withSceneRules({ systemPrompt: "Go.", taskKey, world: his, staticPrefixEnd: 2 }), { systemPrompt: "Go.", staticPrefixEnd: 2 });
  assert.equal((read("../Game/AI/main.jsx").match(/withSceneRules\(\{/g) || []).length, 2, "both ways out");
});
test("a scenario, a game and the editor keep them, and all of it is on the page", () => {
  assert.equal(normalizeWorldState(world).intimacyRules, world.intimacyRules); assert.equal(normalizeWorldState({}).intimacyRules, "");
  for (const file of ["../../server/libraryStore.js", "./web/storeConstants.js", "../multiplayer/host/projection.js", "../Game/GameUI/libraryBar.jsx"]) assert.match(read(file), /"makerRules",\n\s*"intimacyRules",/, file);
  const page = read("../Game/GameUI/DesignerRulesAIWorkspace.jsx"); for (const shown of [/\{sceneRulesBlock\(form\)\}<\/pre>/, /\{CHECKED_TOO\}/]) assert.match(page, shown); assert.equal(page.split('{CHECKED_TOO}').length, 2);
});
test("they stand written in Roboticist 6.7 and Rise to Power", async () => {
  for (const name of ["Fate-London-Roboticist-6.7", "Fate-Rise-to-Power-1.2"]) { const zip = await JSZip.loadAsync(fs.readFileSync(new URL(`../../scenarios/${name}-Scenario.zip`, import.meta.url))), kept = JSON.parse(await zip.file("scenario.json").async("string")).data.world; assert.equal(kept.intimacyRules, "Nobody drunk or high\nNo real politicians, or anybody else real", name); assert.match(kept.makerRules, /\nCan not use real people$/, name); assert.equal(sceneRulesBlock(kept).split("\n").length, 3); }
});
