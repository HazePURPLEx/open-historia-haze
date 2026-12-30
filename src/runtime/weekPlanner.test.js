import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  dayPlan, fileScheduleReply, keepsSchedule, normalizeSchedule, pastPlans, plansOfWeek, settleSchedule, skipScheduleBlock, advisorScheduleBlock,
  endsBeforeItStarts, withLastWeekCopied, withPlan, withoutPlan,
} from "./schedule.js";
import { planSuggestions } from "./weekPlanner.js";
import { describeRecordChanges } from "./recordChanges.js";

const world = () => ({
  schedule: { settings: { home: "Balliol College, Oxford" }, entries: [{ kind: "routine", what: "the gym", every: "Mon, Wed", builds: "fitness +2" }] },
  character: { studies: [{ name: "University of Oxford", subject: "PPE", status: "attending" }], jobs: [{ name: "The Turf Tavern", role: "bar staff", status: "working" }], powers: [{ name: "Teleportation" }], businesses: [] },
  circle: { people: [{ name: "Callum Reid", group: "friend" }, { name: "JAX", group: "secret" }, { name: "Mr Hale", group: "people", status: "dead" }] },
  household: { girlfriends: [{ name: "Amy Lee" }], contacts: [{ name: "amy lee" }] },
});

test("a plan is the Schedule's: kept by day and part, in the day's plan, and it makes the schedule kept", () => {
  let s = withPlan(world().schedule, { date: "2016-01-12", part: "evening", what: "Dinner with Callum", kind: "social", with: "Callum Reid", where: "Turl Street" });
  s = withPlan(s, { date: "2016-01-12", part: "morning", what: "Tutorial", kind: "study" });
  const plans = normalizeSchedule(s).plans;
  assert.deepEqual(plans.map((plan) => plan.part), ["morning", "evening"]);
  assert.equal(keepsSchedule({ schedule: { plans } }), true);
  const day = dayPlan({ schedule: s }, "2016-01-12");
  assert.deepEqual(day.items.filter((item) => item.kind === "plan").map((item) => `${item.part}:${item.what}`), ["morning:Tutorial", "evening:Dinner with Callum"]);
  assert.match(advisorScheduleBlock({ schedule: s }, "2016-01-11"), /planned \(evening\): Dinner with Callum \(Turl Street\) with Callum Reid/);
  assert.equal(plansOfWeek(s, "2016-01-11").length, 2);
  assert.equal(normalizeSchedule(withoutPlan(s, plans[0].id)).plans.length, 1);
});

test("the week before is copied a week on, into the slots still free", () => {
  let s = withPlan({}, { date: "2016-01-05", part: "evening", what: "Pub quiz" });
  s = withPlan(s, { date: "2016-01-06", part: "morning", what: "Run" });
  s = withPlan(s, { date: "2016-01-13", part: "morning", what: "Exam" });
  const copied = normalizeSchedule(withLastWeekCopied(s, "2016-01-11")).plans.filter((plan) => plan.date >= "2016-01-11");
  assert.deepEqual(copied.map((plan) => `${plan.date} ${plan.part} ${plan.what}`), ["2016-01-12 evening Pub quiz", "2016-01-13 morning Exam"]);
});

