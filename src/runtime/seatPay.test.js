// The posts he holds and what a seat pays (BUGS.md B-419). Run: node --test src/runtime/seatPay.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { characterSheetText, fortuneOf, settleCharacterPeriod } from "./character.js";
import { moneyAYear } from "./phoneLife.js";
import { postsOf } from "./posts.js";
import { seatPayFor, seatPayOn, seatsAYear } from "./seatPay.js";

const P = "Rowan", UK = "United Kingdom", US = "United States";
const seat = (id, more = {}, date = "2019-12-12") => ({ id, date, race: { kind: "parliament", country: UK, date, sides: [{ name: P, start: 40 }, { name: "Ada", start: 30 }], place: "Hackney South", party: "Labour", title: "MP for Hackney South", who: P, him: true, ...more }, result: { side: P, date } });
const world = (votes, { prefix = "£", ...character } = {}) => ({ votes, countryStats: {}, person: { stats: [{ key: "fortune", label: "Fortune", kind: "number", prefix }], values: { fortune: 1000 } }, character: { settings: { fortuneStat: "Fortune" }, ...character } });

test("an MP is paid what an MP was truly paid that year, and a member of Congress too", () => {
  assert.equal(seatPayOn(UK, "2020-01-20", "£"), 79468);
  assert.equal(seatPayOn(UK, "2020-04-01", "£"), 81932);
  assert.equal(seatPayOn(UK, "2030-01-01", "£"), 98599);
  assert.equal(seatPayOn(US, "2016-01-01", "$"), 174000);
  // Before the table begins, a country it hasn't, and a Fortune in other money: no figure is made up.
  assert.equal(seatPayOn(UK, "2005-01-01", "£"), 0);
  assert.equal(seatPayOn("Germany", "2020-01-01", "€"), 0);
  assert.equal(seatPayOn(UK, "2020-01-01", "$"), 0);
});
test("a skip pays the days he held it, with a rise from its own day", () => {
  const w = world([seat("v1")]);
  assert.deepEqual(seatPayFor(w, "2020-01-01", "2020-01-31"), [{ title: "MP for Hackney South", amount: 6531.62, days: 30 }]);
  assert.equal(seatPayFor(w, "2019-12-01", "2019-12-22")[0].days, 10);
  assert.equal(seatPayFor(w, "2020-03-22", "2020-04-11")[0].amount, Math.round(((79468 * 10 + 81932 * 10) / 365) * 100) / 100);
  assert.deepEqual(seatPayFor(w, "2020-01-01", "2020-01-01"), []);
  const done = settleCharacterPeriod(w, P, "2020-01-02", "2020-02-01").world;
  assert.equal(done.character.ledger.find((line) => /^Pay as MP for Hackney South, 30 days$/.test(line.text)).amount, 6531.62);
  assert.equal(Math.round(fortuneOf(done, P)), 7532);
  assert.equal(moneyAYear(w, P, { date: "2020-01-20" }).in, 79468);
});
test("one seat of a parliament is paid once, and never beside a job that is the seat already", () => {
  assert.equal(seatsAYear(world([seat("v1"), seat("v2", { title: "MP for Leeds" })]), "2020-01-20"), 79468);
  assert.equal(seatPayFor(world([seat("v1"), seat("v2", { title: "MP for Leeds" })]), "2020-01-01", "2020-01-31").reduce((sum, one) => sum + one.days, 0), 30);
  const job = (more) => ({ jobs: [{ id: "j", name: "House of Commons", role: "MP", status: "working", pay: 100, ...more }] });
  assert.equal(seatsAYear(world([seat("v1")], job({ role: "MP for Hackney South" })), "2020-01-20"), 0);
  assert.equal(seatsAYear(world([seat("v1")], job({ pay: 79468 })), "2020-01-20"), 0);
  assert.equal(seatsAYear(world([seat("v1")], job({ name: "Barclays", role: "Banker" })), "2020-01-20"), 79468);
});
test("somebody else's seat, one he lost and one he has left pay him nothing", () => {
  for (const one of [seat("v", { who: "Ada", him: false }), { ...seat("v"), result: { side: "Ada", date: "2019-12-12" } }, seat("v", { left: "2020-01-01" })]) assert.equal(seatsAYear(world([one]), "2020-01-20"), 0);
});
test("won again on the way, or given up, the old seat pays for the days it was held", () => {
  const again = world([seat("v1", { left: "2020-01-11" }), seat("v2", {}, "2020-01-11")]);
  assert.deepEqual(seatPayFor(again, "2020-01-01", "2020-01-31").map((one) => one.days), [10, 20]);
  assert.deepEqual(seatPayFor(again, "2020-01-01", "2020-01-11").map((one) => one.days), [10]);
  assert.deepEqual(seatPayFor(world([seat("v1", { left: "2020-01-11" })]), "2020-01-01", "2020-01-31").map((one) => one.days), [10]);
  assert.deepEqual(seatPayFor(world([seat("v1", { left: "2020-01-11" })]), "2020-01-11", "2020-01-31"), []);
});
test("his page shows his seats and the companies that pay him; the AI is told no more of his pay", () => {
  const firm = { id: "b1", name: "Rowan Ltd", kind: "company", account: true, status: "running", directors: [{ name: P, role: "Managing director", salary: 40000 }, { name: "Ada", role: "Director", salary: 30000 }] };
  const w = world([seat("v1"), seat("v2", { kind: "council", title: "Councillor, Hackney" })], { businesses: [firm] });
  assert.deepEqual(postsOf(w, P, { date: "2020-01-20" }).map(({ title, at, pay }) => [title, at, pay]), [["MP for Hackney South", "", 79468], ["Councillor, Hackney", "", 0], ["Managing director", "Rowan Ltd", 40000]]);
  assert.equal(postsOf(w, P, { date: "2005-01-20" })[0].pay, 0);
  assert.equal(postsOf(world([]), P, { date: "2020-01-20" }).length, 0);
  // (The money is in his Fortune; the line it came by, and what the seat pays, are his to read and not the AI's.)
  const after = (world) => characterSheetText(settleCharacterPeriod(world, P, "2020-01-01", "2020-01-02").world.character, { secrets: true, fortune: 0, date: "2020-01-02" });
  const bare = world([seat("v1")]);
  assert.equal(after(bare), after({ ...bare, votes: [] }));
});
