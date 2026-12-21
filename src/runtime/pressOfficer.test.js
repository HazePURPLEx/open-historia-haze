// His press officer deals with all his press for him (press.js). Invented data and mock lines only.
import test from "node:test";
import assert from "node:assert/strict";
import { advisorPressBlock, applyPressOps, pressOfficerOf, readPressLines, settlePress, skipPressBlock, withPressOfficer } from "./press.js";
import { fileDealReply, normalizeDeals } from "./deals.js";

const world = (extra = {}) => ({
  countryStats: { P: { customStats: { fortune: 100000 } } },
  character: { settings: { fortuneStat: "fortune" } },
  person: { name: "Test Player", stats: [{ name: "Public profile", value: 40 }], values: {} },
  ventures: { ventures: [{ id: "v1", name: "Testapp", kind: "app", stage: "growing", audience: 5000, quality: 70, costs: 0 }] },
  deals: { press: [{ id: "press-a", kind: "interview", outlet: "Example Times", size: "national", venture: "Testapp", status: "asked", made: "2016-01-01" }] },
  ...extra,
});

test("hired, they say yes to what asked him that day, and are kept with his deals", () => {
  const hired = withPressOfficer(world(), { name: "Priya Shah", salary: 36500 }, { date: "2016-01-02", player: "P" });
  assert.deepEqual(pressOfficerOf(hired), { name: "Priya Shah", salary: 36500, since: "2016-01-02", paidThrough: "2016-01-02" });
  const entry = hired.deals.press[0];
  assert.equal(entry.status, "waiting");
  assert.equal(entry.sure, true);
  assert.equal(normalizeDeals(hired.deals).pressOfficer.name, "Priya Shah", "the deals record keeps them");
  assert.equal(pressOfficerOf(withPressOfficer(hired, null, { date: "2016-01-03" })), null);
});

test("the Advisor hires and lets go by its lines", () => {
  const hired = fileDealReply(world(), "Done.\n[PRESS] officer | name: Priya Shah | salary: £45,000", { date: "2016-01-02", player: "P" });
  assert.equal(pressOfficerOf(hired.world).salary, 45000);
  assert.equal(hired.world.deals.press[0].status, "waiting", "and what asked him is answered");
  const gone = fileDealReply(hired.world, "[PRESS] dismiss", { date: "2016-01-05", player: "P" });
  assert.equal(pressOfficerOf(gone.world), null);
});

test("a time skip pays them for the days, and what asks him in it is answered yes", () => {
  let w = withPressOfficer(world({ deals: { press: [] } }), { name: "Priya Shah", salary: 36500 }, { date: "2016-01-01", player: "P" });
  const settled = settlePress(w, "2016-01-31", { before: w, player: "P" });
  assert.equal(settled.world.countryStats.P.customStats.fortune, 100000 - 3000);
  assert.equal(pressOfficerOf(settled.world).paidThrough, "2016-01-31");
  assert.equal(settlePress(settled.world, "2016-01-31", { before: settled.world, player: "P" }).world.countryStats.P.customStats.fortune, 97000, "a retried day pays nothing more");
  const asked = applyPressOps(settled.world, readPressLines("press ask | outlet: Example Post | size: online | about: Testapp", { tagged: false }), { date: "2016-01-31", skip: true, player: "P" });
  assert.equal(asked.world.deals.press.at(-1).status, "waiting");
});

test("one he cannot pay leaves", () => {
  const poor = withPressOfficer(world({ countryStats: { P: { customStats: { fortune: 10 } } }, deals: { press: [] } }), { name: "Priya Shah", salary: 36500 }, { date: "2016-01-01", player: "P" });
  const settled = settlePress(poor, "2016-01-31", { before: poor, player: "P" });
  assert.equal(pressOfficerOf(settled.world), null);
  assert.ok(settled.notes.some((note) => /left/.test(note)));
});

test("their pitch in a time skip: one, and only where they have one; never bigger than one likely to say yes", () => {
  const lines = readPressLines("press pitch | outlet: Example Globe | size: global | about: Testapp\npress pitch | outlet: Second Paper | size: local | about: Testapp", { tagged: false });
  assert.equal(applyPressOps(world({ deals: { press: [] } }), lines, { date: "2016-02-01", skip: true }).world.deals.press.length, 0, "no officer: the skip pitches nothing");
  const w = withPressOfficer(world({ deals: { press: [] } }), { name: "Priya Shah", salary: 36500 }, { date: "2016-01-01", player: "P" });
  const pitched = applyPressOps(w, lines, { date: "2016-02-01", skip: true }).world.deals.press;
  assert.equal(pitched.length, 1);
  assert.equal(pitched[0].outlet, "Example Globe");
  assert.notEqual(pitched[0].size, "global", "cut down to a size likely to say yes");
});

test("the AI is told the officer deals with his press, and how to hire one", () => {
  const none = advisorPressBlock(world(), { player: "Test Player" });
  assert.match(none, /\[PRESS\] officer \| name:/);
  const w = withPressOfficer(world(), { name: "Priya Shah", salary: 36500 }, { date: "2016-01-01", player: "P" });
  assert.match(advisorPressBlock(w, { player: "Test Player" }), /His press officer, Priya Shah, deals with all his press/);
  assert.match(skipPressBlock(w, { player: "Test Player", from: "2016-01-01", to: "2016-02-01" }), /Nobody from the press texts, calls or writes to him directly/);
});

test("where he keeps no Fortune the game moves, they stay: nothing is ever taken", () => {
  const w = withPressOfficer({ person: { name: "Test Player" }, character: {}, deals: { press: [] } }, { name: "Priya Shah", salary: 36500 }, { date: "2016-01-01", player: "P" });
  assert.equal(pressOfficerOf(settlePress(w, "2016-01-31", { before: w, player: "P" }).world)?.name, "Priya Shah");
});

test("a salary is read as money is anywhere else, and one it cannot read is the usual", () => {
  for (const [said, salary] of [["£45k", 45000], ["45,000 a year", 45000], ["£40,000 (from 2016)", 40000], ["", 40000]]) {
    assert.equal(pressOfficerOf(applyPressOps({ deals: { press: [] } }, readPressLines(`[PRESS] officer | name: Priya Shah | salary: ${said}`), { date: "2016-01-01", player: "P" }).world).salary, salary, said);
  }
});

test("the same one written again is owed for every day still, and a new salary is only that", () => {
  const w = withPressOfficer(world(), { name: "Priya Shah", salary: 36500 }, { date: "2016-01-01", player: "P" });
  const again = applyPressOps(w, readPressLines("[PRESS] officer | name: Priya Shah | salary: 50000"), { date: "2016-01-20", player: "P" });
  assert.deepEqual(pressOfficerOf(again.world), { name: "Priya Shah", salary: 50000, since: "2016-01-01", paidThrough: "2016-01-01" });
});
