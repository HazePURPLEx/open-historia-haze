import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeEvents, normalizeWorldState } from "./gameState.js";
import { pendingPublicStatements, publicStatementContext, settleStatements, STATEMENT_CARRY_MOST } from "./publicCommunications.js";

// HazePURPLEx's game 16 (2026-12-08): the Protector's statement to the United States, the Commonwealth and the world
// got no event in the skip after it; statements were "no mandatory reaction". Each now gets an answer, cited by its id,
// and one a skip passes over is carried to the next.
const statement = (draftId, round) => ({
  id: `event-publication-${draftId}`, date: "2016-03-16", source: "player-publication",
  publicStatement: { title: "The Protector's Answer", body: "You asked me for the light.", audience: { kind: "worldwide", target: "" }, audienceLabel: "International community", issuer: "Zandar", polity: "New Republica", round, draftId },
});

test("each statement must be answered, by an event citing its id", () => {
  const text = publicStatementContext([statement("pub-1", 14)], { simulationHistory: [{ mode: "jump", round: 13 }] }, { round: 14 }, { onlyPending: true });
  assert.match(text, /each gets an answer this period: at least one event showing how the audience it addressed/);
  assert.match(text, /lists the statement's id in impacts\.statementIds/);
  assert.doesNotMatch(text, /no mandatory reaction/);
});

test("a statement no event answered is carried to the next skip, marked, and let go after the last carry", () => {
  const events = [statement("pub-1", 14), statement("pub-2", 14)];
  const world = { simulationHistory: [{ mode: "jump", round: 13 }] };
  const pending = pendingPublicStatements(events, world, { round: 14 });
  assert.equal(pending.length, 2);
  const answer = { id: "e1", impacts: { statementIds: ["event-publication-pub-2"] } };
  const left = settleStatements({ pending, events: [answer, { id: "e2", impacts: {} }], world });
  assert.deepEqual(left, [{ id: "event-publication-pub-1", skips: 1 }]);

  // The next skip: the cursor moved past round 14, yet the unanswered one is pending again and said to be.
  const after = { simulationHistory: [{ mode: "jump", round: 15 }], publicStatementCursor: 15, unansweredStatements: left };
  assert.deepEqual(pendingPublicStatements(events, after, { round: 15 }).map((event) => event.id), ["event-publication-pub-1"]);
  const text = publicStatementContext(events, after, { round: 15 }, { onlyPending: true });
  assert.match(text, /"unansweredLastPeriod":true/);
  assert.match(text, /answer it first/);

  let carried = left;
  for (let skip = 2; skip <= STATEMENT_CARRY_MOST + 1; skip += 1) {
    carried = settleStatements({ pending: [statement("pub-1", 14)], events: [], world: { unansweredStatements: carried } });
  }
  assert.deepEqual(carried, [], "not carried forever");
});

test("an event keeps the statements it answers, and the world keeps those left unanswered", () => {
  const [event] = normalizeEvents([{ id: "e1", date: "2016-03-17", title: "Washington answers", description: "x", impacts: { statementIds: ["pub-1", "pub-1"] } }]);
  assert.ok(event.impacts.statementIds.includes("pub-1"));
  const [plain] = normalizeEvents([{ id: "e2", date: "2016-03-17", title: "Nothing", description: "x", impacts: {} }]);
  assert.equal("statementIds" in plain.impacts, false, "other events read as they did");
  assert.deepEqual(normalizeWorldState({ unansweredStatements: [{ id: "pub-1", skips: 1 }, { id: "" }] }).unansweredStatements, [{ id: "pub-1", skips: 1 }]);
});

test("the skip settles statements, tells the player, and is told to cite them and to give great events their numbers", () => {
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /settleStatements\(\{ pending: pendingPublicStatements\(priorEvents, baseWorld, baseGame\), events: freshEvents, world: baseWorld \}\)/);
  assert.match(gameplay, /\.\.\.\(statementsLeft \? \{ unansweredStatements: statementsLeft \} : \{\}\),/);
  assert.match(gameplay, /countedNote\(unansweredStatements, "unansweredStatementsOne", "unansweredStatementsMany"\)/);
  assert.match(gameplay, /"• Statements\. An event that answers one of \[Published official statements\] lists that statement's id in impacts\.statementIds\.",/);
  assert.match(gameplay, /"• Numbers\. A catastrophe[^"]*changes the stats of EVERY polity it hits/);
});

// An answer the model wrote is not taken off the timeline as a routine reaction: settleStatements reads only the
// events kept, and the statement would be carried over with its answer gone.
test("an event that answers a published statement is spared the filler gates, like one that answers an order", async () => {
  const { createSpareTest } = await import("../Game/AI/playerFocus.js");
  const spared = createSpareTest([]);
  assert.equal(spared({ impacts: { statementIds: ["event-publication-x"] } }), true);
  assert.equal(spared({ impacts: { actionIds: ["action-1"] } }), true);
  assert.equal(spared({ impacts: {} }), false);
});
