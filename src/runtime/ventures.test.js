import { test } from "node:test";
import assert from "node:assert/strict";
import {
  advisorVenturesBlock, applyVentureOps, fileVentureReply, kindOf, monthlyIncome, normalizeVentures, plansOfPeriod, readVentureLines, settleVentures, skipVenturesBlock, ventureSuggestions, withRelease, withVenture,
} from "./ventures.js";
import { planSuggestions } from "./weekPlanner.js";
import { describeRecordChanges, RECORD_SECTIONS } from "./recordChanges.js";
import { withMoneyIn, withMoneyOut } from "./character.js";

const channel = (extra = {}) => withVenture({}, { name: "Zandar Plays", kind: "youtube", stage: "launched", audience: 10000, quality: 60, ...extra });

test("kinds are read from how they are written", () => {
  assert.equal(kindOf("YouTube"), "youtube");
  assert.equal(kindOf("a mobile game"), "game");
  assert.equal(kindOf("Podcast"), "podcast");
  assert.equal(kindOf("Spotify"), "music");
  assert.equal(kindOf("pottery"), "");
  assert.equal(normalizeVentures({ ventures: [{ name: "X", kind: "pottery" }] }).ventures[0].kind, "other");
});

test("the Advisor starts, plans a release for and closes a venture, and its lines leave the reply", () => {
  const reply = "Good idea.\n[VENTURE] add | name: Zandar Plays | kind: YouTube | platform: YouTube | stage: building | costs: 20\n[VENTURE] release | name: Zandar Plays | what: Oxford in 60 seconds | date: 2016-01-20";
  const filed = fileVentureReply({}, reply, { date: "2016-01-10" });
  assert.equal(filed.reply, "Good idea.");
  const [venture] = filed.world.ventures.ventures;
  assert.equal(venture.kind, "youtube");
  assert.equal(venture.stage, "building");
  assert.equal(venture.costs, 20);
  assert.equal(venture.audience, 0);
  assert.equal(venture.started, "2016-01-10");
  assert.deepEqual(venture.releases.map((rel) => [rel.what, rel.status, rel.date]), [["Oxford in 60 seconds", "planned", "2016-01-20"]]);
  const gone = fileVentureReply(filed.world, "[VENTURE] remove | name: zandar plays");
  assert.equal(gone.world.ventures.ventures.length, 0);
});

test("an update of a venture he has not started is not filed", () => {
  const filed = fileVentureReply({}, "[VENTURE] update | name: Ghost | audience: 5000");
  assert.equal(filed.changed, false);
});

test("a time skip moves the audience, files a release with how it did, and may not start ventures", () => {
  const ops = readVentureLines("venture update | name: Zandar Plays | audience: +2,500 | quality: 65 | momentum: rising | release: Oxford in 60 seconds | result: 40k views\nventure update | name: New Thing | audience: 900", { tagged: false });
  const done = applyVentureOps(channel(), ops, { date: "2016-02-01", skip: true });
  const [venture] = done.ventures.ventures;
  assert.equal(done.ventures.ventures.length, 1);
  assert.equal(venture.audience, 12500);
  assert.equal(venture.quality, 65);
  assert.equal(venture.momentum, "rising");
  assert.deepEqual(venture.releases.map((rel) => [rel.what, rel.status, rel.result]), [["Oxford in 60 seconds", "out", "40k views"]]);
  assert.equal(applyVentureOps(channel(), readVentureLines("venture update | name: Zandar Plays | audience: -10%", { tagged: false }), { skip: true }).ventures.ventures[0].audience, 9000);
  assert.equal(applyVentureOps(channel(), readVentureLines("venture update | name: Zandar Plays | audience: 12.4k", { tagged: false }), { skip: true }).ventures.ventures[0].audience, 12400);
});

