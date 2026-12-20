// Fate London Roboticist 6.3: the next national election of 27 countries (8 and four corrections on Astra 2's review) as it stood on 1 January 2016, so a time skip
// is told when one falls due and plays it out (the owner, 2026-12-20: "will the game play out elections in events?").
// Built by build_roboticist_63.py from 6.2; nothing else changes (docs/integration/roboticist-6.3.md).
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeWorldState } from "./gameState.js";
import { normalizeElectionSchedule } from "./electionSchedule.js";
import { describeElectionAttention, planElectionAttention } from "./electionObligations.js";

const load = async (version) => {
  const zip = await JSZip.loadAsync(await readFile(new URL(`../../scenarios/Fate-London-Roboticist-${version}-Scenario.zip`, import.meta.url)));
  return JSON.parse(await zip.file("scenario.json").async("string"));
};
// Governments corrected on Astra 2's review (checked below), left out of the "nothing else changed" comparison.
const CORRECTED = ["Australia", "Brazil", "France", "India", "Indonesia", "Italy", "South Korea", "Bulgaria", "Croatia", "Ireland", "Latvia", "Luxembourg", "Romania", "Spain"];
const due = (world, originDate, targetDate) => planElectionAttention(world, { originDate, targetDate, limit: 50 }).selected
  .filter((row) => row.status === "deadline").map((row) => row.polity).sort();

