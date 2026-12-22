// How often his regular money is paid (paySchedule.js, character.js; BUGS.md B-24). Invented data only.
import test from "node:test";
import assert from "node:assert/strict";
import { advisorCharacterBlock, normalizeCharacter, regularFor, regularSaid, yearlyRegular } from "./character.js";
import { scheduleOf as dealSchedule } from "./deals.js";
import { unfinishedIn } from "./settingUp.js";

const every = (said) => normalizeCharacter({ regular: [{ name: "Rent", kind: "income", amount: 3000, every: said }] });
const kept = (said) => every(said).regular[0].every;

test("a count and a unit are kept, as he said them", () => {
  for (const [said, is] of [["month", "month"], ["a month", "month"], ["per week", "week"], ["annually", "year"], ["termly", "term"], ["per term", "term"], ["3 months", "3 months"], ["every three months", "3 months"], ["quarterly", "3 months"], ["fortnight", "2 weeks"], ["2 weeks", "2 weeks"], ["six months", "6 months"], ["", "month"]]) assert.equal(kept(said), is, said);
  assert.equal(kept(kept("quarterly")), "3 months", "read again, it is the same");
});

test("it is paid on that schedule: a quarter's rent once a quarter, never every month (B-24)", () => {
  assert.equal(yearlyRegular(every("3 months")).in, 12000);
  assert.equal(yearlyRegular(every("month")).in, 36000);
  assert.equal(yearlyRegular(every("2 weeks")).in, 78000);
  assert.equal(regularFor(every("3 months"), "2016-01-01", "2016-12-31").in, 12000);
  assert.deepEqual(["month", "3 months", "unclear"].map(regularSaid), ["a month", "every 3 months", "(how often not yet said)"]);
  assert.match(advisorCharacterBlock(every("3 months"), { player: "P" }), /Rent: \+3k every 3 months/);
});

test("one it cannot read is held and pays nothing; no schedule is guessed", () => {
  for (const said of ["biweekly", "now and then"]) { assert.equal(kept(said), "unclear", said); assert.equal(regularFor(every(said), "2016-01-01", "2016-12-31").in, 0); }
  const world = { character: every("now and then") };
  assert.match(JSON.stringify(unfinishedIn(world, { date: "2016-01-01" })), /how often isn't clear/);
  assert.equal(dealSchedule("term"), null, "a school term is no schedule of a deal's");
});
