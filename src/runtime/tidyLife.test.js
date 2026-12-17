import test from "node:test";
import assert from "node:assert/strict";
import { tidyLife } from "./tidyLife.js";
import { normalizeHousehold, nightsCount, togetherWith } from "./household.js";
import { normalizeCharacter } from "./character.js";
import { normalizeSchedule } from "./schedule.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { addGameDays } from "./gameDates.js";

const days = (from, count) => Array.from({ length: count }, (_, n) => addGameDays(from, n));
const life = () => ({
  household: normalizeHousehold({ lovers: [{ name: "Ida Holt" }], chronicle: [{ date: "2016-01-03", text: "They met." }], log: { columns: ["oral"],
    rows: [{ name: "Ida Holt", times: 92, counts: { oral: 40 }, lastNight: "2016-06-30" }],
    nights: [{ name: "Ida Holt", date: "2016-01-05", report: "rep-1" }, ...days("2016-01-10", 90).map((date) => ({ name: "Ida Holt", date, arrangement: "arr-1" })), { name: "Ida Holt", date: "2016-06-30", arrangement: "arr-1" }] } }),
  schedule: normalizeSchedule({ diary: days("2016-01-01", 180).map((date, n) => ({ date, where: n % 10 ? "London" : "Paris" })) }),
  character: normalizeCharacter({ ledger: days("2016-01-01", 180).map((date, n) => ({ date, text: `Payment ${n}`, amount: n % 2 ? 12.5 : -10 })) }),
  circle: { people: [{ id: "p", name: "Ida Holt", deeds: days("2016-01-01", 20).map((date, n) => ({ date, text: `Deed ${n}` })) }] },
  recordChanges: [{ id: "a", date: "2016-01-02", notes: Array.from({ length: 9 }, (_, n) => `note ${n}`), sections: ["household"], undoable: false }],
  politicalActors: { schemaVersion: 1, byPolity: { France: { leader: { name: "L" }, generationProvenance: { byPath: {} } } } },
});

test("a routine of months ago is put into totals, with every count and sum as it was", () => {
  const before = life();
  const after = tidyLife(before, "2016-07-01");
  const h = normalizeHousehold(after.household);
  assert.ok(h.log.nights.length < 45, `${h.log.nights.length}`);
  assert.equal(h.log.nights[0].report, "rep-1", "a scene he played is kept");
  assert.equal(nightsCount(h), nightsCount(before.household));
  assert.equal(nightsCount(h, { scenes: true }), nightsCount(before.household, { scenes: true }));
  assert.equal(togetherWith(h, "Ida Holt").nights, togetherWith(before.household, "Ida Holt").nights);
  assert.equal(h.log.rows[0].times, 92);
  assert.equal(h.chronicle.length, 1);
  const s = normalizeSchedule(after.schedule);
  assert.equal(s.diary[0].month, "2016-01");
  assert.match(s.diary[0].where, /^London 27 days, Paris 4 days$/);
  assert.equal(s.diary.filter((day) => !day.month)[0].date, "2016-03-01");
  const c = normalizeCharacter(after.character);
  const sum = (ledger) => ledger.reduce((all, line) => all + line.amount, 0);
  assert.equal(sum(c.ledger), sum(before.character.ledger));
  assert.equal(c.ledger[0].text, "January 2016, 15 payments in");
  assert.equal(after.circle.people[0].deeds.length, 6);
  assert.deepEqual(after.recordChanges[0].notes, ["note 0", "note 1", "note 2", "and 6 more"]);
  assert.deepEqual(Object.keys(after.politicalActors.byPolity.France), ["leader"]);
  // Again at once, and a month on: the same totals, in order.
  assert.deepEqual(tidyLife(after, "2016-07-01").character, after.character);
  const later = normalizeSchedule(tidyLife(after, "2016-08-02").schedule);
  assert.deepEqual(later.diary.slice(0, 4).map((day) => day.month), ["2016-01", "2016-02", "2016-03", "2016-04"]);
});

test("a short life, or no date, is left as it is", () => {
  const world = { household: normalizeHousehold({ log: { nights: [{ name: "Ida", date: "2016-01-02", arrangement: "a" }] } }) };
  assert.equal(tidyLife(world, "2016-02-01").household, world.household);
  assert.equal(tidyLife(world, ""), world);
});

test("an undo keeps only the parts a change moved, and puts back exactly what was", () => {
  const start = { household: normalizeHousehold({ lovers: [{ name: "Ida Holt" }], chronicle: [{ date: "2016-01-03", text: "x".repeat(250) }] }) };
  const one = withRecordChange(start, { ...start, household: normalizeHousehold({ ...start.household, lovers: [] }) }, { id: "one", date: "2016-01-04" });
  const two = withRecordChange(one, { ...one, household: normalizeHousehold({ ...one.household, contacts: [{ name: "Mia Lane" }] }) }, { id: "two", date: "2016-01-05" });
  assert.deepEqual(Object.keys(two.recordChanges[0].snapshot.household.__parts), ["lovers"]);
  assert.ok(!JSON.stringify(two.recordChanges).includes("xxx"));
  assert.deepEqual(undoRecordChange(two, "two").world.household, one.household);
  assert.deepEqual(undoRecordChange(two, "one").world.household, start.household);
  // One kept whole, from before, is put back whole.
  const old = { ...two, recordChanges: [{ ...two.recordChanges[0], snapshot: { household: start.household } }, two.recordChanges[1]] };
  assert.deepEqual(undoRecordChange(old, "one").world.household, start.household);
});
