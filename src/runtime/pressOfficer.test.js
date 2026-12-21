// His press officer deals with all his press for him (press.js). Invented data and mock lines only.
import test from "node:test";
import assert from "node:assert/strict";
import { advisorPressBlock, applyPressOps, pressOfficerOf, readPressLines, settlePress, skipPressBlock, withPressOfficer } from "./press.js";
import { fileDealReply, normalizeDeals } from "./deals.js";
import { yearlyMoney } from "./character.js";
import { buildRecap } from "./recap.js";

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

test("his no wins over the yes his officer gave, and nothing runs (B-8)", () => {
  const hired = withPressOfficer(world(), { name: "Priya Shah", salary: 36500 }, { date: "2016-01-02", player: "P" });
  const no = fileDealReply(hired, "[PRESS] decline | outlet: Example Times", { date: "2016-01-03", player: "P" }).world;
  assert.equal(no.deals.press[0].status, "declined");
  const after = settlePress(no, "2016-02-01", { before: no, player: "P" }).world;
  assert.equal(after.deals.press[0].status, "declined");
  // A pitch of his own, still waiting on their answer, is called off and never declined.
  const pitched = applyPressOps(world({ deals: { press: [] } }), readPressLines("[PRESS] pitch | outlet: Example Post"), { date: "2016-01-02" }).world;
  assert.equal(applyPressOps(pitched, readPressLines("[PRESS] decline | outlet: Example Post"), { date: "2016-01-03" }).world.deals.press[0].status, "waiting");
});

test("one he can't pay leaves, his summary says so, and one he let go is never told that way (B-21)", () => {
  const poor = { ...withPressOfficer(world({ deals: { press: [] } }), { name: "Priya Shah", salary: 36500 }, { date: "2016-01-01", player: "P" }), countryStats: { P: { customStats: { fortune: 158 } } } };
  const after = settlePress(poor, "2016-01-31", { before: poor, player: "P" }).world;
  assert.equal(pressOfficerOf(after), null);
  const told = (before, now, to) => (buildRecap({ before, after: now, from: "2016-01-01", to })?.business?.news || []).filter((row) => row.what === "Priya Shah").map((row) => row.went);
  assert.deepEqual(told(poor, after, "2016-01-31"), ["Left: you couldn't pay them"]);
  assert.deepEqual(told(after, after, "2016-02-29"), [], "once, for the period it happened in");
  assert.deepEqual(told(poor, withPressOfficer(poor, null, { date: "2016-01-20" }), "2016-01-31"), []);
  assert.equal(withPressOfficer(after, { name: "Sam Poe", salary: 100 }, { date: "2016-02-01" }).deals.pressOfficerLeft, undefined);
  assert.equal(yearlyMoney({}, "P", { press: 30000 }).out - yearlyMoney({}, "P").out, 30000, "her salary is part of what goes out");
});
