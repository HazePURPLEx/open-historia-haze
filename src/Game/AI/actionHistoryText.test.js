// Run: node --test src/Game/AI/actionHistoryText.test.js
//
// The jump templates say "Orders from earlier rounds, already carried out" and
// the advisor's "excluding the current round" over PLAYER_EVERY_ACTION_NOT_PREVIOUS,
// which rendered every action, this round's live orders included. A skip could
// read a planned order as already done, or carry it out twice (S01#10).
import test from "node:test";
import assert from "node:assert/strict";

import defaultPrompts from "./defaultPrompts.json" with { type: "json" };
import { buildActionHistoryText, buildPromptContext, renderTemplate, resolveHelperValues } from "./promptContext.js";

const actions = [
  { id: "a1", title: "Annex the border strip", text: "Annex the border strip", status: "resolved" },
  { id: "a2", title: "Open talks with Poland", text: "Open talks with Poland", kind: "chat", status: "resolved" },
  { id: "a3", title: "Raise the reserves", text: "Raise the reserves", status: "planned" },
];

test("the resolved history leaves this round's orders out", () => {
  const text = buildActionHistoryText(actions, { includeResolved: true, includePlanned: false });
  assert.match(text, /Annex the border strip \[resolved\]/);
  assert.match(text, /Open talks with Poland \[resolved\]/);
  assert.doesNotMatch(text, /Raise the reserves/);
});

test("the full history still carries every order", () => {
  assert.match(buildActionHistoryText(actions, { includeResolved: true }), /Raise the reserves/);
});

test("with nothing resolved yet, it says so", () => {
  assert.equal(
    buildActionHistoryText([actions[2]], { includeResolved: true, includePlanned: false }),
    "No actions from earlier rounds have been resolved yet.",
  );
});

test("the 'not previous' helper renders the resolved history, and 'this round' the planned orders", async () => {
  const variables = await buildPromptContext({ actions, game: { gameDate: "2016-01-01" }, world: {}, events: [], chats: [], advisor: [] }, { requiredKeys: ["resolvedActions", "plannedActions"] });
  const helpers = resolveHelperValues(defaultPrompts.helpers, variables, {
    includeKeys: ["PLAYER_EVERY_ACTION_NOT_PREVIOUS", "PLAYER_ACTIONS_THIS_ROUND"],
  });
  assert.doesNotMatch(helpers.PLAYER_EVERY_ACTION_NOT_PREVIOUS, /Raise the reserves/);
  assert.match(helpers.PLAYER_EVERY_ACTION_NOT_PREVIOUS, /Annex the border strip/);
  assert.match(helpers.PLAYER_ACTIONS_THIS_ROUND, /Raise the reserves/);

  const line = renderTemplate("Orders from earlier rounds, already carried out: ${PLAYER_EVERY_ACTION_NOT_PREVIOUS}", helpers);
  assert.doesNotMatch(line, /Raise the reserves/);
});

test("a skip's orders this round carry their ids, which the focus names them by; other tasks' do not", async () => {
  assert.match(buildActionHistoryText(actions, { ids: true }), /^- \[a3\] \(action, happens as written\) Raise the reserves: Raise the reserves$/m);
  assert.doesNotMatch(buildActionHistoryText(actions, { includeResolved: true, ids: true }), /\[a1\]/, "only a live order is cited by id");
  const bundle = { actions, game: { gameDate: "2016-01-01" }, world: {}, events: [], chats: [], advisor: [] };
  const skip = await buildPromptContext(bundle, { requiredKeys: ["plannedActions"], taskKey: "jumpForward" });
  assert.match(skip.plannedActions, /\[a3\] \(action, happens as written\) Raise the reserves/);
  const advice = await buildPromptContext(bundle, { requiredKeys: ["plannedActions"], taskKey: "actions" });
  assert.doesNotMatch(advice.plannedActions, /\[a3\]/);
});

