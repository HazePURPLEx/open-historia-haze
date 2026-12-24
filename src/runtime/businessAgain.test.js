/*! Open Historia — his businesses, played again from a few thousand pounds: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/businessAgain.test.js
//
// "Review the business system and if it can be improved" (HazePURPLEx, 2026-12-24). Every kind of business was started with a few thousand
// pounds and run for five years, by hand and by its manager, at home and abroad (docs/integration/business-again/README.md). These are the
// faults that showed, each as it was found.
import test from "node:test";
import assert from "node:assert/strict";
import { addGameDays } from "./gameDates.js";
import { settleBusiness } from "./businessDays.js";
import { fortuneOf, normalizeCharacter } from "./character.js";
import { companySummary, policyOf, startBusiness } from "./companyDesk.js";
import { businessCommand, enterpriseOf, operatingStatus, settleEnterprise } from "./enterprise.js";
import { CREDIT_MONTHS, STAFF_PART, VENTURE_KINDS, businessTrade, marketingOf, monthlyIncome, normalizeVentures, roomIn, staffNeeded, usualOf, withLaunch } from "./ventures.js";

const ME = "Rowan Marsh", DAY = "2016-01-01";
const world = ({ fortune = 5000, ventures = [], businesses = [] } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }], values: { fortune } },
  character: normalizeCharacter({ settings: { fortuneStat: "fortune" }, businesses }), ventures: normalizeVentures({ settings: { manager: "JAX" }, ventures }), schedule: {},
});
const started = (kind, { fortune = 60000, ...options } = {}) => {
  const made = startBusiness(world({ fortune }), ME, DAY, { kind, name: "His", operator: "advisor", ...options }).world;
  return { ...made, ventures: withLaunch(made.ventures, made.ventures.ventures[0].id, "now", { date: DAY }) };
};
const months = (from, count) => { let next = from, date = DAY; for (let n = 0; n < count; n += 1) { const to = addGameDays(date, 30); next = JSON.parse(JSON.stringify(settleBusiness(next, ME, { from: date, to }).world)); date = to; } return next; };
const his = (w) => normalizeVentures(w.ventures).ventures[0];

test("nothing his manager runs online grows until it is bankrupt: an app, a game, a channel, any of them", () => {
  // (An app of six million users owed £1.3m and had nobody left; a channel of seventeen million, £677,000.)
  for (const kind of ["youtube", "stream", "social", "podcast", "music", "game", "app", "newsletter", "shop", "book"]) {
    const after = months(started(kind), 36), venture = his(after);
    assert.ok(!venture.owed && fortuneOf(after, ME) >= 60000, `${kind}: ${fortuneOf(after, ME)}`);
    assert.ok(monthlyIncome(venture) > 0, `${kind}: ${monthlyIncome(venture)} a month at ${venture.audience}`);
  }
});

test("it needs one of its staff for every so many, and never more than half of what it takes would pay", () => {
  const app = (more) => normalizeVentures({ ventures: [{ name: "Dock Notes", kind: "app", stage: "growing", audience: 500000, ...more }] }).ventures[0];
  assert.equal(staffNeeded(app({ subscription: 10, paying: 100 })), 100, "one for 5,000, where it earns");
  const free = app(), needs = staffNeeded(free);
  assert.ok(needs > 0 && needs < 100 && needs * free.wage / 12 <= businessTrade(free, 30).revenue * STAFF_PART, String(needs));
  assert.equal(staffNeeded(app({ audience: 9000 })), 0, "a small one he runs by himself");
  // A place still needs the people in it, and a client firm those its clients need.
  assert.equal(staffNeeded(normalizeVentures({ ventures: [{ name: "C", kind: "cafe", stage: "launched", ...usualOf("cafe") }] }).ventures[0]), VENTURE_KINDS.cafe.siteStaff);
});

test("bills he can't pay: his staff walk out once a month at most, and it never owes more than three months of them", () => {
  const club = months(started("nightclub", { fortune: 5000, operator: "you" }), 1);
  // (The books are done four times a month: half its people went each time, and it was empty in a month.)
  assert.ok(his(club).staff >= VENTURE_KINDS.nightclub.siteStaff / 4, String(his(club).staff));
  assert.ok(his(club).quality >= 46, String(his(club).quality));
  const later = his(months(club, 24)), latest = his(months(club, 36));
  assert.ok(later.owed > 0 && later.owed <= CREDIT_MONTHS * 74000, String(later.owed));
  assert.equal(latest.owed, later.owed, "nobody gives it more credit than that");
});

test("a manager buys no marketing for a place with no room, and hires nobody for orders that bring nothing", () => {
  const cafe = (audience) => { const w = world({ fortune: 1000, ventures: [{ id: "c", name: "C", kind: "cafe", stage: "growing", auto: true, started: DAY, ...usualOf("cafe"), quality: 80, audience }] }); return his(months(w, 1)); };
  const full = cafe(790);
  assert.equal(marketingOf(full), "none");
  assert.ok(full.audience >= roomIn(full) * 0.85);
  assert.notEqual(marketingOf(cafe(300)), "none", "one with room is marketed");
  const free = his(months(world({ ventures: [{ id: "b", name: "B", kind: "business", stage: "growing", auto: true, started: DAY, audience: 5000, orders: 1, price: 0, staff: 0 }] }), 1));
  assert.equal(free.staff, 0);
});

test("a business of no kind of its own takes money from the day it opens", () => {
  const w = started("business", { operator: "you" });
  assert.ok(his(w).price > his(w).unitCost && his(w).unitCost > 0);
  assert.ok(monthlyIncome(his(months(w, 6))) > 0);
});

const underCompany = (kind, strategy, operator = "advisor") => started(kind, { fortune: 90000, ownership: "company", newCompany: "Marsh Ltd", startingCash: 80000, strategy, operator });
test("a client firm under a company of his wins clients as one in his own name does", () => {
  // (Its manager hired only those its clients already needed, so it was always full: one client, for ever, and "nothing is holding it back".)
  const grown = his(months(underCompany("security", "grow"), 12));
  assert.ok(grown.audience >= 6 && grown.staff >= 24, `${grown.audience} clients, ${grown.staff} staff`);
  const byHand = months(underCompany("security", "conserve", "you"), 6), said = companySummary(byHand, ME, "Marsh Ltd");
  assert.equal(his(byHand).audience, 1);
  assert.equal(said.bottleneck, "staff");
  assert.match(said.recommendation, /more people/);
});

test("one run for him and told to grow brings him each new place to say yes to; one told to conserve doesn't", () => {
  const w = months(underCompany("cafe", "grow"), 12), said = companySummary(w, ME, "Marsh Ltd");
  assert.ok(said.decisions.some((one) => one.status === "approval" && /Another site/.test(one.text)), JSON.stringify(said.decisions));
  assert.equal(his(w).sites, 1);
  assert.equal(policyOf(underCompany("cafe", "conserve"), ME, "Marsh Ltd").scope.expand, false);
});

test("a factory with too little for its first line says what it is short of, not that its money is committed", () => {
  let w = startBusiness(world({ fortune: 6000 }), ME, DAY, { kind: "robotics", name: "Marsh Robotics", startingCash: 5000 }).world;
  const to = addGameDays(DAY, 30);
  w = settleEnterprise(w, DAY, to);
  const [firm] = enterpriseOf(w).firms;
  assert.match(firm.events.at(-1).text, /^Pilot passed\. £70,000 short to launch\.$/);
  assert.equal(operatingStatus(w, firm), "Waiting for the money for its first line");
  assert.throws(() => businessCommand(w, ME, to, { type: "launch", id: "go", firm: firm.id }), /costs £75,000, and Marsh Robotics is £70,000 short/);
});