test("the skip is told every plan of its period and answers each; one it leaves is done, one on a day away missed", () => {
  let w = world();
  w.schedule = withPlan(w.schedule, { date: "2016-01-12", part: "evening", what: "Dinner with Callum", with: "Callum Reid" });
  w.schedule = withPlan(w.schedule, { date: "2016-01-13", part: "afternoon", what: "Study PPE" });
  w.schedule = withPlan(w.schedule, { date: "2016-01-14", part: "night", what: "Night out" });
  w.schedule = withPlan(w.schedule, { date: "2016-01-20", part: "morning", what: "Lecture" });
  w.schedule = { ...normalizeSchedule(w.schedule), away: [{ date: "2016-01-14", where: "London", why: "a funeral" }] };
  const block = skipScheduleBlock(w, "2016-01-11", "2016-01-18", { leader: "Zandar" });
  assert.match(block, /HIS PLANS FOR THIS PERIOD: Zandar chose these himself/);
  assert.match(block, /- Tuesday 2016-01-12 \(evening\): Dinner with Callum with Callum Reid/);
  assert.match(block, /plan \| date: <its date> \| what: <it, as listed> \| status: <done or missed> \| outcome:/);
  assert.doesNotMatch(block, /Lecture/);
  const settled = settleSchedule(w, "2016-01-11", "2016-01-18", { lines: [
    "plan | date: 2016-01-12 | what: dinner with callum | status: done | outcome: They argued Rawls till midnight; Callum is now firmly his best friend.",
    "plan | date: 2016-01-15 | what: Something never planned | outcome: invented",
  ] });
  const plans = normalizeSchedule(settled.world.schedule).plans;
  const by = (what) => plans.find((plan) => plan.what === what);
  assert.equal(by("Dinner with Callum").status, "done");
  assert.match(by("Dinner with Callum").outcome, /Rawls/);
  assert.equal(by("Study PPE").status, "done");
  assert.equal(by("Night out").status, "missed");
  assert.equal(by("Lecture").status, "planned");
  assert.equal(plans.some((plan) => plan.what === "Something never planned"), false);
  assert.deepEqual(pastPlans(settled.world.schedule, "2016-01-18").map((plan) => plan.what), ["Night out", "Study PPE", "Dinner with Callum"]);
});

test("the Advisor adds and calls off plans with its schedule lines", () => {
  const added = fileScheduleReply({ schedule: {} }, "Done.\n[SCHEDULE] plan add | date: 2016-01-15 | part: evening | what: Union debate | where: Oxford Union", { date: "2016-01-11" });
  assert.equal(added.reply, "Done.");
  assert.equal(normalizeSchedule(added.world.schedule).plans[0].what, "Union debate");
  const off = fileScheduleReply(added.world, "[SCHEDULE] plan remove | date: 2016-01-15 | what: union debate", { date: "2016-01-11" });
  assert.equal(normalizeSchedule(off.world.schedule).plans.length, 0);
});

test("what the planner offers comes from his own records", () => {
  const groups = Object.fromEntries(planSuggestions(world()).map(({ group, plans }) => [group, plans.map((plan) => plan.what)]));
  assert.deepEqual(groups["Studies and work"], ["Lectures and classes at University of Oxford", "Study PPE", "Shift at The Turf Tavern (bar staff)"]);
  assert.deepEqual(groups.Routines, ["the gym"]);
  assert.deepEqual(groups.People, ["See Callum Reid"]);
  assert.deepEqual(groups.Dates, ["Date with Amy Lee"]);
  assert.deepEqual(groups.Powers, ["Train Teleportation"]);
  assert.ok(groups.Everyday.includes("Night out"));
});

test("plans are undoable and told in the history of changes", () => {
  const before = { schedule: {} };
  const after = { schedule: withPlan({}, { date: "2016-01-12", part: "evening", what: "Dinner with Callum" }) };
  const { notes, sections } = describeRecordChanges(before, after);
  assert.deepEqual(sections, ["schedule"]);
  assert.deepEqual(notes, ["Plan: + Dinner with Callum (12 Jan 2016 evening)"]);
});

test("the dock shows Plan, with the week on it, wherever the personal screens are", () => {
  const dock = readFileSync(new URL("../Game/GameUI/hudDock.js", import.meta.url), "utf8");
  assert.match(dock, /"power", "plan", "science"/);
  assert.match(dock, /plan: character \|\| personal/);
});

