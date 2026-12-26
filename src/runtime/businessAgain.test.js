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
import { companySummary, policyOf, startBusiness, startKinds, startsOn, whatItTakes } from "./companyDesk.js";
import { firmSays, paysItsWayFrom } from "./firmSays.js";
import { firmsFor, rivalOf, withFirmBought } from "./firmsForSale.js";
import { businessCommand, enterpriseOf, operatingStatus, settleEnterprise } from "./enterprise.js";
import { CREDIT_MONTHS, STAFF_PART, VENTURE_KINDS, businessTrade, marketingOf, monthlyIncome, normalizeVentures, roomIn, staffNeeded, usualOf, venturesOwners, withLaunch } from "./ventures.js";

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

// --- Why, and what next --------------------------------------------------------------------------------------------------------------
const says = (w, held = null) => firmSays(his(w), { owners: venturesOwners(w, ME), held });
test("one that loses money says how many customers pay for it, when that is, and how long the money lasts", () => {
  const w = started("cafe", { operator: "you" }), from = paysItsWayFrom(his(w));
  // The figure is true: a few under it loses money, and a few over makes it.
  assert.ok(from > 400 && from < 500, String(from));
  assert.ok(monthlyIncome({ ...his(w), audience: Math.floor(from) - 3 }) < 0 && monthlyIncome({ ...his(w), audience: Math.ceil(from) + 3 }) > 0);
  assert.match(says(w, 5000).says, /^It pays its way from about 460 regulars, in about 4 months as it is growing\. What pays for it has £5,000, which lasts about 2 weeks\.$/);
  assert.match(says(w, 200000).says, /as it is growing\.$/, "with money enough, nothing about the money");
  assert.match(says(w, 0).says, /no money left/);
  assert.match(says({ ventures: { ventures: [{ ...his(w), staff: 0, audience: 4 }] } }).says, /^Nobody works there/);
  assert.match(says({ ventures: { ventures: [{ ...his(w), price: 2.1 }] } }).says, /^Even full it would lose money/);
  assert.equal(firmSays({ ...his(w), stage: "building" }), null);
});
test("how long it says is how long it takes, on the day it opens and a month on", () => {
  const long = (w) => { const said = says(w).says.match(/in about (\d+) (month|week)/); return said[2] === "week" ? said[1] / 4.3 : Number(said[1]); };
  for (const kind of ["cafe", "bar", "restaurant"]) {
    const w = started(kind, { operator: "you", fortune: 90000 }), first = long(w), later = long(months(w, 1));
    // (Followed ten days at a time, to the first ten it makes money in.)
    let now = w, date = DAY, took = 0;
    while (took < 24 && says(now, 90000)?.losing) { const to = addGameDays(date, 10); now = settleBusiness(now, ME, { from: date, to }).world; date = to; took += 1 / 3; }
    assert.ok(Math.abs(first - took) <= 1.4, `${kind}: said ${first}, took ${took}`);
    assert.ok(Math.abs(later - (took - 1)) <= 1.4, `${kind}, a month on: said ${later}, took ${took - 1}`);
  }
});
test("one that has stopped growing says so, and one that pays its way and grows says nothing", () => {
  const cafe = months(started("cafe", { operator: "you" }), 14);
  assert.equal(says(cafe).key, "full");
  assert.match(says(cafe).says, /open another or buy a rival/);
  assert.equal(says(months(started("cafe"), 2))?.losing, undefined, "a café doing well");
  const app = normalizeVentures({ ventures: [{ name: "Dock Notes", kind: "app", stage: "big", quality: 100, momentum: "steady", audience: 28500000, staff: 4000, tiers: [{ name: "Free", price: 0 }, { name: "Premium", price: 5 }] }] }).ventures[0];
  assert.match(firmSays(app).says, /another country or buy a rival/);
});
test("a company that loses money isn't told that nothing holds it back", () => {
  const said = companySummary(months(underCompany("cafe", "grow", "you"), 1), ME, "Marsh Ltd");
  assert.equal(said.bottleneck, "early");
  assert.match(said.reason, /pays its way from about 460 regulars/);
});

test("what one takes to get going is what it really takes, before he starts it", () => {
  for (const [kind, operator] of [["cafe", "you"], ["cafe", "advisor"], ["bar", "you"], ["security", "advisor"], ["app", "you"]]) {
    const said = whatItTakes(world({ fortune: 5000 }), ME, DAY, { kind, operator });
    // The same started for real with plenty, and followed to its lowest (before it has enough for a second place).
    let w = started(kind, { fortune: 90000, operator }), date = DAY, least = 90000;
    for (let step = 0; step < 22; step += 1) { const to = addGameDays(date, Math.round((step + 1) * 7.6) - Math.round(step * 7.6)); w = settleBusiness(w, ME, { from: date, to }).world; date = to; least = Math.min(least, fortuneOf(w, ME)); }
    const really = 90000 - least;
    assert.ok(Math.abs(said.out - really) <= Math.max(1500, really * 0.35), `${kind} ${operator}: said ${said.out}, was ${really}`);
    assert.equal(said.held, 5000);
    assert.ok(said.pays !== null && said.makes > 0);
  }
  assert.equal(whatItTakes(world(), ME, DAY, { kind: "robotics" }), null);
  // A company's own money, with what he puts into it.
  assert.equal(whatItTakes(world({ businesses: [{ name: "Marsh Ltd", account: true, bank: 3000, stake: 100, status: "running" }] }), ME, DAY, { kind: "cafe", ownership: "company", company: "Marsh Ltd", startingCash: "2000" }).held, 5000);
});

