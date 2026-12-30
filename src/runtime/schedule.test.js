// Run the tests: node --test src/runtime/schedule.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  advisorScheduleBlock, applyScheduleOps, awayDays, clashesIn, dayPlan, fileScheduleReply, keepsSchedule, normalizeSchedule, periodPlan,
  readScheduleLines, settleSchedule, skipScheduleBlock, whereaboutsBlock, withAwayDay, withScheduleEntry, withoutScheduleEntry,
} from "./schedule.js";
import { settleArrangements } from "./household.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";

// 2016-01-11 is a Monday.
const ADVISOR = `Done, sir.
[SCHEDULE] home set | where: Rosehaven
[SCHEDULE] place add | what: Malibu house | every: weekends | near: Malibu, Los Angeles
**[SCHEDULE] appearance add | what: Council session | where: Philadelphia | every: Thursday**
[SCHEDULE] work add | what: labs with Musk | with: Elon Musk | where: Pasadena | every: Mon, Wed
[SCHEDULE] away | date: 2016-01-14 | until: 2016-01-15 | where: Beijing | why: summit`;
const filed = () => fileScheduleReply({ household: { arrangements: [{ with: "Ana", every: "Tuesday" }] } }, ADVISOR, { date: "2016-01-10" });

// HazePURPLEx, 2026-12-09: "a daily schedule … how can we make sure it actually works".
test("the Advisor's lines are filed and taken out of the reply", () => {
  const done = filed();
  assert.equal(done.reply, "Done, sir.");
  assert.equal(done.changed, true);
  const s = normalizeSchedule(done.world.schedule);
  assert.equal(s.settings.home, "Rosehaven");
  assert.deepEqual(s.entries.map((entry) => [entry.kind, entry.what, entry.where, entry.every]), [
    ["place", "Malibu house", "", "weekends"], ["appearance", "Council session", "Philadelphia", "Thursday"], ["work", "labs with Musk", "Pasadena", "Mon, Wed"],
  ]);
  assert.deepEqual(s.away.map((away) => [away.date, away.until, away.where]), [["2016-01-14", "2016-01-15", "Beijing"]]);
  // A reply without lines changes nothing.
  assert.equal(fileScheduleReply(done.world, "Very good.").changed, false);
});

test("a day is planned by the game: away, then an appearance, then the most particular place, then home", () => {
  const { world } = filed();
  const where = (date) => dayPlan(world, date).where;
  assert.equal(where("2016-01-10"), "Malibu house"); // Sunday
  assert.equal(where("2016-01-11"), "Rosehaven"); // Monday, work in Pasadena does not move him
  assert.deepEqual(dayPlan(world, "2016-01-11").items.map((item) => item.what), ["labs with Musk"]);
  assert.deepEqual(dayPlan(world, "2016-01-12").nights, ["Ana"]); // Tuesday, the arrangement
  assert.equal(where("2016-01-14"), "Beijing"); // the Thursday session gives way to the summit
  assert.deepEqual(dayPlan(world, "2016-01-14").items, []);
  assert.equal(where("2016-01-21"), "Philadelphia"); // the next Thursday, the session
  // A daily place gives way to a Tuesday one.
  const two = applyScheduleOps(world.schedule, readScheduleLines("[SCHEDULE] place add | what: The Capitol | every: daily\n[SCHEDULE] place add | what: Ana's flat | every: Tuesday"));
  const w2 = { ...world, schedule: two.schedule };
  assert.equal(dayPlan(w2, "2016-01-12").where, "Ana's flat");
  assert.equal(dayPlan(w2, "2016-01-13").where, "The Capitol");
});

