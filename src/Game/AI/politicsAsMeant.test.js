// What an answer plainly gave of a country's politics, written short of the form the records ask for: Taiwan's and Portugal's votes of
// January 2016, in the shapes the owner's log gives the refusals of (HazePURPLEx, 2026-12-24).
import assert from "node:assert/strict";
import { test } from "node:test";
import { getPoliticalProfile, politicalKeyNamed } from "../../runtime/politicalActors.js";
import { officeVotedOn, withOfficeChanges } from "../../runtime/officeChanges.js";
import { electionObligationOf, outstandingElectionObligations } from "../../runtime/electionObligations.js";
import { normalizeWorldState } from "../../runtime/gameState.js";
import { settleGeneratedPoliticalEvent } from "./politicalClaimRepair.js";
import { politicalImpactCompletenessIssues, preparePoliticalClaimContext } from "./politicalImpactCompleteness.js";

const vote = (day, kind = "head-of-state") => ({ status: "scheduled", kind, earliestDate: day, latestDate: day });
const world = (kind) => normalizeWorldState({
  polityOverrides: { Taiwan: { code: "Taiwan", name: "Taiwan", aliases: ["Republic of China"] }, Portugal: { code: "Portugal", name: "Portugal" } },
  politicalActors: { byPolity: {
    Taiwan: { polityKey: "Taiwan", name: "Taiwan", aliases: ["Republic of China"], government: { form: "Republic", headOfState: "Ma Ying-jeou", headOfGovernment: "Mao Chi-kuo", nextElection: vote("2016-01-16", kind) }, parties: [{ id: "dpp", name: "Democratic Progressive Party", leader: "Tsai Ing-wen" }] },
    Portugal: { polityKey: "Portugal", name: "Portugal", government: { form: "Republic", headOfState: "Aníbal Cavaco Silva", headOfGovernment: "António Costa", nextElection: vote("2016-01-24", kind) }, parties: [] },
  } },
});
const op = (name, polityKey, args) => ({ op: name, polityKey, argsJson: JSON.stringify(args) });
const told = (impacts, date = "2016-01-16") => ({ id: "e1", date, title: "Tsai wins", description: "x", impacts });
const taken = (event, asMeant = true, start = world()) => {
  const left = withOfficeChanges(start, [event]), out = settleGeneratedPoliticalEvent(start, event, { asMeant });
  return { ...out, left, of: (name) => getPoliticalProfile(out.world, name).government };
};
const nameOf = (holder) => holder?.name ?? holder;

test("a president voted in is in office, and the vote is over, however short the answer wrote it", () => {
  const shapes = {
    "no obligation id": [op("set-government", "Taiwan", { patch: { headOfState: "Tsai Ing-wen" }, electionResolution: { outcome: "held", reason: "" } })],
    "the result as a sentence": [op("set-government", "Taiwan", { patch: { headOfState: { name: "Tsai Ing-wen", title: "President" } }, electionResolution: "DPP landslide" })],
    "an outcome of its own": [op("set-government", "Taiwan", { patch: { headOfState: "Tsai Ing-wen" }, electionResolution: { outcome: "DPP victory", kind: "presidential" } })],
    "the holder beside the patch": [op("set-government", "Taiwan", { headOfState: "Tsai Ing-wen", patch: {}, electionResolution: { outcome: "held" } })],
    "the name under another field": [op("replace-leader", "Taiwan", { office: "headOfState", name: "Tsai Ing-wen", party: "DPP" })],
    "the office as the field": [op("replace-leader", "Taiwan", { headOfState: "Tsai Ing-wen" })],
    "as it is asked": [op("replace-leader", "Taiwan", { office: "headOfState", leader: "Tsai Ing-wen" })],
    "the country with both its names": [op("replace-leader", "Republic of China (Taiwan)", { office: "headOfState", leader: "Tsai Ing-wen" })],
  };
  for (const [shape, politicalActorOps] of Object.entries(shapes)) {
    const out = taken(told({ politicalActorOps }));
    assert.deepEqual(out.refused, [], shape);
    assert.equal(nameOf(out.of("Taiwan").headOfState), "Tsai Ing-wen", shape);
    assert.equal(nameOf(out.of("Taiwan").headOfGovernment), "Mao Chi-kuo", shape);
    assert.equal(electionObligationOf(out.of("Taiwan")), null, shape);
    assert.equal(outstandingElectionObligations([{ polity: "Taiwan", id: "election:head-of-state:2016-01-16..2016-01-16", latestDate: "2016-01-16" }], out.world, "2016-02-01").length, 0, shape);
  }
});

test("the line a life's answer has for it does the same, by either name of the country", () => {
  for (const name of ["Taiwan", "Republic of China", "Republic of China (Taiwan)"]) {
    const event = told({ officeChanges: `${name}~headOfState~Tsai Ing-wen` }), out = taken(event);
    assert.deepEqual([out.left, out.refused], [[], []], name);
    assert.equal(nameOf(out.of("Taiwan").headOfState), "Tsai Ing-wen", name);
    assert.equal(electionObligationOf(out.of("Taiwan")), null, name);
    assert.deepEqual(Object.keys(out.world.politicalActors.byPolity).sort(), ["Portugal", "Taiwan"], "no second country of that name");
    // And a claim that an election was held is answered by who won it: a presidency has no seats to write.
    const candidate = { events: [{ ...event, impacts: { politicalActorOps: out.operations } }], politicalClaims: "1~Taiwan~election,head-of-state" };
    assert.deepEqual(politicalImpactCompletenessIssues(candidate, { world: world(), claimContext: preparePoliticalClaimContext(candidate, { partial: true }) }), [], name);
  }
  assert.equal(politicalKeyNamed(world(), "Portugal (Taiwan)"), "", "two countries are neither");
  assert.equal(politicalKeyNamed(world(), "Atlantis (Lost)"), "");
});

