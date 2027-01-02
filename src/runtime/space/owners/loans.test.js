import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { fortuneOf } from "../purse.js";
import { moodOf, withKnown } from "../age/others.js";
import { ageOf } from "../age/record.js";
import { withOwners } from "./books.js";
import { canBorrow, loanOpen, withLoan, withLoanAnswer } from "./loans.js";
import { bluffWorks, loansOf } from "./quarrels.js";

const HIM = "Rowan Vale", DAY = "2040-01-10", START = "2040-02-01", when = (date) => ({ date }), site = { name: "Kourou", lng: -52.77, lat: 5.24, own: true };
const game = ({ his = 0, fortune = 1e6, met = true, rivals = true, refs = ["country:Brazil"] } = {}) => {
  const him = { person: { home: "Ireland", name: HIM, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune } }, character: { settings: { fortuneStat: "fortune" } }, hisSpace: { on: DAY, site, craft: [], bases: [], age: { on: DAY, tree: { found: [{ name: "Rocketry", on: "2030-01-02" }] }, colonies: [], fleets: his ? [{ id: "fleet-1", name: "First Fleet", ships: { cruiser: his }, at: "earth", since: DAY }] : [] } } };
  const world = withOwners(him, { refs, date: DAY, seed: "k", rivals }); return met ? withKnown(world, "kessari", "met", DAY) : world;
};
const run = (world, from, to) => settleSpace(world, HIM, from, to).world, ok = (done) => { assert.ok(!done.problem, done.problem); return done.world; }, borrowed = (more, sum = 1e8) => ok(withLoan(run(game(more), DAY, START), HIM, sum, when(START))), plain = (world) => JSON.parse(JSON.stringify(world));

test("they lend once he has met them, one loan at a time, and want a fifth on top", () => {
  assert.equal(canBorrow(game({ met: false }), START), 0); assert.equal(canBorrow(game({ rivals: false }), START), 0); assert.ok(withLoan(game(), HIM, 2e8, when(START)).problem); assert.ok(withLoan(game(), HIM, -5, when(START)).problem);
  const before = run(game(), DAY, START), after = ok(withLoan(before, HIM, 1e8, when(START))); assert.equal(fortuneOf(after, HIM) - fortuneOf(before, HIM), 1e8); const one = loanOpen(after); assert.equal(one.back, 1.2e8); assert.equal(one.due, "2045-02-01"); assert.ok(withLoan(after, HIM, 1e6, when(START)).problem);
});
test("paid back he owes nothing and can borrow again; without the money he can't", () => {
  const rich = borrowed({ fortune: 1e9 }), paid = ok(withLoanAnswer(rich, HIM, "pay", when("2041-01-05"))); assert.equal(fortuneOf(rich, HIM) - fortuneOf(paid, HIM), 1.2e8); assert.equal(loanOpen(paid), null); assert.ok(canBorrow(paid, "2041-01-05")); assert.ok(withLoanAnswer(borrowed(), HIM, "pay", when("2041-01-05")).problem);
});
test("late, Ruzhan says so first; nobody believes his bluffs; more time is given once", () => {
  const late = run(borrowed(), START, "2045-02-01"), one = loanOpen(late); assert.equal(one.comes, "2045-08-01"); assert.ok(one.ships.cruiser >= 1); assert.match(ageOf(late).told.at(-1).says, /Ruzhan comes for it/); assert.equal(bluffWorks(late, { how: "tribute", ships: { cruiser: 1 }, place: "earth" }, "2045-02-01"), 0);
  const more = ok(withLoanAnswer(late, HIM, "more", when("2045-03-05"))), then = loanOpen(more); assert.equal(then.back, 1.44e8); assert.equal(then.due, "2046-03-01"); assert.equal(then.comes, ""); assert.ok(bluffWorks(more, { how: "tribute", ships: { cruiser: 1 }, place: "earth" }, "2045-03-05") > 0); assert.ok(withLoanAnswer(more, HIM, "more", when("2045-03-06")).problem);
});
test("she takes what there is, and the rest stays owed", () => {
  const then = run(borrowed(), START, "2045-08-01"), one = loanOpen(then); assert.equal(fortuneOf(then, HIM), 0); assert.ok(one.back > 0 && one.back < 1.2e8); assert.equal(one.due, "2046-08-01"); assert.equal(one.comes, "");
  const rich = run(borrowed({ fortune: 1e9 }), START, "2045-08-01"); assert.equal(loanOpen(rich), null); assert.equal(loansOf(rich).find(({ of }) => of === "you").end, "paid");
});
test("beaten, the debt is gone, and so is their good opinion and their money", () => {
  const before = borrowed({ his: 60, fortune: 1e9 }), then = run(before, START, "2045-08-01"); assert.equal(loansOf(then).find(({ of }) => of === "you").end, "beaten"); assert.equal(canBorrow(then, "2050-01-01"), 0); assert.ok(canBorrow(then, "2056-01-01") > 0); assert.ok(moodOf(then, "kessari", "2045-08-02").mood < moodOf(before, "kessari", START).mood);
});
test("they lend to the others too, who pay it back", () => {
  const seen = ["country:Brazil", "country:United Kingdom", "country:Canada"], world = run(game({ refs: seen }), DAY, "2050-02-01"), theirs = loansOf(world).filter(({ of }) => of !== "you"); assert.ok(theirs.length); assert.ok(theirs.some(({ end }) => end === "paid")); assert.ok(ageOf(world).told.some(({ says }) => /borrowed £[\d,]+ from the Kessari$/.test(says)));
  assert.equal(loansOf(run(game({ refs: seen, met: false }), DAY, "2045-02-01")).length, 0);
});
test("in one skip, by the day, and saved in between, it is the same", () => {
  const start = borrowed({ his: 2 }), from = "2045-01-20", at = run(start, START, from), once = run(at, from, "2045-09-03"); let days = at; for (let day = from; day < "2045-09-03"; day = addGameDays(day, 1)) days = plain(run(days, day, addGameDays(day, 1)));
  assert.deepEqual(plain(days.spaceShared), plain(once.spaceShared)); assert.equal(fortuneOf(days, HIM), fortuneOf(once, HIM));
});