test("a time skip records every day, takes its away lines, and finds an event that put him elsewhere", () => {
  const { world } = filed();
  const settled = settleSchedule(world, "2016-01-10", "2016-01-24", {
    leader: "Zandar Vale",
    lines: ["away | date: 2016-01-20 | where: Tokyo | why: trade talks", "item add | name: Rolex"],
    events: [
      { date: "2016-01-21", title: "Zandar visits the dam", places: [{ kind: "structure", name: "Hoover Dam" }] },
      // An order of his carried out elsewhere is no clash.
      { date: "2016-01-22", title: "Zandar orders the fleet to Taiwan", places: [{ kind: "city", name: "Taipei" }] },
      // Nor is a place his own schedule names by another name.
      { date: "2016-01-23", title: "Zandar visited a gallery", places: [{ kind: "city", name: "Los Angeles" }] },
      // Nor a whole country.
      { date: "2016-01-19", title: "Zandar toured the south", places: [{ kind: "country", name: "Mexico" }] },
    ],
  });
  assert.deepEqual(settled.notes, ["away 2016-01-20: Tokyo"]);
  assert.equal(settled.days.length, 14);
  const day = (date) => settled.days.find((row) => row.date === date);
  assert.equal(day("2016-01-20").status, "away");
  assert.equal(day("2016-01-21").status, "clash");
  assert.equal(day("2016-01-22").status, "done");
  assert.equal(day("2016-01-23").status, "done");
  assert.deepEqual(settled.clashes.map((clash) => [clash.date, clash.at, clash.planned]), [["2016-01-21", "Hoover Dam", "Philadelphia"]]);
  assert.deepEqual(day("2016-01-12").nights, ["Ana"]);
  // Kept in the diary, and the next skip is told.
  assert.equal(normalizeSchedule(settled.world.schedule).diary.length, 14);
  assert.match(skipScheduleBlock(settled.world, "2016-01-24", "2016-02-24", { leader: "Zandar" }), /Hoover Dam \(he was to be at Philadelphia\)/);
  // Settled again, the same days are not kept twice.
  assert.equal(normalizeSchedule(settleSchedule(settled.world, "2016-01-10", "2016-01-24").world.schedule).diary.length, 14);
});

test("the household's nights are not logged on a day he is away", () => {
  const { world } = filed();
  const away = withAwayDay(world.schedule, { date: "2016-01-12", where: "Ottawa" });
  const w = { ...world, schedule: away };
  const skip = awayDays(w, "2016-01-10", "2016-01-24");
  assert.deepEqual([...skip], ["2016-01-12", "2016-01-14", "2016-01-15"]);
  const nights = settleArrangements(w.household, "2016-01-10", "2016-01-24", { skip }).nights.map((night) => night.date);
  assert.deepEqual(nights, ["2016-01-19"]);
  // Without a schedule, as before.
  assert.equal(settleArrangements(w.household, "2016-01-10", "2016-01-24").nights.length, 2);
});

test("what the AI is told: the Advisor the week, a diplomat only where he is, a skip a summary", () => {
  const { world } = filed();
  const advisor = advisorScheduleBlock(world, "2016-01-10");
  assert.match(advisor, /Tuesday 2016-01-12: at Rosehaven; night with Ana/);
  assert.match(advisor, /\[SCHEDULE\] away \| date:/);
  const seen = whereaboutsBlock(world, "2016-01-11", { leader: "Zandar" });
  assert.match(seen, /Today, Monday 2016-01-11: at Rosehaven\. Tomorrow, Tuesday 2016-01-12: at Rosehaven\./);
  assert.doesNotMatch(seen, /Ana|Musk/);
  const long = skipScheduleBlock(world, "2016-01-10", "2016-04-10", { leader: "Zandar" });
  assert.ok(long.split("\n").length < 12, long);
  assert.match(long, /Council session \(Philadelphia\) \(\d+ days\)/);
  assert.match(long, /away \| date: <the day>/);
  // A game without a schedule is told nothing.
  assert.equal(skipScheduleBlock({}, "2016-01-10", "2016-02-10"), "");
  assert.equal(whereaboutsBlock({}, "2016-01-10"), "");
  assert.equal(keepsSchedule({}), false);
  assert.equal(periodPlan(world, "2016-01-10", "2016-01-10").length, 0);
});