test("Portugal's, told two days early or weeks late, is over too", () => {
  const early = taken(told({ politicalActorOps: [op("set-government", "Portugal", { patch: { headOfState: "Marcelo Rebelo de Sousa" }, electionResolution: { winner: "Marcelo Rebelo de Sousa" } })] }, "2016-01-22"));
  assert.deepEqual(early.refused, []);
  assert.equal(nameOf(early.of("Portugal").headOfState), "Marcelo Rebelo de Sousa");
  assert.equal(electionObligationOf(early.of("Portugal")), null);
  const late = taken(told({ officeChanges: "Portugal~headOfState~Marcelo Rebelo de Sousa" }, "2016-03-09"));
  assert.equal(electionObligationOf(late.of("Portugal")), null);
});

test("what it didn't say is not made up", () => {
  const nobody = taken(told({ politicalActorOps: [op("replace-leader", "Taiwan", { office: "headOfState" })] }));
  assert.equal(nobody.refused.length, 1);
  assert.equal(nameOf(nobody.of("Taiwan").headOfState), "Ma Ying-jeou");
  // Months before the vote a new face is no election, a death on its day isn't one either, and a premier isn't a president.
  for (const [impacts, date] of [
    [{ officeChanges: "Portugal~headOfState~Somebody Else" }, "2015-10-01"],
    [{ officeChanges: "Portugal~headOfState~Somebody Else~died" }, "2016-01-24"],
    [{ officeChanges: "Portugal~headOfGovernment~Somebody Else" }, "2016-01-24"],
  ]) assert.ok(electionObligationOf(taken(told(impacts, date)).of("Portugal")), JSON.stringify(impacts));
  // A vote put off stays put off, to the letter.
  assert.equal(taken(told({ politicalActorOps: [op("set-government", "Taiwan", { patch: {}, electionResolution: { outcome: "deferred" } })] })).refused.length, 1);
});

test("what the AI is asked to put right is held to the letter as before", () => {
  const event = () => told({ politicalActorOps: [op("replace-leader", "Taiwan", { office: "headOfState", name: "Tsai Ing-wen" })] });
  assert.equal(taken(event(), false).refused.length, 1);
  assert.equal(taken(event()).refused.length, 0);
});

// As his own answers had it (B-122): the vote written rightly, the winner beside the patch. It was called done, and the man it elected was lost.
test("a winner written beside the patch is in office, with the next vote as the answer gave it", () => {
  const event = () => told({ politicalActorOps: [op("set-government", "Portugal", { patch: { nextElection: { status: "scheduled", kind: "head-of-state", earliestDate: "2021-01-24", latestDate: "2021-01-24" } }, headOfState: "Marcelo Rebelo de Sousa",
    electionResolution: { id: "election:head-of-state:2016-01-24..2016-01-24", kind: "head-of-state", outcome: "held", reason: "Elected in the first round." } })] }, "2016-01-24");
  const out = taken(event());
  assert.deepEqual(out.refused, []);
  assert.equal(nameOf(out.of("Portugal").headOfState), "Marcelo Rebelo de Sousa");
  assert.equal(nameOf(out.of("Portugal").headOfGovernment), "António Costa");
  assert.equal(electionObligationOf(out.of("Portugal")).earliestDate, "2021-01-24");
  const candidate = { events: [{ ...event(), impacts: { politicalActorOps: out.operations } }], politicalClaims: "1~Portugal~election,head-of-state" };
  // (The bare Portugal of this test is asked for its parties and the rest; not for who won.)
  assert.equal(politicalImpactCompletenessIssues(candidate, { world: world(), claimContext: preparePoliticalClaimContext(candidate, { partial: true }) }).some((issue) => issue.kind === "leadership-result"), false);
  // What was moved in and can't be read never costs what was right.
  const wrong = taken(told({ politicalActorOps: [op("set-government", "Portugal", { patch: { headOfState: "Marcelo Rebelo de Sousa" }, rulingPartyIds: ["nobody"] })] }, "2016-01-24"));
  assert.deepEqual(wrong.refused, []);
  assert.equal(nameOf(wrong.of("Portugal").headOfState), "Marcelo Rebelo de Sousa");
});

test("the form by hand opens on the office that was voted on", () => {
  assert.equal(officeVotedOn(world(), "Portugal", "2016-01-24"), "headOfState");
  assert.equal(officeVotedOn(world(), "Portugal", "2015-03-01"), "headOfGovernment");
  assert.equal(officeVotedOn(world("legislative"), "Portugal", "2016-01-24"), "headOfGovernment");
  assert.equal(officeVotedOn(world(), "Atlantis", "2016-01-24"), "headOfGovernment");
});