test("Roboticist 6.3: 27 elections survive loading, and each skip is told the ones that fall in it", async () => {
  const [next, before] = await Promise.all([load("6.3"), load("6.2")]);
  assert.equal(next.scenario.id, "fate-london-roboticist-6-3");
  const world = normalizeWorldState(next.data.world);
  const scheduled = Object.entries(world.politicalActors.byPolity).filter(([, actor]) => actor?.government?.nextElection);
  assert.equal(scheduled.length, 27);
  for (const [polity, actor] of scheduled) assert.deepEqual(normalizeElectionSchedule(actor.government.nextElection), actor.government.nextElection, polity);
  assert.deepEqual(world.politicalActors.byPolity["United Kingdom"].government.nextElection, { status: "scheduled", kind: "legislative", earliestDate: "2020-05-07", latestDate: "2020-05-07" });
  // The first skips of the game.
  assert.deepEqual(due(world, "2016-01-01", "2016-01-29"), ["Portugal", "Taiwan"]);
  assert.deepEqual(due(world, "2016-01-29", "2016-05-31"), ["Austria", "Iran", "Ireland", "Peru", "Philippines", "South Korea", "Vietnam"]);
  assert.deepEqual(due(world, "2016-05-31", "2016-12-31"), ["Japan", "Russia", "United States"]);
  // One no skip held stays owed, told again as overdue in the next; a window still open is not forced.
  const later = planElectionAttention(world, { originDate: "2016-05-31", targetDate: "2016-12-31", limit: 50 }).selected;
  assert.equal(later.find((row) => row.polity === "Taiwan").status, "overdue");
  assert.equal(later.find((row) => row.polity === "Australia").status, "open-window");
  assert.match(describeElectionAttention(planElectionAttention(world, { originDate: "2016-10-01", targetDate: "2016-11-30" })), /United States: 2016-11-08 \(deadline in this segment; head-of-state/);
  // Nothing else changed (the two heads of government are checked below).
  const strip = (pack) => { const copy = JSON.parse(JSON.stringify(pack)); for (const [polity, actor] of Object.entries(copy.data.world.politicalActors.byPolity)) { if (CORRECTED.includes(polity)) { delete copy.data.world.politicalActors.byPolity[polity]; continue; } delete actor?.government?.nextElection; if (actor?.government) delete actor.government.headOfGovernment; } delete copy.scenario; return copy; };
  // (6.2's stock name in two passages, now "he" and "him".)
  const unnamed = (pack) => JSON.parse(JSON.stringify(pack).replace("When Zandar tells it", "When he tells it").replace("when Zandar says so", "when he says so")
    .replace("and Zandar can join in", "and he can join in").replace("what it thinks of Zandar", "what it thinks of him"));
  assert.deepEqual(strip(next), strip(unnamed(before)));
  assert.doesNotMatch(JSON.stringify(next), /zandar/i, "the player's name is never written into the scenario");
});

// Astra 1's review (2026-12-20): in a life, a held election's result was stripped (it resolved no order of his), so
// Ma Ying-jeou and Obama stayed. Now the skip's answer for a due election's country stands, through the real filter
// and the real apply, on the 6.3 save; another country's politics in the same skip still go.
import { withLifeOrderLevers } from "../Game/AI/lifeOrderLevers.js";
import { electionObligationOf } from "./electionSchedule.js";
import { applyEventImpactsToWorld } from "./gameState.js";
test("Roboticist 6.3 in a life: a held election's result and next date are saved; nothing else political is", async () => {
  const world = normalizeWorldState((await load("6.3")).data.world);
  const plan = planElectionAttention(world, { originDate: "2016-01-01", targetDate: "2016-01-29" });
  const id = electionObligationOf(world.politicalActors.byPolity.Taiwan.government).id;
  const packed = ({ op, polityKey, ...args }) => ({ op, polityKey, argsJson: JSON.stringify(args) });
  const held = { id: "taiwan-2016", date: "2016-01-16", title: "Tsai Ing-wen wins Taiwan's presidency", description: "The DPP wins the presidency and the Legislative Yuan.",
    impacts: { politicalActorOps: [packed({ op: "set-government", polityKey: "Taiwan", patch: { headOfState: "Tsai Ing-wen", nextElection: { status: "scheduled", kind: "head-of-state", earliestDate: "2020-01-11", latestDate: "2020-01-11" } },
      electionResolution: { id, outcome: "held", kind: "head-of-state", reason: "Tsai Ing-wen won the presidential election of 16 January 2016." } })] } };
  const coup = { id: "spain-pm", date: "2016-01-20", title: "Spain names a new prime minister", description: "News from Madrid.",
    impacts: { politicalActorOps: [packed({ op: "set-government", polityKey: "Spain", patch: { headOfGovernment: "Pedro Sánchez" } })] } };
  const answer = { lifeMix: true, electionAttention: plan.selected, events: [held, coup] };
  const kept = withLifeOrderLevers(answer, [], { elections: answer.electionAttention.map((row) => row.polity) });
  assert.deepEqual(kept.stripped, [{ title: "Spain names a new prime minister", keys: ["politicalActorOps"] }]);
  const saved = JSON.parse(JSON.stringify(applyEventImpactsToWorld({ world, events: kept.result.events }).world));
  const taiwan = saved.politicalActors.byPolity.Taiwan.government;
  assert.match(JSON.stringify(taiwan.headOfState), /Tsai Ing-wen/);
  assert.equal(taiwan.nextElection.earliestDate, "2020-01-11");
  assert.match(JSON.stringify(saved.politicalActors.byPolity.Spain.government.headOfGovernment), /Rajoy/);
  // With no election due, the same answer changes nobody's politics, as before.
  assert.equal(withLifeOrderLevers({ ...answer, electionAttention: [] }, [], { elections: [] }).stripped.length, 2);
});

test("Roboticist 6.3 starts with the heads of government of 1 January 2016 (Astra 1's review)", async () => {
  const by = (await load("6.3")).data.world.politicalActors.byPolity;
  assert.equal(by.Taiwan.government.headOfGovernment, "Mao Chi-kuo");
  assert.equal(by.Iceland.government.headOfGovernment, "Sigmundur Davíð Gunnlaugsson");
});

test("Roboticist 6.3 starts with the governments of 1 January 2016 (Astra 2's review), whole after loading", async () => {
  const by = normalizeWorldState((await load("6.3")).data.world).politicalActors.byPolity;
  const coalition = (polity) => by[polity].government.coalitionPartyIds;
  assert.deepEqual(coalition("Australia"), ["liberal-party-of-australia", "national-party-of-australia"]);
  assert.deepEqual(coalition("Ireland"), ["fine-gael", "labour-party"]);
  assert.equal(coalition("Brazil").length, 9);
  assert.equal(coalition("Italy").length, 7);
  assert.equal(coalition("India").length, 6);
  assert.ok(!coalition("Indonesia").includes("golkar"), "Golkar came over on 25 January 2016");
  assert.deepEqual(coalition("Croatia"), ["sdp", "hns", "ids", "hsu"]);
  assert.ok(!by["South Korea"].parties.some((row) => row.id === "people_party"), "founded 2 February 2016");
  assert.deepEqual([by.Romania.government.rulingPartyIds, by.Romania.parties.some((row) => row.id === "technocrats")], [[], false]);
  for (const polity of ["Spain", "Latvia", "Croatia"]) assert.equal(by[polity].government.status, "caretaker", polity);
  assert.match(by.Luxembourg.government.coalitionName, /Bettel–Schneider/);
  // Every party a government names is one of its parties, and each party's flags agree with the government's lists.
  for (const polity of CORRECTED) {
    const { government, parties } = by[polity];
    const ids = new Set(parties.map((row) => row.id));
    for (const pid of [...government.rulingPartyIds, ...government.coalitionPartyIds]) assert.ok(ids.has(pid), `${polity}: ${pid}`);
    for (const row of parties) {
      assert.equal(Boolean(row.ruling), government.rulingPartyIds.includes(row.id), `${polity} ${row.id} ruling`);
      assert.equal(Boolean(row.coalition), government.coalitionPartyIds.includes(row.id), `${polity} ${row.id} coalition`);
    }
  }
});