test("the panel's changes and their undo", () => {
  const { world } = filed();
  const settled = settleSchedule(world, "2016-01-10", "2016-01-17").world;
  let s = withScheduleEntry(settled.schedule, { kind: "work", what: "Cabinet", every: "weekdays" });
  const cabinet = s.entries.find((entry) => entry.what === "Cabinet");
  s = withScheduleEntry(s, { ...cabinet, every: "Friday" });
  assert.equal(s.entries.filter((entry) => entry.what === "Cabinet").length, 1);
  assert.equal(s.entries.find((entry) => entry.what === "Cabinet").every, "Friday");
  assert.equal(withoutScheduleEntry(s, cabinet.id).entries.some((entry) => entry.what === "Cabinet"), false);
  // Entered in the history of changes, and undone without touching the diary.
  const changed = withRecordChange(settled, { ...settled, schedule: s }, { id: "c1", source: "You (Schedule)" });
  const entry = changed.recordChanges.at(-1);
  assert.deepEqual(entry.sections, ["schedule"]);
  assert.ok(entry.notes.some((note) => /Schedule: \+ work Cabinet/.test(note)), entry.notes.join("; "));
  assert.equal(entry.snapshot.schedule.diary, undefined);
  const undone = undoRecordChange(changed, "c1").world;
  assert.equal(normalizeSchedule(undone.schedule).entries.some((row) => row.what === "Cabinet"), false);
  assert.equal(normalizeSchedule(undone.schedule).diary.length, 7);
});

test("only a skip's away lines are read from its characterUpdates, and only tagged lines from a reply", () => {
  assert.deepEqual(readScheduleLines("away | date: 2016-02-01 | where: Rome", { bare: true }).map((op) => op.kind), ["away"]);
  assert.deepEqual(readScheduleLines("away | date: 2016-02-01 | where: Rome"), []);
  assert.deepEqual(readScheduleLines("item add | name: Rolex", { bare: true }), []);
  const ops = readScheduleLines("[SCHEDULE] work remove | labs with Musk\n[SCHEDULE] appearance pause | what: Council session");
  assert.deepEqual(ops.map((op) => [op.kind, op.op, op.fields.what]), [["work", "remove", "labs with Musk"], ["appearance", "pause", "Council session"]]);
  const after = applyScheduleOps(filed().world.schedule, ops).schedule;
  assert.equal(after.entries.some((entry) => entry.kind === "work"), false);
  assert.equal(after.entries.find((entry) => entry.kind === "appearance").active, false);
  assert.deepEqual(clashesIn([], [], { leader: "" }), []);
});

