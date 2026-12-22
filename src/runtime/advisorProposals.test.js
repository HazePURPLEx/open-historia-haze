import test from "node:test";
import assert from "node:assert/strict";
import { ASKED_MARK, classifyRequest, confirmProposal, isLastingLine, vetAdvisorReply, withoutAsked, withProposal } from "./advisorProposals.js";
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

test("while he only asks, lasting changes are held; what happened in the scene is filed; repeats once", () => {
  const reply = ["Here is how it could look.", "[VENTURES] add | name: Northgate | kind: robotics", "[CHARACTER] money -5000 | robotics kit", "[HOUSEHOLD] night | Sophie Sterling", "[HOUSEHOLD] night | Sophie Sterling"].join("\n");
  const discussed = vetAdvisorReply(reply, { asked: "Should I start a robotics company with Sophie? What would it cost?" });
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

// "I buy the silver watch, I don't haggle" (HazePURPLEx, 22 December 2026, BUGS.md B-41): no word of his holds it.
test("what he says he does is filed, whatever else he says or asks", () => {
  const held = (asked, ...lines) => vetAdvisorReply(lines.map((line) => `[CHARACTER] ${line}`).join("\n"), { asked }).held.length;
  const watch = "item add | name: Silver watch | price: 400", necklace = "item give | name: Necklace | to: Mia";
  for (const asked of ["I buy the silver watch", "I buy the silver watch, I don't haggle", "I buy the silver watch and ask if she likes it", "I buy the silver watch. What time is it?", "Hey JAX. I buy the silver watch! Nice, isn't it?", "\"I buy the silver watch.\""]) assert.equal(held(asked, watch), 0, asked);
  for (const asked of ["I give Mia the necklace and wait to see if she smiles", "I give Mia the necklace. How does she react?", "I give Mia the necklace, maybe she'll wear it tonight"]) assert.equal(held(asked, necklace), 0, asked);
  assert.equal(held("My uncle gives me £20,000 and I buy a Mini. What colour is it?", "earn | amount: 20000 | from: his uncle", "spend | amount: 20000 | on: Mini", "item add | name: Mini | price: 20000"), 0);
  // Nothing but questions buys nothing, even where the Advisor wrote it down as done.
  for (const asked of ["Should I buy the silver watch?", "Can you see the watch? Could I afford it?", "Hey JAX. Should I buy the silver watch?", "“Shall I buy it?”", "Do I buy it?\nOr the gold one?"]) assert.equal(held(asked, watch), 1, asked);
});

test("what the Advisor marks as only asked waits, all of it, and the mark is not shown", () => {
  const add = "[CHARACTER] item add | name: Silver watch | price: 400", met = "[HOUSEHOLD] contact add | name: Nell | met: at the jeweller's";
  const after = vetAdvisorReply(["It is £400.", met, "", ASKED_MARK, add, "[SCHEDULE] plan | date: 2016-01-09 | what: collect it"].join("\n"), { asked: "Maybe I'll buy the silver watch." });
  assert.deepEqual(after.held, [add, "[SCHEDULE] plan | date: 2016-01-09 | what: collect it"]);
  assert.equal(after.reply, ["It is £400.", met, ""].join("\n"));
  // Only record lines: what else stands in square brackets is left where it is.
  const other = vetAdvisorReply(`${ASKED_MARK}\n[RECORDS]\n${add}\n[WARLORD'S LEDGER] enemy add | name: Kane\n[JAX] Good luck.`, { asked: "Maybe." });
  assert.deepEqual([other.held, other.reply], [[add, "[WARLORD'S LEDGER] enemy add | name: Kane"], "[RECORDS]\n[JAX] Good luck."]);
  // Set off, or in front of the one line it is about.
  assert.deepEqual(vetAdvisorReply(`**[Only asked]**\n${add}`, { asked: "Maybe." }).held, [add]);
  const front = vetAdvisorReply(`${ASKED_MARK} ${add}\n${met}`, { asked: "Maybe." });
  assert.deepEqual([front.held, front.reply], [[add], met]);
  // What it marks is not looked for again by the check of what a reply missed.
  assert.equal(withoutAsked(`It is £400.\n${ASKED_MARK}\n${add}\nShall I?`), "It is £400.\nShall I?");
});

// BUGS.md B-46: the storylines page tells him to do just this.
test("what is no plan of his to cancel goes to the Advisor; what is one is still cancelled at once", () => {
  const w = applyOrderLines(world(), ["invite Sophie for Friday"], { ...ctx, id: "m1" }).world;
  for (const said of ["Drop the Bupa offer", "Cancel the Bupa offer.", "Scrap Mia's secret", "Please drop the storyline about Bupa", "Drop the Bupa offer and invite Sophie for Saturday"]) {
    assert.equal(advisorIntent(said, w), null, said);
    assert.equal(advisorIntent(said, world()), null, said);
  }
  assert.equal(advisorIntent("Cancel that", world()), null);
  for (const [i, said] of ["Cancel Sophie's invitation", "Cancel that"].entries()) {
    assert.ok(advisorIntent(said, w), said);
    assert.match(executeAdvisorCommand(w, said, { ...ctx, id: `c${i}` }).text, /^Cancelled/, said);
  }
});

// Claude A's test of B-41 (22 December 2026): with a colon after it the mark was not seen, and the car was paid for.
test("the mark counts with a colon or a few words after it", () => {
  const item = "[CHARACTER] item add | name: Mini | price: 20000";
  for (const mark of ["[ONLY ASKED]", "[ONLY ASKED]:", "**[ONLY ASKED]:**", "[ONLY ASKED] these wait for his \"do it\""]) {
    const { held, reply } = vetAdvisorReply(`Fair price.\n${mark}\n${item}`, { asked: "maybe I'll buy the Mini" });
    assert.deepEqual([held, reply], [[item], "Fair price."], mark);
    assert.equal(withoutAsked(`Fair price.\n${mark}\n${item}`), "Fair price.", mark);
  }
  const { held, reply } = vetAdvisorReply(`Done.\n[ONLY ASKED] ${item}\n[CHARACTER] spend | amount: 4 | on: coffee`, { asked: "I buy a coffee, maybe the Mini" });
  assert.deepEqual([held, reply], [[item], "Done.\n[CHARACTER] spend | amount: 4 | on: coffee"]);
});
