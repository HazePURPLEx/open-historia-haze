/*! Open Historia — personal records across Advisor replies and time skips © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { usualOf } from "./rules/numbers.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { aisOf, fileAiReply, withNewAi } from "./ais.js";
import { worldWithPlayerGroup } from "./newGameWorld.js";
import { advisorPersonBlock, normalizePerson, settlePersonDrift, skipPersonBlock } from "./person.js";
import { launchCrowd, settleVentures } from "./ventures.js";
import { addGameDays } from "./gameDates.js";

test("the Advisor accepts an AI order on its own, including numbered and bold tags", () => {
  const source = readFileSync(new URL("../Game/AI/householdFiling.js", import.meta.url), "utf8");
  const gate = new RegExp(source.match(/const HAS_SOMETHING = \/(.+)\/i;/)[1], "i");
  for (const tag of ["[AI]", "1. **[AI]**", "- [ai]"]) {
    const reply = "Done.\n" + tag + " add | name: Lead | tier: medium | count: 5";
    assert.ok(gate.test(reply));
    const done = fileAiReply({ character: {} }, reply);
    assert.equal(done.reply, "Done.");
    assert.equal(aisOf(done.world.character)[0].count, 5);
  }
});

test("overflow cannot reassign the last AI, and edits at capacity still work", () => {
  let character = {};
  for (let i = 0; i < usualOf("m-ais"); i++) character = withNewAi(character, { name: "Bot" + i });
  const before = structuredClone(character);
  const refused = fileAiReply({ character }, "[AI] add | name: Extra | tier: minor | count: 5 | job: trading");
  assert.deepEqual(refused.world.character, before);
  assert.equal(refused.changed, false);
  assert.match(refused.reply, /roster full.*Extra/);
  assert.equal(aisOf(fileAiReply({ character }, "[AI] update | name: Bot0 | count: 3").world.character)[0].count, 3);
});

test("an app already out gets its crowd once when it reaches quality 90, and an explicit total already includes launch", () => {
  const app = (quality) => ({ ventures: [{ id: "v", name: "Test", kind: "app", stage: "launched", quality, audience: 820, subscription: 5, paying: 100 }] });
  const run = (record, ...lines) => settleVentures(record, "2016-01-08", "2016-01-15", { lines });
  const changed = run(app(89), "venture update | name: Test | quality: 95");
  assert.equal(changed.ventures.ventures[0].audience, run(app(89)).ventures.ventures[0].audience);
  assert.ok(!changed.ventures.ventures[0].crowd);
  assert.ok(!changed.notes.some((note) => note.includes("launch crowd")));
  const next = settleVentures(changed.ventures, "2016-01-15", "2016-01-22").ventures.ventures[0];
  // (B-1: "bring back the old auto-manage growth and the crowd at quality 90", HazePURPLEx, 2026-12-21.)
  assert.equal(next.audience, launchCrowd({ kind: "app", quality: 95 }));
  assert.equal(next.crowd, true);
  const after = settleVentures({ ventures: [next] }, "2016-01-22", "2016-01-29");
  assert.ok(!after.notes.some((note) => note.includes("launch crowd")), "once for each");
  const debut = run(app(95)).ventures.ventures[0];
  assert.equal(debut.audience, launchCrowd({ kind: "app", quality: 95 }));
  assert.equal(debut.crowd, true);
  const total = run(app(100), "venture update | name: Test | audience: 990").ventures;
  assert.equal(total.ventures[0].audience, 990);
  assert.equal(total.ventures[0].crowd, true);
  assert.ok(settleVentures(total, "2016-01-15", "2016-01-22").ventures.ventures[0].audience < 2000);
});

test("90 days of passive recovery agree across skip lengths, even after save and reload", () => {
  for (const perMonth of [5, 3, 2, 4, 2.5]) {
    for (const size of [1, 7, 14, 30, 90]) {
      let world = { person: { stats: [{ key: "stress", label: "Stress", kind: "index", decimals: 0 }],
        values: { stress: 80 }, drift: { stress: { toward: 10, perMonth } } } };
      const date = (day) => addGameDays("2016-01-01", day);
      for (let i = 0; i < 90; i += size) {
        const result = settlePersonDrift(world, { from: date(i), to: date(Math.min(i + size, 90)) });
        world = { person: normalizePerson(JSON.parse(JSON.stringify(result.world.person))) };
      }
      assert.equal(world.person.values.stress, 80 - Math.floor(3 * perMonth), perMonth + " per month, " + size + " days");
    }
  }
});

test("a different starting country clears a stale town in both prompts, preserving other plans", () => {
  const seed = { person: { home: "United Kingdom", at: "London" }, character: { settings: { country: "United Kingdom" } },
    schedule: { settings: { home: "London" }, plans: [{ name: "Work" }] } };
  const start = (home) => worldWithPlayerGroup(seed, { name: "Alex", kind: "person", home }).world;
  const moved = start("Japan");
  assert.equal(moved.character.settings.country, "Japan");
  assert.equal(moved.schedule.settings.home, "Japan");
  assert.deepEqual(moved.schedule.plans, seed.schedule.plans);
  for (const block of [advisorPersonBlock, skipPersonBlock]) {
    assert.match(block(moved), /Japan/);
    assert.doesNotMatch(block(moved), /London/);
    assert.match(block(start("United Kingdom")), /London/);
  }
});
