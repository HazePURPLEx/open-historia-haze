/*! Open Historia — a new game's clock: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test server/freshClock.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("a scenario whose game has no round, or a day-first date, seeds a clock the save check accepts", async () => {
  const source = readFileSync(new URL("./libraryStore.js", import.meta.url), "utf8");
  const start = source.indexOf("const isoGameDate");
  const end = source.indexOf("const seedGameJsonFilesFromScenario");
  const { withFreshClock } = await import(`data:text/javascript,${encodeURIComponent(source.slice(start, end) + "\nexport { withFreshClock };")}`);
  const { actorStamp } = await import("./runtimeActorTransition.js");
  const fate = withFreshClock({ country: "Zandar Zandarian", startDate: "2016-01-01", gameDate: "2016-01-01" });
  assert.equal(fate.round, 1);
  assert.deepEqual(actorStamp(fate), { country: "Zandar Zandarian", revision: 0, round: 1, gameDate: "2016-01-01" });
  const typed = withFreshClock({ country: "X", startDate: "01/01/2016", gameDate: "1/2/2016", round: null });
  assert.deepEqual([typed.startDate, typed.gameDate, typed.round], ["2016-01-01", "2016-02-01", 1]);
  assert.equal(withFreshClock({ country: "X", startDate: "2030-05-01" }).gameDate, "2030-05-01");
  assert.equal(withFreshClock({ round: 7, gameDate: "2016-03-01" }).round, 7, "a round already set is kept");
});