test("the form opens on a kind he can pay for: the café where that is one, else the first in its list", () => {
  assert.equal(startsOn(world({ fortune: 60000 }), ME, DAY), "cafe");
  const poor = world({ fortune: 2940 }), kind = startsOn(poor, ME, DAY), takes = whatItTakes(poor, ME, DAY, { kind });
  assert.ok(whatItTakes(poor, ME, DAY, { kind: "cafe" }).out > 2940 && takes.out <= takes.held, `${kind}: ${takes.out} of ${takes.held}`);
  assert.equal(kind, startKinds()[0].key);
  // His cash pays for it too, and a game that keeps no money of his opens as it did.
  assert.equal(startsOn({ ...poor, character: { ...poor.character, cash: 50000 } }, ME, DAY), "cafe");
  assert.equal(startsOn({ person: { home: "United Kingdom" } }, ME, DAY), "cafe");
});

const rich = (kind, more, fortune) => world({ fortune, ventures: [{ id: "his", name: "Dock", kind, stage: "growing", started: DAY, ...usualOf(kind), ...more }] });
test("the rival he can pay for, where it would put him, and bought from his own business it is his business's", () => {
  const w = rich("shop", { audience: 900000, quality: 90, staff: 450 }, 9e7), rival = rivalOf(w, ME, his(w), { date: DAY });
  assert.deepEqual([rival.size, rival.short, rival.now, rival.then, rival.hold, rival.joins], ["large", 0, 3, 4, 3, true]);
  const before = his(w), done = withFirmBought(w, ME, { country: rival.country, trade: "shop", size: rival.size, owner: "Dock" }, { date: DAY }), after = his(done.world);
  assert.equal(done.world.ventures.ventures.length, 1);
  assert.deepEqual([after.name, after.audience, after.staff], ["Dock", before.audience + rival.venture.audience, before.staff + rival.venture.staff]);
  assert.ok(monthlyIncome(after) > monthlyIncome(before) + rival.makes * 0.8, "it brings what it made");
  assert.equal(fortuneOf(done.world, ME), 9e7 - rival.price);
  assert.match(done.note, /It is Dock now$/);
  // The next one up is another, and one he can't pay for is still named, with what he is short of.
  assert.notEqual(rivalOf(done.world, ME, after, { date: DAY }).venture.name, rival.venture.name);
  const poor = rivalOf(rich("cafe", { audience: 700 }, 5000), ME, his(rich("cafe", { audience: 700 }, 5000)), { date: DAY });
  assert.ok(poor.size === "small" && poor.short === poor.price - 5000);
});
test("places, clients, apps and their payers come together; a maker stays a company of its own; a channel has no rivals", () => {
  const cafe = rich("cafe", { audience: 3000, sites: 4, staff: 24 }, 3e6), bought = withFirmBought(cafe, ME, { country: "United Kingdom", trade: "cafe", size: "small", owner: "Dock" }, { date: DAY });
  assert.equal(his(bought.world).sites, 4 + firmsFor(cafe, { country: "United Kingdom", trade: "cafe", date: DAY })[0].venture.sites);
  const app = rich("app", { audience: 3000000, tiers: [{ name: "Free", price: 0 }, { name: "Premium", price: 5, share: 10 }] }, 2e7), joined = his(withFirmBought(app, ME, { country: "United Kingdom", trade: "app", size: "small", owner: "Dock" }, { date: DAY }).world);
  assert.ok(joined.tiers[1].share > 9 && joined.tiers[1].share < 10 && joined.tiers[0].price === 0);
  const farm = rich("business", { platform: "Food and drink", audience: 200, orders: 1, price: 900 }, 9e6), other = rivalOf(farm, ME, his(farm), { date: DAY });
  assert.equal(other.joins, false);
  assert.equal(withFirmBought(farm, ME, { country: "United Kingdom", trade: "food", size: "small", owner: "Dock" }, { date: DAY }).world.ventures.ventures.length, 2);
  const channel = rich("youtube", { audience: 100000 }, 9e6);
  assert.equal(rivalOf(channel, ME, his(channel), { date: DAY }), null);
  // Bought in another country than his business's, or for a company of the same name, it stays by itself.
  assert.equal(withFirmBought(cafe, ME, { country: "France", trade: "cafe", size: "small", owner: "Dock" }, { date: DAY }).world.ventures.ventures.length, 2);
});
