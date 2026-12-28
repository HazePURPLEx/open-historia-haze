import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chatOnlyRules } from "./promptContext.js";
import { normalizeWorldState } from "../../runtime/gameState.js";

// HazePURPLEx's scenario (2026-12-08): 37,000 characters of rules for the Advisor and three private channels were read
// by every time skip and every other task. Those now go in the chat-only rules, which only those chats read.
const world = {
  chatRules: "PART 2: THE ADVISOR",
  household: { settings: { privateChannels: ["Velvet", "Scarlet", "The Order of the Rose"] } },
};

test("the Advisor and the private channels read the chat-only rules; a leader of another power and every task do not", () => {
  assert.equal(chatOnlyRules(world, { conversation: true, speakingAs: "" }), "PART 2: THE ADVISOR", "the Advisor");
  assert.equal(chatOnlyRules(world, { conversation: true, speakingAs: "Velvet" }), "PART 2: THE ADVISOR");
  assert.equal(chatOnlyRules(world, { conversation: true, speakingAs: "The Order of the Rose" }), "PART 2: THE ADVISOR");
  assert.equal(chatOnlyRules(world, { conversation: true, speakingAs: "United Europe" }), "", "another power's leader");
  assert.equal(chatOnlyRules(world, { conversation: false }), "", "a time skip or any other task");
  assert.equal(chatOnlyRules({}, { conversation: true }), "", "a scenario with none");
});

test("the rules a prompt is given carry the chat-only rules after the main ones, for those chats alone", () => {
  const context = readFileSync(new URL("./promptContext.js", import.meta.url), "utf8");
  assert.match(context, /rulesForTurn\(normalizeString\(bundle\.world\.simulationRules\), standingTurn\) \|\| "No extra simulation rules were provided\.",\n {8}rulesForTurn\(chatOnlyRules\(bundle\.world, \{ conversation, speakingAs: respondingPolityName \}\), standingTurn\),\n {6}\]\.filter\(Boolean\)\.map\(\(rules\) => withHisName\(rules, bundle\.game\?\.country\)\)\.join\("\\n\\n"\)/);
});

test("a game keeps the chat-only rules, a new game copies them from its scenario, and the editor writes them", () => {
  assert.equal(normalizeWorldState({ chatRules: "  Only the chats.  " }).chatRules, "Only the chats.");
  assert.equal(normalizeWorldState({}).chatRules, "");
  for (const file of ["../../../server/libraryStore.js", "../../runtime/web/storeConstants.js"]) {
    assert.match(readFileSync(new URL(file, import.meta.url), "utf8"), /"simulationRules",\n[^\n]*\n {2}"chatRules",/);
  }
  const editor = readFileSync(new URL("../GameUI/DesignerRulesAIWorkspace.jsx", import.meta.url), "utf8");
  assert.match(editor, /const sections=\[GLOBAL,RULES,CHAT_RULES,LIMITS,PEOPLE,INTIMACY,\.\.\.PROMPT_EDITOR_SECTIONS\];/);
  assert.match(editor, /isDocument\(section\)\?onChange\(fieldOf\(section,segment\),/);
  const library = readFileSync(new URL("../GameUI/libraryBar.jsx", import.meta.url), "utf8");
  assert.equal((library.match(/chatRules: world\.chatRules \?\? "",/g) ?? []).length, 2);
  assert.match(library, /chatRules: editorState\.chatRules \?\? "",/);
});
