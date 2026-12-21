import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { recordOfficeChange } from "../../officeChanges.js";
import { ukCheckpoints } from "./uk.js";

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
  assert.equal(check([julyRecord({ id: "person-a", name: "Theresa May" })], "person-b")[1], "diverged");
  assert.equal(check([julyRecord({ id: "person-b", name: "May" })], "person-b")[1], "matched");
});
