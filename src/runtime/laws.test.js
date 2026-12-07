import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LAWS_IN_FORCE_MOST, lawOrdersText, lawsBlock, lawsInForce, lawsOf, normalizeLaws, ordersWithLaws, rulesWithLaws, withAmendedLaw, withProclaimedLaw, withRepealedLaw, withoutLaw } from "./laws.js";

const proclaim = (laws, title, extra = {}) => withProclaimedLaw(laws, { country: "New Republica", title, text: `${title} text`, enacted: "2031-04-01", enactedRound: 3, now: 1, ...extra });

test("a law is proclaimed, amended, repealed and struck from the record", () => {
  const first = proclaim([], "Citizens' Voice Act");
  assert.equal(first.law.status, "in force");
  assert.equal(first.law.enacted, "2031-04-01");
  const second = proclaim(first.laws, "Shield Act");
  assert.notEqual(second.law.id, first.law.id);
  assert.match(proclaim(second.laws, "  shield act ").error, /already in force/);
  assert.match(proclaim(second.laws, "   ").error, /title/);

  const amended = withAmendedLaw(second.laws, first.law.id, { text: "Monthly votes." });
  assert.equal(amended.laws.find((law) => law.id === first.law.id).text, "Monthly votes.");
  assert.match(withAmendedLaw(second.laws, first.law.id, { title: "Shield Act" }).error, /already in force/);

  const repealed = withRepealedLaw(amended.laws, first.law.id, { repealed: "2031-06-01", repealedRound: 4 });
  const gone = repealed.laws.find((law) => law.id === first.law.id);
  assert.equal(gone.status, "repealed");
  assert.equal(gone.repealedRound, 4);
  assert.match(withRepealedLaw(repealed.laws, first.law.id).error, /already/);
  assert.equal(lawsInForce(repealed.laws, "new republica").length, 1);
  assert.equal(lawsOf(repealed.laws, "New Republica").length, 2);
  // A repealed title may be proclaimed again.
  assert.ok(proclaim(repealed.laws, "Citizens' Voice Act", { now: 2 }).law);

  assert.equal(withoutLaw(repealed.laws, first.law.id).laws.length, 1);
});

test("a country has a bounded number of laws in force, and bad records are dropped", () => {
  let laws = [];
  for (let index = 0; index < LAWS_IN_FORCE_MOST; index += 1) laws = proclaim(laws, `Act ${index}`, { now: index }).laws;
  assert.match(proclaim(laws, "One more").error, /at most/);
  assert.ok(proclaim(laws, "Elsewhere", { country: "Sable" }).law);
  assert.deepEqual(normalizeLaws([null, { id: "x" }, { id: "a", country: "C", title: "T" }, { id: "a", country: "C", title: "Again" }]).map((law) => law.title), ["T"]);
});

test("the readings are told the laws in force, and what changed this round", () => {
  assert.equal(lawsBlock([]), "");
  assert.equal(rulesWithLaws("Rules.", []), "Rules.");
  let laws = proclaim([], "Citizens' Voice Act", { enactedRound: 5 }).laws;
  laws = proclaim(laws, "Old Act", { enactedRound: 1, now: 2 }).laws;
  laws = withRepealedLaw(laws, laws[1].id, { repealed: "2031-05-01", repealedRound: 5 }).laws;
  laws = withProclaimedLaw(laws, { country: "Sable", title: "Curfew", text: "Nobody out after dark.", enactedRound: 2, now: 3 }).laws;

  const block = rulesWithLaws("Rules.", laws, { round: 5 });
  assert.match(block, /^Rules\.\n\n\[Laws in force\]/);
  assert.match(block, /New Republica:\n- Citizens' Voice Act \(since 2031-04-01\): Citizens' Voice Act text/);
  assert.match(block, /Sable:\n- Curfew: Nobody out after dark\./);
  assert.doesNotMatch(block, /- Old Act \(since/);
  assert.match(block, /\[Laws changed this turn\][^]*Proclaimed by New Republica: Citizens' Voice Act[^]*Repealed by New Republica: Old Act/);
  assert.doesNotMatch(rulesWithLaws("Rules.", laws, { round: 6 }), /Laws changed this turn/);
});

test("a law changed this round is one of the round's orders for the time skip", () => {
  let laws = proclaim([], "Citizens' Voice Act", { enactedRound: 5 }).laws;
  laws = proclaim(laws, "Old Act", { enactedRound: 1, now: 2 }).laws;
  laws = proclaim(laws, "Press Act", { enactedRound: 2, now: 3 }).laws;
  laws = withRepealedLaw(laws, laws[1].id, { repealedRound: 5 }).laws;
  laws = withAmendedLaw(laws, laws[2].id, { text: "Papers are licensed.", amendedRound: 5 }).laws;
  assert.equal(laws[2].amendedRound, 5);
  // An amendment that changes nothing is not news.
  assert.equal(withAmendedLaw(laws, laws[0].id, { text: laws[0].text, amendedRound: 6 }).laws[0].amendedRound, undefined);

  const orders = lawOrdersText(laws, { round: 5 });
  assert.match(orders, /\(law, New Republica\) Proclaim the law "Citizens' Voice Act"\. It says: Citizens' Voice Act text/);
  assert.match(orders, /Amend the law "Press Act"; it now says: Papers are licensed\./);
  assert.match(orders, /Repeal the law "Old Act"/);
  assert.match(lawsBlock(laws, { round: 5 }), /Amended by New Republica: Press Act/);
  assert.equal(lawOrdersText(laws, { round: 6 }), "");

  assert.equal(ordersWithLaws("No planned actions are currently queued.", laws, { round: 5 }), orders);
  assert.equal(ordersWithLaws("- (action) Build roads: roads", laws, { round: 5 }), `- (action) Build roads: roads\n${orders}`);
  assert.equal(ordersWithLaws("- (action) Build roads: roads", laws, { round: 6 }), "- (action) Build roads: roads");
});

test("the prompts carry the laws with the simulation rules, and the world keeps them", () => {
  const context = readFileSync(new URL("../Game/AI/promptContext.js", import.meta.url), "utf8");
  assert.equal((context.match(/rulesWithLaws\(/g) || []).length, 3);
  assert.match(context, /result\.plannedActions = SKIP_TASKS\.has\(taskKey\) \? ordersWithLaws\(/);
  const state = readFileSync(new URL("./gameState.js", import.meta.url), "utf8");
  assert.match(state, /laws: normalizeLaws\(nextWorld\.laws\)/);
  const panel = readFileSync(new URL("../Game/GameUI/laws.jsx", import.meta.url), "utf8");
  assert.match(panel, /assertNoTurnRunning\(\)/);
  assert.match(panel, /inSharedGame\(\)/);
});
