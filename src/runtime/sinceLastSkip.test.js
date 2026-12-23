// What he did in the chat since the last time skip (sinceLastSkip.js), and what his Advisor says has happened, put on his
// Actions (GameUI/advisorActionReview.js, advisorActionApproval.js). BUGS.md B-58, his own game, 2026-12-23.
// Run with: node --test src/runtime/sinceLastSkip.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { runDays } from "./countryDays.js";
import { withStatPushes } from "./countrySums.js";
import { normalizeActionEntry } from "./gameState.js";
import { doneInChat, sinceLastSkipBlock } from "./sinceLastSkip.js";
import { fileVoteReply } from "./votes.js";
import { approveAdvisorAction, cancelApprovedAdvisorAction } from "../Game/GameUI/advisorActionApproval.js";
import { advisorActionCardState, happenedProposals } from "../Game/GameUI/advisorActionReview.js";

const UK = "United Kingdom", date = "2016-05-12";
const beats = [{ id: "cal-2016-06-24-britain-votes-to-leave-the-eu", date: "2016-06-24" }];
const world = () => ({ person: { home: UK }, politicalActors: { schemaVersion: 1, byPolity: { [UK]: { government: { approval: 42, stability: 80, headOfGovernment: "David Cameron", rulingPartyIds: [] }, parties: [] } } } });
const tell = (w, ...lines) => { const done = fileVoteReply(w, lines.join("\n"), { date, beats }); return withStatPushes(done.world, done.stats, date); };

test("the next skip is told what he did in the chat, in its own words, once", () => {
  const w = tell(world(), "[PUSH] side: Remain | size: large | what: Faked tapes of Farage reach the Mail | secret: yes", "[PUSH] side: Remain | size: medium | what: A dossier on his money | as: Ghost",
    "[COUNTRY] part: order | way: down | size: medium | why: The Prime Minister is shot", "[COUNTRY] part: leader | way: down | size: large | why: the Prime Minister is shot");
  assert.deepEqual(doneInChat(w, date).map((row) => row.what), ["Faked tapes of Farage reach the Mail", "A dossier on his money", "The Prime Minister is shot"], "one line for one thing");
  const said = sinceLastSkipBlock(w, { date });
  assert.match(said, /^\[What he did on 12 May 2016, already done\]/);
  assert.match(said, /- Faked tapes of Farage reach the Mail, for Remain \(nobody knows it was him\)\n- A dossier on his money, for Remain \(as Ghost\)\n- The Prime Minister is shot$/);
  assert.ok(said.length < 460, String(said.length));
  assert.equal(sinceLastSkipBlock(runDays(w, { from: date, to: "2016-06-01", beats }).world, { date: "2016-06-01" }), "", "not again in the one after");
});

test("nothing done, nothing said; what a skip itself did on its last day is not his from the chat", () => {
  assert.equal(sinceLastSkipBlock(world(), { date }), "");
  const skipped = runDays(world(), { from: "2016-05-01", to: date, beats, given: { pushes: [{ side: "Remain", size: "large", what: "an advert", date, vote: "EU referendum" }], stats: [{ country: UK, stat: "order", way: "down", size: "small", what: "a riot", date }] } }).world;
  assert.equal(sinceLastSkipBlock(skipped, { date }), "");
});

test("what a reply says has happened goes on his Actions as done, once, and its Undo takes it off", async () => {
  const messageId = "advisor-reply-aaaaaaaa-1111";
  const summary = { title: "Farage resigns over leaked tapes", text: "Farage resigns over leaked tapes\nHe stands down.", happened: true };
  let actions = [];
  const proposals = happenedProposals([summary, summary], messageId, actions, { round: 3, from: 1 });
  assert.deepEqual(proposals.map(({ id, happened }) => [id, happened]), [["proposal-1", true]], "the same thing twice is one");
  let messages = [{ role: "advisor", id: messageId, text: "…", actionProposals: proposals }];
  const how = { threadId: "chief", messageId, proposalId: "proposal-1", readAdvisorMessages: async () => messages, normalizeAction: normalizeActionEntry,
    mutateActionsState: async (fn) => { actions = fn(actions) ?? actions; }, mutateAdvisorState: async (fn) => { messages = fn(messages); } };
  await approveAdvisorAction(how); await approveAdvisorAction(how);
  assert.deepEqual(actions.map(({ title, text, happened, status }) => ({ title, text, happened, status })), [{ ...summary, status: "planned" }]);
  assert.equal(advisorActionCardState(proposals[0], messages[0].actionReceipts["proposal-1"], actions[0]), "queued");
  assert.deepEqual(happenedProposals([summary], "advisor-reply-bbbbbbbb-2222", actions, { round: 3 }), [], "one he has there already is not added");
  await cancelApprovedAdvisorAction(how);
  assert.deepEqual(actions, []);
});
