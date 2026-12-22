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

// The owner, 22 December 2026 (BUGS.md B-35): a car's money went and the car was held, then "do it" paid for it again.
test("money lines are held with the thing they buy while he only asks", () => {
  const lines = ["[CHARACTER] earn | amount: 20000 | from: an uncle", "[CHARACTER] spend | amount: 20000 | on: Mini hatchback", "[CHARACTER] item add | name: Mini hatchback | price: 20000"];
  const { held, reply } = vetAdvisorReply(lines.join("\n"), { asked: "Should I ask my uncle for £20,000 and buy a Mini?" });
  assert.deepEqual(held, lines);
  assert.equal(reply, "");
  for (const line of ["[CHARACTER] earned | amount: 50 | from: tips", "[CHARACTER] regular | name: Rent | amount: 500 | every: month", "[CHARACTER] item give | name: Laptop | to: Mia"]) assert.ok(isLastingLine(line), line);
  // What only tells of the scene is still filed.
  for (const line of ["[CHARACTER] item wear | name: Silk suit", "[CHARACTER] health set | text: tired"]) assert.equal(isLastingLine(line), false, line);
});

test("a message that is all in quotation marks is his own; someone else's words are not", () => {
  assert.equal(classifyRequest("\"I buy a Mini for £20,000.\""), classifyRequest("I buy a Mini for £20,000."));
  assert.equal(classifyRequest("“Buy the winter coat.”"), "order");
  assert.equal(classifyRequest("\"Should I buy it?\""), classifyRequest("Should I buy it?"));
  assert.equal(classifyRequest("“Buy the whole market,” Sophie joked."), "discussion");
  assert.equal(classifyRequest("\"Buy it,\" she said. \"Buy it now.\""), "discussion");
});

// Claude C's check of B-35 (22 December 2026): most of a scene is something he does, then a question.
test("what he does in a scene that ends with a question is filed; a greeting before a question is not something he does", () => {
  const held = (asked, ...lines) => vetAdvisorReply(lines.map((line) => `[CHARACTER] ${line}`).join("\n"), { asked }).held.length;
  assert.equal(held("I give Mia the necklace. How does she react?", "item give | name: Necklace | to: Mia"), 0);
  assert.equal(held("I take Mia to dinner and pay the £90 bill. What does she say?", "spend | amount: 90 | on: dinner with Mia"), 0);
  assert.equal(held("I buy two coffees for £8. How's Mia today?", "spend | amount: 8 | on: two coffees"), 0);
  // Money stays with the thing it pays for: both wait, or neither.
  assert.equal(held("My uncle gives me £20,000 and I buy a Mini. What colour is it?", "earn | amount: 20000 | from: his uncle", "spend | amount: 20000 | on: Mini", "item add | name: Mini | price: 20000"), 3);
  assert.equal(held("Hey JAX. Should I buy a coffee?", "spend | amount: 4 | on: coffee"), 1);
  assert.equal(held("Should I buy a coffee?", "spend | amount: 4 | on: coffee"), 1);
});