test("wired in: the Advisor files and is told, a skip settles and is told, a diplomat is told, the host keeps it", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const filing = read("../Game/AI/householdFiling.js");
  assert.match(filing, /fileScheduleReply\(science\.world/);
  const main = read("../Game/AI/main.jsx");
  assert.match(main, /advisorScheduleBlock\(worldData/);
  assert.match(main, /whereaboutsBlock\(worldData/);
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /settleSchedule\(worldWithImpacts/);
  assert.ok(gameplay.includes("{ skip: scheduleAway, apart: apartOn(worldWithImpacts) });"));
  assert.match(gameplay, /skipScheduleBlock\(world, from, to/);
  assert.match(gameplay, /character: keepsCharacter\(bundle\.world\) \|\| keepsSchedule\(bundle\.world\)/);
  assert.match(read("../multiplayer/host/projection.js"), /"schedule",/);
});

// The review of 2026-12-09.
test("a schedule written without ids reads the same every time, so a save does not look changed", () => {
  const raw = { entries: [{ kind: "place", what: "Malibu house", every: "weekends" }], away: [{ date: "2016-02-01", where: "Rome" }] };
  assert.deepEqual(normalizeSchedule(raw), normalizeSchedule(raw));
  const world = { schedule: raw };
  assert.equal(withRecordChange(world, { ...world }, { id: "x" }).recordChanges, undefined);
  assert.equal(fileScheduleReply(world, "[SCHEDULE] place add | what: Malibu house | every: weekends").changed, false);
});

test("a period of no days leaves the diary and the last skip's clashes alone", () => {
  const world = { schedule: { entries: [{ kind: "place", what: "Rosehaven", every: "daily" }], clashes: [{ date: "2016-01-21", planned: "Rosehaven", event: "x", at: "Hoover Dam" }] } };
  const same = settleSchedule(world, "2016-01-24", "2016-01-24", { leader: "Zandar" }).world;
  assert.equal(normalizeSchedule(same.schedule).clashes.length, 1);
});

test("a skip's away line with a bullet before it is read; a diplomat is not told why he is away", () => {
  assert.equal(readScheduleLines("- away | date: 2016-02-01 | where: Rome", { bare: true }).length, 1);
  assert.equal(readScheduleLines("* away | date: 2016-02-01 | where: Rome", { bare: true }).length, 1);
  const world = { schedule: { away: [{ date: "2016-02-01", where: "Mia's flat", why: "a night with Mia" }], settings: { home: "Rosehaven" } } };
  assert.doesNotMatch(whereaboutsBlock(world, "2016-02-01"), /night with Mia/);
  assert.match(advisorScheduleBlock(world, "2016-02-01"), /night with Mia/);
});

// Review, 2026-12-10: away days however written, entries by their words, and clashes by his name and whole places.
test("an away line's days read from from, day or dates, a range, or a written date", () => {
  const lines = [
    "[SCHEDULE] away | from: 2016-01-14 | to: 2016-01-16 | where: Beijing",
    "[SCHEDULE] away | dates: 2016-02-01 to 2016-02-03 | where: Rome",
    "[SCHEDULE] away | day: January 14, 2017 | where: Oslo",
    "[SCHEDULE] away | date: March 3 to 5, 2016 | where: Paris",
  ].join("\n");
  const away = applyScheduleOps({}, readScheduleLines(lines), { date: "2016-01-10" }).schedule.away.map((row) => [row.date, row.until, row.where]);
  assert.deepEqual(away, [["2016-01-14", "2016-01-16", "Beijing"], ["2016-02-01", "2016-02-03", "Rome"], ["2016-03-03", "2016-03-05", "Paris"], ["2017-01-14", "", "Oslo"]]);
  // BC days sort by the calendar.
  assert.deepEqual(normalizeSchedule({ away: [{ date: "-0218-03-01" }, { date: "-0300-01-01" }] }).away.map((row) => row.date), ["-0300-01-01", "-0218-03-01"]);
});

test("lines in either order, places by where, entries found by their words", () => {
  let s = applyScheduleOps({}, readScheduleLines("[SCHEDULE] add work | what: Labs with Elon Musk | days: Mon | city: Pasadena\n[SCHEDULE] place add | where: Malibu house | frequency: weekends")).schedule;
  assert.deepEqual(s.entries.map((entry) => [entry.kind, entry.what, entry.every, entry.where]), [["work", "Labs with Elon Musk", "Mon", "Pasadena"], ["place", "Malibu house", "weekends", ""]]);
  s = applyScheduleOps(s, readScheduleLines("[SCHEDULE] work add | what: labs with Musk | every: Tue")).schedule;
  assert.deepEqual(s.entries.map((entry) => entry.every), ["Tue", "weekends"]);
  s = applyScheduleOps(s, readScheduleLines("[SCHEDULE] work remove | what: labs with Musk")).schedule;
  assert.equal(s.entries.length, 1);
});

test("a clash needs his own name, and a place by whole words", () => {
  const plans = [{ date: "2016-01-11", where: "LA", near: "", items: [], nights: [], away: null }];
  const event = (title, place) => ({ date: "2016-01-11", title, places: [{ kind: "city", name: place }] });
  assert.equal(clashesIn(plans, [event("The Great Wall visited by tourists", "Beijing")], { leader: "Zandar the Great" }).length, 0);
  assert.equal(clashesIn(plans, [event("Zandar visits Beijing", "Beijing")], { leader: "Zandar the Great" }).length, 1);
  assert.equal(clashesIn(plans, [event("King of Spain visits Madrid", "Madrid")], { leader: "King of Rosehaven" }).length, 0);
  assert.equal(clashesIn(plans, [event("Zandar visits Atlanta", "Atlanta")], { leader: "Zandar" }).length, 1);
  assert.equal(clashesIn(plans, [event("Zandar visits LA", "LA")], { leader: "Zandar" }).length, 0);
});

// "Routines that pay off" (HazePURPLEx, 2026-12-11): what he practises moves his stats by itself, as far as he kept it.
test("a routine builds his stats by the days he kept it, a day away missed, the rest kept toward the next point", async () => {
  const { buildsOf, settleSchedule, readScheduleLines, applyScheduleOps, advisorScheduleBlock, skipScheduleBlock, whereaboutsBlock } = await import("./schedule.js");
  assert.deepEqual(buildsOf("fitness +2, Ring control +1.5, stress -1 a month, nonsense"), [{ stat: "fitness", change: 2 }, { stat: "Ring control", change: 1.5 }, { stat: "stress", change: -1 }]);
  const person = { stats: [{ key: "fitness", label: "Fitness", kind: "index", minimum: 0, maximum: 100 }, { key: "stress", label: "Stress", kind: "index", minimum: 0, maximum: 100 }], values: { fitness: 25, stress: 10 } };
  const filed = applyScheduleOps({}, readScheduleLines("[SCHEDULE] routine add | what: the gym | where: PureGym Peckham | every: Mon, Wed, Fri | builds: fitness +2, stress -1"), { date: "2016-01-04" });
  assert.equal(filed.schedule.entries[0].kind, "routine");
  assert.equal(filed.schedule.entries[0].builds, "fitness +2, stress -1");
  // Four weeks of Mon, Wed, Fri: twelve sessions, a whole month of it.
  let world = { person, schedule: filed.schedule };
  let done = settleSchedule(world, "2016-01-03", "2016-01-31", { player: "Zandar" });
  assert.equal(done.world.person.values.fitness, 27);
  assert.equal(done.world.person.values.stress, 9);
  assert.deepEqual(done.gains, [{ stat: "Fitness", change: 2 }, { stat: "Stress", change: -1 }]);
  assert.deepEqual(done.world.schedule.kept, [{ what: "the gym", sessions: 12, of: 12 }]);
  // A week, with two days away: one session of three, a twelfth of two points kept toward the next.
  world = { person, schedule: { ...filed.schedule, away: [{ date: "2016-02-01", until: "2016-02-03", where: "Leeds" }] } };
  done = settleSchedule(world, "2016-01-31", "2016-02-07", { player: "Zandar" });
  assert.equal(done.world.person.values.fitness, 25, "not a whole point yet");
  assert.deepEqual(done.world.schedule.kept, [{ what: "the gym", sessions: 1, of: 3 }]);
  assert.ok(Math.abs(done.world.schedule.progress.fitness - 1 / 6) < 1e-9);
  // Kept on from there, the fractions add up to whole points.
  const after = settleSchedule(done.world, "2016-02-07", "2016-03-06", { player: "Zandar" });
  assert.equal(after.world.person.values.fitness, 27);
  assert.ok(Math.abs(after.world.schedule.progress.fitness - 1 / 6) < 1e-9);
  // A country's own stat is moved on its sheet where he keeps no such stat; a stat nobody holds is left.
  const country = settleSchedule({ countryStats: { Zandar: { customStats: { morale: 50 } } }, schedule: applyScheduleOps({}, readScheduleLines("[SCHEDULE] work add | what: drills | every: daily | builds: morale +3, nothing +2"), { date: "2016-01-01" }).schedule }, "2016-01-03", "2016-01-31", { player: "Zandar" });
  assert.equal(country.world.countryStats.Zandar.customStats.morale, 53);
  assert.equal("nothing" in country.world.schedule.progress, false);
  // What the AI is told: the routine and what it builds, never a stat line for it; the people he meets never hear of it.
  assert.match(advisorScheduleBlock(done.world, "2016-02-08"), /the gym \(Mon, Wed, Fri\): fitness \+2, stress -1 a month\. Never write a stat line for what a routine builds\./);
  assert.match(advisorScheduleBlock(done.world, "2016-02-08"), /\[SCHEDULE\] <place\|appearance\|work\|routine>/);
  assert.match(skipScheduleBlock(done.world, "2016-02-07", "2016-03-06"), /- Routines: the gym \(12 days\)/);
  assert.ok(!whereaboutsBlock({ ...done.world, schedule: { ...done.world.schedule, settings: { home: "Peckham" } } }, "2016-02-08").includes("gym"));
});

// Review (2026-12-11): a stat built under its key and under its label is one stat; a skip with no routine left
// clears what an earlier one did.
test("a stat named by key or label builds one progress, and an old skip's gains do not outlive its routines", async () => {
  const { settleSchedule, normalizeSchedule } = await import("./schedule.js");
  const person = { stats: [{ key: "ringControl", label: "Ring control", kind: "index", minimum: 0, maximum: 100 }], values: { ringControl: 10 } };
  const schedule = { entries: [
    { kind: "routine", what: "Focus drills", every: "Mon, Wed, Fri", builds: "Ring control +1" },
    { kind: "routine", what: "Meditation", every: "Mon, Wed, Fri", builds: "ringControl +1" },
  ] };
  const done = settleSchedule({ person, schedule }, "2016-01-03", "2016-01-17", { player: "Zandar" });
  assert.equal(done.world.person.values.ringControl, 11, "half a month of each, one point in all");
  assert.deepEqual(Object.keys(done.world.schedule.progress), []);
  const cleared = settleSchedule({ ...done.world, schedule: { ...done.world.schedule, entries: [] , settings: { home: "Peckham" } } }, "2016-01-17", "2016-01-24", { player: "Zandar" });
  assert.deepEqual([normalizeSchedule(cleared.world.schedule).gains, normalizeSchedule(cleared.world.schedule).kept], [[], []]);
});

test("what a routine built fades once no routine keeps it up, never below where it started", async () => {
  const { FADE_GRACE_DAYS, fadingStats, withScheduleFade } = await import("./schedule.js");
  const { addGameDays } = await import("./gameDates.js");
  const person = { stats: [{ key: "fitness", label: "Fitness", kind: "index", minimum: 0, maximum: 100 }, { key: "charm", label: "Charm", kind: "index", minimum: 0, maximum: 100 }], values: { fitness: 40, charm: 30 } };
  const gym = applyScheduleOps({}, readScheduleLines("[SCHEDULE] routine add | what: the gym | every: daily | builds: fitness +6"), { date: "2016-01-01" }).schedule;
  let world = { person, schedule: gym };
  // A month of the gym: +6, and the floor kept at 40.
  world = settleSchedule(world, "2016-01-01", "2016-01-29").world;
  assert.equal(world.person.values.fitness, 46);
  assert.deepEqual(normalizeSchedule(world.schedule).built.fitness, { floor: 40, last: "2016-01-29" });
  assert.deepEqual(fadingStats(world), []);
  // The routine ends: nothing fades in the grace, then a point every 14 days.
  world = { ...world, schedule: { ...normalizeSchedule(world.schedule), entries: [] } };
  assert.equal(fadingStats(world)[0].label, "Fitness");
  const grace = settleSchedule(world, "2016-01-29", addGameDays("2016-01-29", FADE_GRACE_DAYS)).world;
  assert.equal(grace.person.values.fitness, 46);
  const later = settleSchedule(grace, addGameDays("2016-01-29", FADE_GRACE_DAYS), addGameDays("2016-01-29", FADE_GRACE_DAYS + 28)).world;
  assert.equal(later.person.values.fitness, 44);
  assert.ok(normalizeSchedule(later.schedule).gains.some((gain) => gain.stat === "Fitness" && gain.change === -2));
  assert.match(advisorScheduleBlock(later, "2016-03-20"), /Fading[^\n]*Fitness \(no lower than 40\)/);
  // A year away: no lower than 40, and no longer fading.
  const year = settleSchedule(later, "2016-03-25", "2017-03-25").world;
  assert.equal(year.person.values.fitness, 40);
  assert.deepEqual(fadingStats(year), []);
  // Charm was never built: untouched.
  assert.equal(year.person.values.charm, 30);
  // Off: nothing fades.
  const off = { ...grace, schedule: withScheduleFade(grace.schedule, "off") };
  assert.equal(settleSchedule(off, "2016-02-12", "2016-04-12").world.person.values.fitness, 46);
  // The routine back: no fade.
  const back = { ...grace, schedule: gym };
  assert.ok(settleSchedule({ ...back, schedule: { ...normalizeSchedule(gym), built: normalizeSchedule(grace.schedule).built } }, "2016-02-12", "2016-03-12").world.person.values.fitness >= 46);
});

// Review of the calendar and time skips, 2026-12-13: a plan for the day a skip starts on was never played nor
// answered, and stayed "planned" on a day gone.
test("a plan for the day the skip starts on is played by it and answered", async () => {
  const { settleSchedule, skipScheduleBlock, withPlan } = await import("./schedule.js");
  const world = { schedule: withPlan({ settings: { home: "Oxford" } }, { date: "2016-01-01", part: "evening", what: "Dinner with Mia" }) };
  assert.match(skipScheduleBlock(world, "2016-01-01", "2016-01-08"), /2016-01-01 \(today, later on\) \(evening\): Dinner with Mia/);
  const settled = settleSchedule(world, "2016-01-01", "2016-01-08");
  assert.equal(settled.world.schedule.plans[0].status, "done");
});

// HazePURPLEx's save, 2026-12-13: "Final-year lectures: 0 of 21" in October, for lectures that ended in March.
test("a routine is counted over the days it ran, and one that had ended is left out", async () => {
  const { settleSchedule } = await import("./schedule.js");
  const world = { schedule: { settings: { home: "Oxford" }, entries: [
    { kind: "work", what: "Lectures", every: "weekdays", until: "2016-03-12", builds: "intellect +1" },
    { kind: "routine", what: "Gym", every: "Mon, Wed, Fri", builds: "fitness +2" },
    { kind: "routine", what: "Revision", every: "weekdays", from: "2016-09-26", builds: "intellect +1" },
  ] } };
  const kept = settleSchedule(world, "2016-09-09", "2016-10-09").world.schedule.kept;
  assert.deepEqual(kept.map((row) => row.what), ["Gym", "Revision"]);
  // Revision began on the 26th: ten weekdays of it, not a month's.
  assert.deepEqual(kept.find((row) => row.what === "Revision"), { what: "Revision", sessions: 10, of: 10 });
});

test("a plan he says he has had is done, and no skip asks about it again", async () => {
  const { nextMeeting: next, withPlanDone: done, withPlan: plan } = await import("./schedule.js");
  const s = plan({}, { date: "2016-01-24", part: "morning", time: "11:00", what: "meeting with Rowan Fenn", with: "Rowan Fenn", source: "you" });
  const meeting = next(s, "2016-01-24", { tonight: true });
  assert.ok(meeting.id);
  assert.equal(next(done(s, meeting.id), "2016-01-24", { tonight: true }), null);
  assert.equal(done(s, meeting.id).plans[0].status, "done");
});

test("a plan said for tomorrow or Friday is on that day, and a plan is moved to the day it is told", () => {
  const today = "2016-01-01", said = (lines, schedule = {}) => applyScheduleOps(schedule, readScheduleLines([lines].flat().join("\n")), { date: today, source: "Advisor" }); // A Friday.
  const on = (what) => said(`[SCHEDULE] plan add | date: ${what} | what: Dinner`).schedule.plans.map((plan) => plan.date);
  assert.deepEqual(["today", "tonight", "tomorrow", "Tomorrow night", "Friday", "next Tuesday", "on Sat", "some day"].map(on), [["2016-01-01"], ["2016-01-01"], ["2016-01-02"], ["2016-01-02"], ["2016-01-08"], ["2016-01-05"], ["2016-01-02"], []]);
  assert.deepEqual(said("[SCHEDULE] away | date: tomorrow | until: Monday | where: Paris").schedule.away.map(({ date, until }) => [date, until]), [["2016-01-02", "2016-01-04"]]);
  const booked = said(["[SCHEDULE] plan add | date: 2016-01-15 | part: evening | what: Dinner with Callum | where: Soho", "[SCHEDULE] plan add | date: 2016-01-20 | what: Union debate"]).schedule;
  const dates = (line) => said(line, booked).schedule.plans.map((plan) => `${plan.date} ${plan.what} ${plan.status}`);
  assert.deepEqual(dates("[SCHEDULE] plan update | date: 2016-01-16 | what: Dinner"), ["2016-01-16 Dinner with Callum planned", "2016-01-20 Union debate planned"]);
  assert.deepEqual(dates("[SCHEDULE] plan update | date: 2016-01-01 | what: Dinner with Callum | status: done"), ["2016-01-01 Dinner with Callum done", "2016-01-20 Union debate planned"]);
  assert.deepEqual(dates("[SCHEDULE] plan remove | what: Union debate"), ["2016-01-15 Dinner with Callum planned"]);
  assert.equal(dates("[SCHEDULE] plan add | date: 2016-01-22 | what: Dinner with Callum").length, 3, "a second one is a second one");
  // One that could be either is left alone, and so is one a skip's line has on the wrong day.
  const two = said("[SCHEDULE] plan add | date: 2016-01-22 | what: Dinner with Ann", booked).schedule;
  assert.equal(said("[SCHEDULE] plan update | date: 2016-01-23 | what: Dinner", two).notes.length, 0);
  assert.equal(applyScheduleOps(booked, readScheduleLines("[SCHEDULE] plan update | date: 2016-01-16 | what: Dinner"), { date: today, source: "time skip" }).notes.length, 0);
});

test("a plan for a day the planner can't read says so, and is not dropped in silence", () => {
  const add = fileScheduleReply({}, "[SCHEDULE] plan add | date: some day | what: Dinner with Marta", { date: "2016-01-01" });
  assert.equal(add.changed, false);
  assert.deepEqual(add.warnings, ['Dinner with Marta: "some day" is not a day the planner can read, so it is not in your plans']);
  const kept = fileScheduleReply({}, "[SCHEDULE] plan add | date: 2016-01-05 | what: Dinner with Marta", { date: "2016-01-01" });
  assert.deepEqual(kept.warnings, []);
  const move = fileScheduleReply(kept.world, "[SCHEDULE] plan update | date: whenever | what: Dinner with Marta", { date: "2016-01-01" });
  assert.deepEqual([move.changed, move.warnings.length], [false, 1]);
});

test("a routine that begins next Monday begins then", () => {
  const filed = (line) => fileScheduleReply({}, `[SCHEDULE] routine add | what: Judo | every: every morning | ${line}`, { date: "2019-05-13" });
  const { from, until } = filed("from: next Monday | until: 30 June").world.schedule.entries[0];
  assert.deepEqual([from, until], ["2019-05-20", "2019-06-30"]);
  assert.deepEqual([filed("from: September | until: none").world.schedule.entries[0].from, filed("until: none").warnings], ["2019-09-01", []]);
  const odd = filed("until: he is bored of it");
  assert.equal(odd.world.schedule.entries[0].until, "");
  assert.ok(odd.warnings.some((warning) => warning.includes("he is bored of it")));
});
