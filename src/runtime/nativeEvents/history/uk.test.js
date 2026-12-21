import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { recordOfficeChange } from "../../officeChanges.js";
import { plan, withCalendarOpportunities } from "../engine.js";
import { createRegistry } from "../registry.js";
import { julyOpportunity, ukCheckpoints } from "./uk.js";

const from = "2016-06-01", june = "2016-06-24", july = "2016-07-13", to = "2016-07-31";
const worldFor = holder => ({ politicalActors: { byPolity: {
  "United Kingdom": { government: { headOfGovernment: holder, headOfState: "Theresa May" } },
} } });
const julyRecord = holder => ({ date: july, world: worldFor(holder) });
const check = (records, mayId) => ukCheckpoints({ from, to, records, mayId }).map(r => r.status);

test("6.5 office record, manual correction and rewind control July independently of the vote", async () => {
  const zip = await JSZip.loadAsync(await readFile(new URL("../../../../scenarios/Fate-London-Roboticist-6.5-Scenario.zip", import.meta.url)));
  const { world } = JSON.parse(await zip.file("scenario.json").async("string")).data;
  const record = { date: july, world };
  const original = JSON.stringify(world.politicalActors);
  assert.deepEqual(check([record]), ["unresolved", "diverged"]);
  const correction = recordOfficeChange(world, { polityKey: "United Kingdom", office: "headOfGovernment", name: "Theresa May" });
  assert.equal(correction.error, "");
  assert.deepEqual(check([{ date: july, world: correction.world }]), ["unresolved", "matched"]);
  assert.deepEqual(check([record]), ["unresolved", "diverged"]);
  assert.equal(JSON.stringify(world.politicalActors), original);
});

test("June and July in one jump match two shorter jumps without exposing the record", () => {
  const records = [{ date: june, referendumResult: "remain" }, julyRecord("David Cameron")];
  const together = ukCheckpoints({ from, to, records });
  assert.deepEqual(together.map(r => r.status), ["diverged", "diverged"]);
  assert.deepEqual(together, [...ukCheckpoints({ from, to: june, records }), ...ukCheckpoints({ from: june, to, records })]);
  assert.ok(together.every(r => r.audience === "private"));
  assert.doesNotMatch(JSON.stringify(together), /David Cameron/);
  assert.deepEqual(check([{ date: june, referendumResult: "leave" }, julyRecord("Someone Else")]), ["matched", "diverged"]);
});

test("unknown, ambiguous, rejected and later claims cannot fill either gap", () => {
  for (const records of [
    [], [{ date: june, title: "Leave wins", fired: true }, { date: july, world: {} }],
    [{ ...julyRecord("Theresa May"), date: to }],
    [julyRecord("Theresa May"), julyRecord("David Cameron")],
    [{ ...julyRecord("Theresa May"), settled: false }],
    [julyRecord({ name: "Theresa May", ambiguous: true })],
    [julyRecord({ id: "person-a" })], [julyRecord(null)],
    [{ date: july, world: { politicalActors: { byPolity: { "United Kingdom": { parties: [{ leader: "Theresa May" }] } } } } }],
  ]) assert.deepEqual(check(records), ["unresolved", "unresolved"]);
});

test("stable holder IDs take precedence over names", () => {
  assert.equal(check([julyRecord({ id: "person-a" })], "person-b")[1], "unresolved");
  assert.equal(check([julyRecord({ id: "person-b" })], "person-b")[1], "matched");
  assert.equal(check([julyRecord({ id: "person-a", name: "Theresa May" })], "person-b")[1], "diverged");
  assert.equal(check([julyRecord({ id: "person-b", name: "May" })], "person-b")[1], "matched");
});

test("private July projection reads only the matching campaign on the checkpoint date", () => {
  const s = { campaignId: "a", ukRecords: [julyRecord("David Cameron")] };
  assert.equal(julyOpportunity(s, june), null);
  assert.deepEqual(julyOpportunity(s, july).facts,
    { status: "diverged", remembered: "Theresa May", current: "David Cameron", checkpoint: "ukJuly2016" });
  for (const change of [{ campaignId: "b" }, { rejected: true }, { accepted: false },
    { date: to }, { settled: false }, { ambiguous: true }]) {
    const ukRecords = [{ ...s.ukRecords[0], ...change }];
    const row = julyOpportunity({ ...s, ukRecords }, to);
    assert.equal(row.facts.status, "unresolved");
    assert.ok(!Object.hasOwn(row.facts, "current"));
  }
});

test("authored reminders and the July checkpoint are private, replayable and immune to injected rows", () => {
  const memory = { id: "memory", version: 1, category: "memory", template: "memory", audience: "private",
    trigger: "calendar.memoryApproaching", subject: "milestoneId", requires: { leadDays: 7 },
    milestones: [{ id: "vote", date: "2016-06-23" }, { id: "office", date: july }] };
  const check = { id: "july", version: 1, category: "memory", template: "july", audience: "private",
    trigger: "history.checkpointSettled", subject: "checkpointId", requires: { checkpoint: "ukJuly2016" } };
  for (const invalid of [{ ...check, audience: "public" }, { ...memory, audience: "public" },
    { ...memory, milestones: [memory.milestones[0], memory.milestones[0]] },
    { ...memory, milestones: [{ id: "bad", date: "2016-02-31" }] }]) {
    assert.throws(() => createRegistry([invalid]));
  }
  const registry = createRegistry([memory, check]);
  const snapshot = { campaignId: "a", registry, ukRecords: [julyRecord("Theresa May")],
    opportunities: [{ trigger: check.trigger, date: june, checkpointId: "ukJuly2016",
      facts: { checkpoint: "ukJuly2016", status: "diverged", current: "invented" } }] };
  const run = (a,b) => plan(snapshot, a, b, 4).occurrences;
  const rows = run(from, to);
  assert.deepEqual(rows.map(r => r.date), ["2016-06-16", "2016-07-06", july]);
  assert.ok(rows.every(r => r.audience === "private"));
  assert.deepEqual(rows[0].facts, { milestone: "vote", date: "2016-06-23" });
  assert.equal(rows[2].facts.status, "matched");
  assert.deepEqual(rows, [...run(from, june), ...run(june, to)]);
  const live = withCalendarOpportunities(snapshot, june);
  assert.equal(live.opportunities.length, 1);
  assert.deepEqual(withCalendarOpportunities(live, june), live);
  assert.equal(snapshot.opportunities[0].facts.current, "invented");
});