test("its money comes from the audience at the kind's rate, less its costs; nothing before it is out", () => {
  assert.equal(monthlyIncome(channel().ventures[0]), 200);
  assert.equal(monthlyIncome(channel({ stage: "building" }).ventures[0]), 0);
  assert.equal(monthlyIncome(channel({ rate: 0.1 }).ventures[0]), 1000);
  const plans = [{ date: "2016-01-05", what: "Work on Zandar Plays", status: "done" }];
  const settled = settleVentures(channel({ costs: 30 }), "2016-01-01", "2016-01-31", { lines: ["venture update | name: Zandar Plays | audience: 12000"], plans });
  // The average of 10,000 and 12,000 for 30 days at 0.02 a month.
  assert.deepEqual(settled.payments.map((entry) => [entry.name, entry.amount]), [["Zandar Plays", 220]]);
  assert.deepEqual(settled.costs.map((entry) => entry.amount), [30]);
  assert.equal(settled.ventures.ventures[0].earned, 190);
  assert.equal(settled.ventures.ventures[0].history.at(-1).audience, 12000);
});

test("one nobody worked on fades, and after three skips is fading; a missed plan is not work", () => {
  let record = channel();
  for (let round = 0; round < 3; round++) record = settleVentures(record, "2016-01-01", "2016-01-31", { plans: [{ date: "2016-01-05", what: "Work on Zandar Plays", status: "missed" }] }).ventures;
  const [venture] = record.ventures;
  assert.equal(venture.stage, "fading");
  assert.equal(venture.momentum, "falling");
  assert.equal(venture.idle, 3);
  assert.ok(venture.audience < 10000 * 0.92);
  const worked = settleVentures(record, "2016-01-01", "2016-01-31", { plans: [{ date: "2016-01-05", what: "Work on Zandar Plays", status: "done" }] }).ventures.ventures[0];
  assert.equal(worked.idle, 0);
  assert.equal(worked.audience, venture.audience);
});

test("the plans of a period are its days' own", () => {
  const world = { schedule: { plans: [{ date: "2016-01-01", what: "a" }, { date: "2016-01-15", what: "b" }, { date: "2016-02-02", what: "c" }] } };
  assert.deepEqual(plansOfPeriod(world, "2016-01-01", "2016-01-31").map((plan) => plan.what), ["a", "b"]);
});

test("the Week Planner offers work on each venture still going", () => {
  const ventures = withVenture(channel(), { name: "Old Blog", kind: "blog", stage: "closed" });
  assert.deepEqual(ventureSuggestions(ventures), ["Work on Zandar Plays"]);
  const group = planSuggestions({ ventures }).find((entry) => entry.group === "Ventures");
  assert.deepEqual(group.plans.map((plan) => [plan.what, plan.kind]), [["Work on Zandar Plays", "project"]]);
});

test("the blocks tell the AI the sizes and the planned work, and the skip's line format", () => {
  const start = channel();
  const record = withRelease(start, start.ventures[0].id, { what: "Q&A", date: "2016-01-20" });
  const skip = skipVenturesBlock(record, { player: "Zandar", plans: [{ what: "Work on Zandar Plays", date: "2016-01-05" }] });
  assert.match(skip, /10,000 subscribers/);
  assert.match(skip, /RELEASES DUE: "Q&A" on 2016-01-20/);
  assert.match(skip, /planned 1 session of work/);
  assert.match(skip, /venture update \| name:/);
  assert.equal(skipVenturesBlock({}), "");
  assert.match(advisorVenturesBlock({}), /\[VENTURE\] add/);
});

test("changes to ventures are in the history of changes", () => {
  assert.ok(RECORD_SECTIONS.includes("ventures"));
  const before = { ventures: channel() };
  const after = { ventures: applyVentureOps(before.ventures, readVentureLines("venture update | name: Zandar Plays | audience: 11000 | stage: growing", { tagged: false }), { skip: true }).ventures };
  const notes = describeRecordChanges(before, after).notes.join("\n");
  assert.match(notes, /Zandar Plays: 10,000 → 11,000/);
  assert.match(notes, /Zandar Plays now growing/);
});

test("money in and out of his Fortune", () => {
  const world = { countryStats: { Zandar: { customStats: { fortune: 100 } } } };
  const paid = withMoneyIn(world, "Zandar", { amount: 50, text: "Zandar Plays, 30 days", date: "2016-01-31" });
  const charged = withMoneyOut(paid.world, "Zandar", { amount: 500, text: "costs", date: "2016-01-31" });
  assert.equal(charged.paid, 150);
  assert.equal(charged.world.countryStats.Zandar.customStats.fortune, 0);
});
