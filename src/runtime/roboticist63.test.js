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
  // Nothing else changed.
  const strip = (pack) => { const copy = JSON.parse(JSON.stringify(pack)); for (const actor of Object.values(copy.data.world.politicalActors.byPolity)) delete actor?.government?.nextElection; delete copy.scenario; return copy; };
  assert.deepEqual(strip(next), strip(before));
});
