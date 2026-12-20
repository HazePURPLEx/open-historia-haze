import test from "node:test";
import assert from "node:assert/strict";
import { classifyRequest, confirmProposal, isLastingLine, vetAdvisorReply, withProposal } from "./advisorProposals.js";
import { advisorIntent, applyOrderLines, executeAdvisorCommand } from "./advisorCommands.js";
import { commitmentsOf } from "./commitments.js";

const ctx = { player: "P1", date: "2016-01-06", round: 1, chief: true };
const world = () => ({ household: { mirrors: [{ name: "Sophie Sterling" }] }, countryStats: { P1: { customStats: { fortune: 1000 } } } });

test("what he said decides: orders, discussion, questions and chat", () => {
  assert.equal(classifyRequest("Start a robotics company and hire a CEO."), "order");
  assert.equal(classifyRequest("Imagine starting a robotics company."), "discussion");
  assert.equal(classifyRequest("Should I start a robotics company?"), "discussion");
  assert.equal(classifyRequest("How are the Mirrors doing?"), "question");
  // Someone else's words, told: discussed, not done (the politics QA, 2026-12-20).
  assert.equal(classifyRequest("“Buy the whole market,” Sophie joked."), "discussion");
  assert.equal(classifyRequest("My friend said \"buy the winter coat for £80\"."), "discussion");
  assert.equal(classifyRequest("I buy the winter coat for £80."), "chat");
  // His own typed record line is his, not someone else's words (Astra 1's retest, 2026-12-20).
  assert.equal(classifyRequest("I'm buying the watch.\n[CHARACTER] item add | name: Watch | price: 900"), "chat");
  assert.equal(classifyRequest("Lovely evening."), "chat");
});

test("while he only discusses, lasting changes are held; what happened in the scene is filed; repeats once", () => {
  const reply = ["Here is how it could look.", "[VENTURES] add | name: Northgate | kind: robotics", "[CHARACTER] money -5000 | robotics kit", "[HOUSEHOLD] night | Sophie Sterling", "[HOUSEHOLD] night | Sophie Sterling"].join("\n");
  const discussed = vetAdvisorReply(reply, { asked: "Imagine starting a robotics company with Sophie." });
  assert.deepEqual(discussed.held, ["[VENTURES] add | name: Northgate | kind: robotics", "[CHARACTER] money -5000 | robotics kit"]);
  assert.match(discussed.reply, /\[HOUSEHOLD\] night \| Sophie Sterling/);
  assert.equal(discussed.repeats.length, 1);
  const ordered = vetAdvisorReply(reply, { asked: "Start a robotics company called Northgate." });
  assert.deepEqual(ordered.held, []);
  assert.ok(isLastingLine("[ORDER] invite Sophie for Friday"));
  // A reply the player ticked himself (no `asked`) is filed as it always was.
  assert.deepEqual(vetAdvisorReply(reply).held, []);
});

test("a held proposal is confirmed once with 'do it', the newest one only", () => {
  let w = withProposal(world(), { id: "a", player: "P1", date: ctx.date, lines: ["[VENTURES] add | name: Old"] });
  w = withProposal(w, { id: "b", player: "P1", date: ctx.date, lines: ["[VENTURES] add | name: New"] });
  assert.deepEqual(advisorIntent("OK, do it."), { confirm: true });
  const done = executeAdvisorCommand(w, "Do it", { ...ctx, id: "go" });
  assert.deepEqual(done.fileLines, ["[VENTURES] add | name: New"]);
  assert.equal(executeAdvisorCommand(done.world, "Do it", { ...ctx, id: "go" }).fileLines, undefined);
  const again = executeAdvisorCommand(done.world, "Do it", { ...ctx, id: "go2" });
  assert.match(again.text, /Nothing is waiting/);
  assert.equal(confirmProposal(done.world, "P1").lines.length, 0);
});

test("the model's [ORDER] lines go through the game's own parser: only what it can do, each step once", () => {
  const out = applyOrderLines(world(), ["invite Sophie for Friday", "transmute lead into gold", "keep my evenings free for family"], { ...ctx, id: "m1" });
  assert.equal(out.done, 2);
  assert.equal(out.refused, 1);
  assert.match(out.notes.join(" "), /Not done \(not something I can do directly\): transmute lead into gold/);
  assert.equal(commitmentsOf(out.world, "P1").length, 2);
  const again = applyOrderLines(out.world, ["invite Sophie for Friday"], { ...ctx, id: "m1" });
  assert.equal(again.done, 0);
  assert.equal(commitmentsOf(again.world, "P1").length, 2);
});