// "When i submit actions they dont seem to appear in events" (HazePURPLEx, 2026-12-15): what others did, sent as his
// orders, was played as his attempts and set aside. One marked as already happened is told apart, as done.
test("It happened: an [EVENT SUMMARY] pasted is one by itself, kept, and told to the skip as done, apart from his orders", async () => {
  const { happenedOrder } = await import("../../runtime/actionEdit.js");
  const { normalizeActionEntry } = await import("../../runtime/gameState.js");
  const { buildHappenedOrdersBlock, buildActionHistoryText } = await import("./promptContext.js");
  const pasted = "[EVENT SUMMARY]\nWashington says it would welcome Zandar Zandarian\nOn 6 April 2016 the State Department said publicly that it would welcome him.";
  const made = happenedOrder(pasted);
  assert.deepEqual(made, { text: "Washington says it would welcome Zandar Zandarian\nOn 6 April 2016 the State Department said publicly that it would welcome him.", title: "Washington says it would welcome Zandar Zandarian", happened: true });
  assert.equal(happenedOrder("Buy a flat in Hackney"), null, "an order is an order");
  assert.equal(happenedOrder("**[Event Summary]** Something")?.text, "Something", "set off in bold too");
  const action = normalizeActionEntry({ id: "a-1", kind: "action", source: "manual", status: "planned", ...made });
  assert.equal(action.happened, true);
  const order = normalizeActionEntry({ id: "a-2", kind: "action", source: "manual", status: "planned", text: "Buy a flat in Hackney" });
  assert.equal(order.happened, undefined);
  const block = buildHappenedOrdersBlock([action, order]);
  // (2026-12-21, the owner's call: his other Actions are no longer judged either, and come in a block of their own first.)
  const [ahead, done] = block.split("\n\n");
  assert.match(done, /^\[What Already Happened This Period — the player's records\]\nThese are not his orders or attempts\. Each already happened, exactly as written/);
  assert.match(done, /- \[a-1\] Washington says it would welcome Zandar Zandarian: Washington says/);
  assert.doesNotMatch(done, /Hackney/, "his own orders are not in it");
  assert.match(ahead, /^\[His Actions This Period — they happen exactly as written\]\n/);
  assert.match(ahead, /- \[a-2\] Buy a flat in Hackney$/m);
  assert.doesNotMatch(ahead, /Washington/);
  assert.match(buildHappenedOrdersBlock([order]), /^\[His Actions This Period — they happen exactly as written\]/);
  assert.equal(buildHappenedOrdersBlock([{ ...action, status: "resolved" }]), "", "only what this skip carries out");
  assert.match(buildActionHistoryText([action, order], { ids: true }), /\[a-1\] \(it happened, as written\)/);
  assert.match(buildActionHistoryText([action, order], { ids: true }), /\[a-2\] \(action, happens as written\)/);
});

// "Actions are fundamentally bugged... the advisor treats them as fake news" (HazePURPLEx, 2026-12-21): every Action
// happens exactly as written, in every scenario and at every difficulty, figures included.
test("every Action is an author instruction: the skip, the difficulty, the Advisor's Action tab and venture numbers say so", async () => {
  const { buildHappenedOrdersBlock } = await import("./promptContext.js");
  const { normalizeActionEntry } = await import("../../runtime/gameState.js");
  const { difficultyPriorityBlock } = await import("../../runtime/difficulty.js");
  const { typedAdvisorRequestDirective } = await import("./advisorRequestModes.js");
  const review = normalizeActionEntry({ id: "z-1", kind: "action", status: "planned", title: "Z-ed reviewed", text: "A YouTube review calls Z-ed better than almost every other AI; users rise by almost 25,000" });
  const chat = normalizeActionEntry({ id: "c-1", kind: "chat", status: "planned", text: "Talk to Paris" });
  const block = buildHappenedOrdersBlock([review, chat]);
  assert.match(block, /never fails, is never only partly done, delayed, made smaller or undone/);
  assert.match(block, /- \[z-1\] Z-ed reviewed: A YouTube review .*25,000/);
  assert.doesNotMatch(block, /Talk to Paris/, "a chat to open is no event");
  for (const level of ["very-easy", "medium", "very-hard"]) assert.match(difficultyPriorityBlock(level), /the player's Actions \(his queued orders\) are his author instructions, and each happens exactly as he wrote it/);
  assert.match(typedAdvisorRequestDirective("action"), /Never shrink, correct or replace them with the records' numbers/);
  assert.doesNotMatch(typedAdvisorRequestDirective("letter"), /author instruction/);
  const { readFileSync } = await import("node:fs");
  const ventures = readFileSync(new URL("../../runtime/ventures.js", import.meta.url), "utf8");
  assert.match(ventures, /an EVENT > or an Action of his/);
  // (Said once for every record, his ventures among them: hisActionLines.js hisRecordsBlock.)
  assert.match(readFileSync(new URL("../../runtime/hisActionLines.js", import.meta.url), "utf8"), /It is then his own word, past any limit told elsewhere/);
});