test("an auto skip that stops early answers only the plans of the days it reached", () => {
  let w = world();
  w.schedule = withPlan(w.schedule, { date: "2016-01-12", part: "evening", what: "Dinner with Callum" });
  w.schedule = withPlan(w.schedule, { date: "2016-02-01", part: "evening", what: "Union ball" });
  const settled = settleSchedule(w, "2016-01-11", "2016-01-18", { lines: [
    "plan | date: 2016-01-12 | what: Dinner with Callum | outcome: fine",
    "plan | date: 2016-02-01 | what: Union ball | status: done | outcome: too early",
  ] });
  const plans = normalizeSchedule(settled.world.schedule).plans;
  assert.equal(plans.find((plan) => plan.what === "Union ball").status, "planned");
  assert.equal(plans.find((plan) => plan.what === "Union ball").outcome, "");
  assert.match(skipScheduleBlock(w, "2016-01-11", "2016-02-10", { leader: "Zandar" }), /Where the period ends before a plan's day, leave that plan unanswered/);
});

test("someone he has made plans with knows of the ones still to come, and nobody else does", async () => {
  const { plansWithBlock, whereaboutsBlock } = await import("./schedule.js");
  let s = withPlan({}, { date: "2016-01-15", part: "evening", what: "Dinner", where: "Turl Street", with: "Callum Reid, Amy Lee" });
  s = withPlan(s, { date: "2016-01-09", part: "evening", what: "Old pint", with: "Callum Reid" });
  s = withPlan(s, { date: "2016-01-16", part: "night", what: "Date with Amy Lee", with: "Amy Lee" });
  const w = { schedule: s };
  const callum = plansWithBlock(w, "callum reid", "2016-01-11", { leader: "Zandar" });
  assert.match(callum, /\[Plans Zandar Has Made With You\]\n- Friday 2016-01-15 \(evening\): Dinner at Turl Street/);
  assert.doesNotMatch(callum, /Old pint|Date with Amy Lee/);
  assert.match(plansWithBlock(w, "Amy Lee", "2016-01-11"), /Dinner[\s\S]*Date with Amy Lee/);
  assert.equal(plansWithBlock(w, "Callum", "2016-01-11"), "");
  assert.doesNotMatch(whereaboutsBlock({ schedule: { ...normalizeSchedule(s), settings: { home: "Oxford" } } }, "2016-01-15"), /Dinner/);
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  assert.match(main, /plansWithBlock\(worldData, participantName\(speaker\), gameData\?\.gameDate/);
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /plansWithBlock\(world, author, normalizeString\(bundle\.game\?\.gameDate\), \{ leader: him \}\)/);
});

test("a scenario saved from a game keeps only the plans still to be played", async () => {
  const { scenarioRecordSeed } = await import("../../server/scenarioRecords.js");
  const seed = scenarioRecordSeed("schedule", { plans: [
    { id: "a", date: "2016-01-12", what: "Played", status: "done", outcome: "x" },
    { id: "b", date: "2016-01-20", what: "Still to come", status: "planned" },
  ] });
  assert.deepEqual(seed.plans.map((plan) => plan.what), ["Still to come"]);
});

test("a plan for the day a skip lands on is left for him to play", () => {
  let w = world();
  w.schedule = withPlan(w.schedule, { date: "2016-01-07", part: "evening", what: "Pub with Callum", with: "Callum Reid" });
  w.schedule = withPlan(w.schedule, { date: "2016-01-08", part: "evening", what: "The cottage, first night", with: "Amy Lee" });
  const block = skipScheduleBlock(w, "2016-01-07", "2016-01-08", { leader: "Zandar" });
  assert.match(block, /Pub with Callum/);
  assert.doesNotMatch(block, /The cottage/);
  const plans = normalizeSchedule(settleSchedule(w, "2016-01-07", "2016-01-08", { lines: [] }).world.schedule).plans;
  assert.equal(plans.find((plan) => plan.what === "Pub with Callum").status, "done");
  assert.equal(plans.find((plan) => plan.what === "The cottage, first night").status, "planned");
});

test("the Timeline's next plan: the first still to come after today, never today's or a done one", async () => {
  const { nextPlan } = await import("./schedule.js");
  const schedule = { plans: [
    { date: "2016-01-20", what: "Travelodge" },
    { date: "2016-01-15", what: "Shoot at the studio", part: "evening" },
    { date: "2016-01-15", what: "Tutorial", part: "morning" },
    { date: "2016-01-14", what: "Today's lunch" },
    { date: "2016-01-16", what: "Done already", status: "done" },
  ] };
  assert.deepEqual(nextPlan(schedule, "2016-01-14"), { date: "2016-01-15", what: "Tutorial", part: "morning", days: 1 });
  assert.equal(nextPlan(schedule, "2016-01-20"), null);
  assert.equal(nextPlan({}, "2016-01-14"), null);
  const time = (await import("node:fs")).readFileSync(new URL("../Game/GameUI/time.jsx", import.meta.url), "utf8");
  assert.match(time, /onClick=\{\(\) => \{ if \(!blocked\) onJump\(upcoming\.days\); \}\}/);
});

test("the Week Planner reads his ventures, so it offers work on each one", async () => {
  const { readFileSync } = await import("node:fs");
  const panel = readFileSync(new URL("../Game/GameUI/plan/WeekPage.jsx", import.meta.url), "utf8");
  assert.match(panel.match(/const selectRecords = [^\n]*/)[0], /ventures: world\?\.ventures/);
  const groups = Object.fromEntries(planSuggestions({ ventures: { ventures: [{ name: "Z Clerk", kind: "app", stage: "launched" }] } }).map(({ group, plans }) => [group, plans.map((plan) => plan.what)]));
  assert.deepEqual(groups.Ventures, ["Work on Z Clerk"]);
});

// "A massive chore to fill out each week if you missed the last week" (HazePURPLEx, 2026-12-15).
test("Copy my last week: the last week with plans, however many weeks back, onto this one", async () => {
  const { withLastWeekCopied, withPlan, plansOfWeek } = await import("./schedule.js");
  let s = withPlan({}, { date: "2016-01-01", part: "morning", what: "Work on Z Chaser" });
  s = withPlan(s, { date: "2016-01-02", part: "afternoon", what: "See Lorraine Zandarian", kind: "social", with: "Lorraine Zandarian" });
  // Three weeks on, two weeks of nothing between: the same days of the week, three weeks later.
  const copied = withLastWeekCopied(s, "2016-01-22");
  assert.deepEqual(plansOfWeek(copied, "2016-01-22").map((p) => [p.date, p.part, p.what]), [["2016-01-22", "morning", "Work on Z Chaser"], ["2016-01-23", "afternoon", "See Lorraine Zandarian"]]);
  // Still the week before when there is one; nothing to copy, nothing done.
  assert.deepEqual(plansOfWeek(withLastWeekCopied(s, "2016-01-08"), "2016-01-08").map((p) => p.date), ["2016-01-08", "2016-01-09"]);
  assert.equal(withLastWeekCopied({}, "2016-01-08").plans.length, 0);
});

test("a business that is a venture too is offered once in the planner", () => {
  const offers = planSuggestions({ character: { businesses: [{ id: "k", name: "Kinetix plc", status: "open" }, { id: "c", name: "The Corner Shop", status: "open" }] }, ventures: { ventures: [{ name: "Kinetix plc", kind: "app", stage: "launched" }] } }).flatMap(({ plans }) => plans.map((plan) => plan.what)).filter((what) => what.startsWith("Work on"));
  assert.deepEqual(offers, ["Work on The Corner Shop", "Work on Kinetix plc"]);
});

test("Do this every week: a plan made a routine on the days it is planned, its plans taken out, and it works as hard", async () => {
  const { withPlan, withPlanAsRoutine, normalizeSchedule } = await import("./schedule.js");
  const { routinesOf, workOn, normalizeVentures } = await import("./ventures.js");
  let s = {};
  for (let day = 5; day <= 11; day += 1) for (const part of ["morning", "night"]) s = withPlan(s, { date: `2016-02-${String(day).padStart(2, "0")}`, part, what: "Work on Z Chaser", kind: "project" });
  s = withPlan(s, { date: "2016-02-06", part: "afternoon", what: "See Lorraine Zandarian", kind: "social" });
  const made = normalizeSchedule(withPlanAsRoutine(s, s.plans[0].id, "2016-02-05"));
  assert.deepEqual(made.entries.map((e) => [e.kind, e.what, e.every, e.from]), [["routine", "Work on Z Chaser", "daily", "2016-02-05"]]);
  assert.deepEqual(made.plans.map((p) => p.what), ["See Lorraine Zandarian"], "the routine does them now");
  // Two days a week: "Tue, Sat"; a third day later joins it.
  let few = withPlan({}, { date: "2016-02-09", part: "morning", what: "Gym" });
  few = withPlan(few, { date: "2016-02-06", part: "morning", what: "Gym" });
  const two = normalizeSchedule(withPlanAsRoutine(few, few.plans[0].id, "2016-02-05"));
  assert.equal(two.entries[0].every, "Tue, Sat");
  const more = withPlan(two, { id: "gym-fri", date: "2016-02-12", part: "morning", what: "Gym" });
  const three = normalizeSchedule(withPlanAsRoutine(more, "gym-fri", "2016-02-12"));
  assert.deepEqual(three.entries.map((e) => e.every), ["Tue, Fri, Sat"]);
  // A daily routine is seven sessions a week on the venture it names, as seven plans were.
  const chaser = normalizeVentures({ ventures: [{ name: "Z Chaser", kind: "app", stage: "launched" }] }).ventures[0];
  assert.equal(workOn(chaser, 7, { routines: routinesOf({ schedule: made }) }), 7);
  assert.equal(workOn(chaser, 7, { routines: routinesOf({ schedule: { entries: [{ kind: "routine", what: "Work on Z Chaser" }] } }) }), 1, "weekly, as before");
});

// HazePURPLEx's Fate: London save (2026-12-15): "Work on Z-Bills" in all four parts of every day, 28 plans a week, each
// shown and each answered, made skips far slower. A run of the same plan is one line, and only a plan with someone in
// it must be answered: one left unanswered happened as planned.
test("a run of the same plan is one line, and only plans with someone must be answered", () => {
  let w = world();
  for (let day = 11; day <= 17; day += 1) {
    for (const part of ["morning", "afternoon", "evening", "night"]) w.schedule = withPlan(w.schedule, { date: `2016-01-${day}`, part, what: "Work on Z-Bills", kind: "project" });
  }
  w.schedule = withPlan(w.schedule, { date: "2016-01-13", part: "evening", what: "Dinner", with: "Callum Reid" });
  const block = skipScheduleBlock(w, "2016-01-11", "2016-01-18", { leader: "Zandar" });
  assert.equal((block.match(/Work on Z-Bills/g) ?? []).length, 1);
  assert.match(block, /- Work on Z-Bills: 28 times, Monday 2016-01-11 to Sunday 2016-01-17 \(mornings, afternoons, evenings, nights\)/);
  assert.match(block, /- Wednesday 2016-01-13 \(evening\): Dinner with Callum Reid/);
  assert.match(block, /Answer EVERY plan with someone in it/);
  assert.match(block, /one left unanswered happened as planned/);
  const settled = settleSchedule(w, "2016-01-11", "2016-01-18", { lines: [] });
  const plans = normalizeSchedule(settled.world.schedule).plans;
  assert.equal(plans.filter((plan) => plan.what === "Work on Z-Bills" && plan.status === "done").length, 28);
  // With nobody in any plan, nothing is required.
  let alone = world();
  alone.schedule = withPlan(alone.schedule, { date: "2016-01-12", part: "morning", what: "Run" });
  assert.doesNotMatch(skipScheduleBlock(alone, "2016-01-11", "2016-01-18", { leader: "Zandar" }), /Answer EVERY plan/);
});

test("Clear week: its plans alone, or the routines that come round in it too, and nothing else of his", async () => {
  const { routinesOfWeek, withWeekCleared, withoutScheduleEntry } = await import("./schedule.js");
  const base = normalizeSchedule({ entries: [
    { kind: "routine", what: "Work on Tally", every: "Fri" },
    { kind: "routine", what: "Work on Z-Tally", every: "Fri, Sat" },
    { kind: "routine", what: "Later course", every: "daily", from: "2016-03-01" },
    { kind: "work", what: "Shift", every: "Mon" },
  ] });
  let s = withPlan(base, { date: "2016-01-02", part: "morning", what: "Gym" });
  s = withPlan(s, { date: "2016-01-12", part: "morning", what: "Next week" });
  assert.deepEqual(routinesOfWeek(s, "2016-01-01").map((entry) => entry.what), ["Work on Tally", "Work on Z-Tally"]);
  const plansOnly = withWeekCleared(s, "2016-01-01");
  assert.deepEqual(plansOnly.plans.map((plan) => plan.what), ["Next week"]);
  assert.equal(plansOnly.entries.length, 4);
  const both = withWeekCleared(s, "2016-01-01", { routines: true });
  assert.deepEqual(both.plans.map((plan) => plan.what), ["Next week"]);
  assert.deepEqual(both.entries.map((entry) => entry.what), ["Later course", "Shift"]);
  // One routine's own button.
  const one = withoutScheduleEntry(s, s.entries[0].id);
  assert.deepEqual(dayPlan({ schedule: one }, "2016-01-01").items.map((item) => item.what), ["Work on Z-Tally"]);
});

test("plans for the day a skip lands on and after are told to it as still to come, and so is what he arranged by text", async () => {
  const { waitingPlansBlock } = await import("./schedule.js");
  const { phoneTextsPromptBlock } = await import("./phoneTexts.js");
  const w = world();
  w.schedule = withPlan(w.schedule, { date: "2016-01-17", part: "evening", what: "Pub", with: "Callum Reid" });
  w.schedule = withPlan(w.schedule, { date: "2016-01-19", part: "morning", what: "Meet Clemency", with: "Clemency Ashworth" });
  w.schedule = withPlan(w.schedule, { date: "2016-03-19", part: "morning", what: "Far off" });
  const block = waitingPlansBlock(w, "2016-01-19", { leader: "Zandar" });
  assert.match(block, /Tue\w* 2016-01-19 \(morning\): Meet Clemency with Clemency Ashworth/);
  assert.match(block, /never bring one forward/);
  assert.doesNotMatch(block, /Pub|Far off/);
  // A skip past its day plays it: it is not among those waiting.
  assert.equal(waitingPlansBlock(w, "2016-01-22"), "");
  w.phone = { threads: [{ author: "Clemency Ashworth", messages: [{ from: "them", text: "Tuesday, 11am", date: "2016-01-15", round: 3 }] }] };
  assert.match(phoneTextsPromptBlock(w, { round: 3, player: "Zandar", skip: true, to: "2016-01-19" }), /ends on the morning of 2016-01-19\..*has not happened yet/);
  assert.doesNotMatch(phoneTextsPromptBlock(w, { round: 3, player: "Zandar" }), /has not happened yet/);
});

test("nobody under 18 by the records is offered as a date", () => {
  const lovers = ["Grown Woman", "Turned Seventeen", "No Age"].map((name, at) => ({ id: `l-${at}`, name, status: "ongoing" }));
  const world = { household: { lovers }, circle: { people: [{ id: "1", name: "Grown Woman", born: "1988-02-02", stage: "dating" }, { id: "2", name: "Turned Seventeen", born: "1999-06-01", stage: "dating" }] } };
  assert.deepEqual(planSuggestions(world, { date: "2016-12-11" }).find(({ group }) => group === "Dates").plans.map(({ with: who }) => who), ["Grown Woman", "No Age"]);
});

test("Copy my last week keeps each plan's own time, and every plan of a morning", () => {
  let s = {};
  for (const [time, what] of [["09:15", "Breakfast"], ["11:45", "Coffee"]]) s = withPlan(s, { date: "2016-01-07", time, what });
  for (const what of ["Read", "Write letters"]) s = withPlan(s, { date: "2016-01-05", part: "evening", what });
  const week = (kept) => plansOfWeek(kept, "2016-01-08").map((plan) => [plan.date, plan.time || plan.part, plan.what]);
  const copied = withLastWeekCopied(s, "2016-01-08");
  assert.deepEqual(week(copied), [["2016-01-12", "evening", "Read"], ["2016-01-12", "evening", "Write letters"], ["2016-01-14", "09:15", "Breakfast"], ["2016-01-14", "11:45", "Coffee"]]);
  // Pressed again, nothing comes twice.
  assert.deepEqual(week(withLastWeekCopied(copied, "2016-01-08")), week(copied));
  // What this week already has at that time stays, and only that one is left out.
  const busy = withLastWeekCopied(withPlan(s, { date: "2016-01-14", time: "11:45", what: "Dentist" }), "2016-01-08");
  assert.deepEqual(week(busy).slice(2), [["2016-01-14", "09:15", "Breakfast"], ["2016-01-14", "11:45", "Dentist"]]);
});

test("a form whose Until is before its From holds no day", () => {
  assert.equal(endsBeforeItStarts({ from: "2016-01-09", until: "2016-01-02" }), true);
  assert.equal(endsBeforeItStarts({ date: "2016-01-09", until: "2016-01-02" }), true);
  for (const fine of [{}, { from: "2016-01-09" }, { until: "2016-01-02" }, { from: "2016-01-09", until: "2016-01-09" }, { from: "2016-01-09", until: "2016-02-01" }]) assert.equal(endsBeforeItStarts(fine), false);
});
