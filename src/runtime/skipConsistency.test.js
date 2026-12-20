// Reproduce the time-skip checks from docs/integration/engine-2-design.md.
// Only the schedule and household portion of a turn. No AI, campaign writes or UI.
// Run with node --test src/runtime/skipConsistency.test.js.
// Optional PowerShell setting before the command: $env:OH_QA_ROBOTICIST = "6.5" (or "6.3").
// The baseline at 75ec1904 has three failing assertions. Keep this branch separate
// until both boundary cases and the 401-day travel case pass without exceptions.
import test from "node:test";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { addGameDays } from "./gameDates.js";
import { normalizeWorldState } from "./gameState.js";
import { awayDays, settleSchedule, withAwayDay, withPlan } from "./schedule.js";
import { settleArrangements } from "./household.js";

const version = process.env.OH_QA_ROBOTICIST;
async function scenarioWorld() {
  if (!version) return {};
  assert.ok(["6.3", "6.5"].includes(version));
  const { default: JSZip } = await import("jszip");
  const file = new URL(`../../scenarios/Fate-London-Roboticist-${version}-Scenario.zip`, import.meta.url);
  const zip = await JSZip.loadAsync(await readFile(file));
  const pack = JSON.parse(await zip.file("scenario.json").async("string"));
  return pack.data.world;
}
const base = await scenarioWorld();
const date = day => addGameDays("2016-01-01", day - 1);
const reload = world => normalizeWorldState(JSON.parse(JSON.stringify(world)));
const nights = world => world.household.log.nights
  .filter(n => n.arrangement === "weekly" && n.name === "Ana")
  .map(n => n.date).sort();

function fixture({ away = 12, plans = [1, 8, 29], once = false } = {}) {
  let schedule = { settings: { home: "London" } };
  if (away) schedule = withAwayDay(schedule, { id: "travel", date: date(away), where: "Paris" });
  for (const day of plans) schedule = withPlan(schedule, {
    id: "plan-" + day, date: date(day), part: "evening", what: "Dinner " + day,
  });
  const timing = once ? { every: "Saturday", from: date(2), until: date(2) } : { every: "Tuesday" };
  return reload({
    ...base, schedule,
    household: { ...base.household, arrangements: [{ id: "weekly", with: "Ana", ...timing }] },
  });
}

function step(world, from, to) {
  const settled = settleSchedule(world, from, to, { events: [], lines: [] });
  const skip = settled.days.length ? awayDays(settled.world, from, to) : null;
  const result = settleArrangements(settled.world.household, from, to, { skip });
  return reload(result.nights.length ? { ...settled.world, household: result.household } : settled.world);
}

const plansOf = world => world.schedule.plans.map(p => [p.id, p.status]).sort();
const diaryOf = world => world.schedule.diary.map(d => [d.date, d.status]);
const facts = world => ({ plans: plansOf(world), diary: diaryOf(world), nights: nights(world) });

function run(stops, initial = fixture()) {
  let world = reload(initial);
  let from = date(1);
  return stops.map(day => {
    world = step(world, from, date(day));
    from = date(day);
    return world;
  });
}

const weekly = [8, 15, 22, 29];
test("January plans, travel, diary dates and household nights survive every stop", () => {
  const start = fixture();
  const [long] = run([29], start);
  const weeks = run(weekly, start);
  for (const [day, world] of [[29, long], ...weekly.map((day, i) => [day, weeks[i]])]) {
    assert.deepEqual(plansOf(world), [1, 8, 29].map(d => ["plan-" + d, d < day ? "done" : "planned"]).sort());
    assert.deepEqual(diaryOf(world), Array.from({ length: day - 1 }, (_, i) =>
      [date(i + 2), i + 2 === 12 ? "away" : "done"]));
    assert.deepEqual(nights(world), [5, 19, 26].filter(d => d <= day).map(date));
  }
  assert.deepEqual(facts(long), facts(weeks.at(-1)));
});

test("a quiet same-day settlement leaves the two records unchanged", () => {
  for (const stops of [[29], weekly]) {
    const before = run(stops).at(-1);
    const after = step(before, date(29), date(29));
    assert.deepEqual(after.schedule, before.schedule);
    assert.deepEqual(after.household, before.household);
  }
});

test("the completed 8 January dinner appears in both diaries", () => {
  for (const stops of [[29], weekly]) {
    const final = run(stops).at(-1);
    const eighth = final.schedule.diary.find(d => d.date === date(8));
    assert.deepEqual(eighth.items, ["Dinner 8"], "stops " + stops);
  }
});

for (const span of [399, 400, 401]) {
  for (const away of [0, 2]) {
    for (const split of [false, true]) {
      const label = [span + " days", away ? "away on 2 January" : "home", split ? "split after day 7" : "one skip"];
      test(label.join(", "), () => {
        const initial = fixture({ away, plans: [], once: true });
        const stops = split ? [8, span + 1] : [span + 1];
        for (const world of run(stops, initial)) {
          assert.deepEqual(nights(world), away ? [] : [date(2)]);
        }
      });
    }
  }
}

test("an away day on the weekly boundary makes its dinner missed in both runs", () => {
  const start = fixture({ away: 8 });
  for (const stops of [[29], weekly]) {
    const final = run(stops, start).at(-1);
    assert.equal(final.schedule.diary.find(d => d.date === date(8)).status, "away");
    assert.equal(final.schedule.plans.find(p => p.id === "plan-8").status, "missed", "stops " + stops);
  }
});
