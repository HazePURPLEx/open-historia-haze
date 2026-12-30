/*! Open Historia — investors, the stock market, big moments and the home that grows: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/investors.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { addGameDays } from "./gameDates.js";
import { acceptOffer, askMore, floatCompany, floatOf, offersComing, publicPart, refuseOffer, seekOffers, settleInvestors, SHARES, skipInvestorsBlock, tradeShares } from "./investors.js";
import { answerPress, momentComing, playedOut, pressComing, settlePress, showBuild, skipPressBlock, throwParty } from "./press.js";
import { momentDue, MOMENTS } from "./moments.js";
import { shareholdersOf } from "./corporation.js";
import { HOME_KINDS, homeFits, homeKindOf } from "./homeRise.js";
import { fileDealReply, normalizeDeals } from "./deals.js";
import { fileCharacterReply, fortuneOf, normalizeCharacter, withCompanyWorths } from "./character.js";
import { boostOf, normalizeVentures, staffNeeded, venturesOwners } from "./ventures.js";
import { personStatValue } from "./person.js";

const P = "Zandar";
const D = "2016-03-01";
const stat = (key, label, kind = "index") => ({ key, label, kind, minimum: 0, ...(kind === "index" ? { maximum: 100 } : {}) });
const world = ({ value = 1000000, fame = 0, fortune = 1000, home = "", builds = [], audience = 2000, deals = {}, stage = "launched", extra = {} } = {}) => ({
  person: { stats: [stat("publicProfile", "Public profile"), stat("connections", "Connections"), stat("fortune", "Fortune", "currency")], values: { publicProfile: fame, connections: 5, fortune } },
  character: normalizeCharacter({ businesses: [{ id: "c1", name: "Z Corpo", status: "running", account: true, bank: 0, value, worthAuto: value, stake: 100 }], builds, possessions: [{ name: "The place", category: "Properties", home: true, ...(home ? { homeKind: home } : {}) }] }),
  ventures: normalizeVentures({ ventures: [{ id: "v1", name: "Z-Call", kind: "app", stage, audience, quality: 90, owner: "Z Corpo", started: "2014-01-01", tiers: [{ name: "Base", price: 5 }], cut: 70 }] }), deals, ...extra,
});
const company = (w) => w.character.businesses[0];
const firstOffer = (w, kind) => { for (let n = 1; n < 60; n += 1) { const from = `2016-03-${String((n % 28) + 1).padStart(2, "0")}`; const to = "2016-06-15"; const found = offersComing(w, from, to).find((offer) => offer.kind === kind); if (found) return { from, to, found }; } return null; };

test("people with money come by what it is worth, and the story is told the same offers", () => {
  assert.deepEqual(offersComing(world({ value: 20000, audience: 5 }), D, "2016-12-01"), [], "nothing to want yet");
  const w = world();
  const { from, to, found } = firstOffer(w, "slice");
  assert.ok(found.percent >= 10 && found.percent <= 20 && found.money > 70000 && found.money < 320000, JSON.stringify(found));
  assert.match(skipInvestorsBlock(w, { player: P, from, to }), new RegExp(`offers ${found.money.toLocaleString("en-GB")} for ${found.percent}% of Z Corpo`));
  const after = settleInvestors(w, from, to, { before: w }).world;
  assert.ok(after.deals.offers.some((offer) => offer.id === found.id && offer.status === "offered"));
  assert.equal(normalizeDeals(after.deals).offers.length, after.deals.offers.length, "kept with his deals");
  assert.equal(offersComing(after, from, to).some((offer) => offer.kind === "slice"), false, "one at a time");
  assert.equal(settleInvestors(after, to, "2016-12-30", { before: after }).world.deals.offers.find((offer) => offer.id === found.id).status, "gone", "it does not wait for ever");
  const days = (one) => { let sum = 0; for (let n = 1; n <= 28; n += 1) sum += offersComing(one, `2016-02-${String(n).padStart(2, "0")}`, "2016-03-05").filter((offer) => offer.kind === "slice").length; return sum; };
  assert.ok(days(seekOffers(w, "Z Corpo")) > days(w), "sooner where he looks for them");
});

test("he takes it into the company or his own pocket, asks for more once, or refuses", () => {
  const w = { ...world(), deals: { offers: [{ id: "o1", kind: "slice", who: "The Halloran Fund", what: "Z Corpo", percent: 10, money: 100000, date: D, until: "2016-03-31" }] } };
  const firm = acceptOffer(w, "o1", { date: D, player: P });
  assert.deepEqual([company(firm).stake, company(firm).bank, company(firm).taxable || 0, firm.deals.offers[0].status], [90, 100000, 0, "accepted"]);
  const own = acceptOffer(w, "o1", { date: D, player: P, into: "him" });
  assert.deepEqual([company(own).bank, fortuneOf(own, P)], [0, 101000]);
  assert.equal(refuseOffer(w, "o1").deals.offers[0].status, "refused");
  const little = askMore(w, "o1", 105000).deals.offers[0];
  assert.deepEqual([little.money, little.final], [105000, true]);
  assert.deepEqual([askMore(w, "o1", 900000).deals.offers[0].money, askMore(askMore(w, "o1", 900000), "o1", 101000).deals.offers[0].money], [100000, 100000], "once");
  const said = fileDealReply(w, "Done.\n[INVESTOR] accept | who: The Halloran Fund | into: company", { date: D, player: P });
  assert.deepEqual([company(said.world).stake, said.reply], [90, "Done."]);
  assert.equal(fileDealReply(w, "[INVESTOR] accept | who: The Halloran Fund", { date: D, player: P, maySign: false }).changed, false, "nobody else says yes for him");
});

test("a whole app sold pays out, goes with its deals, and is no longer his to earn from", () => {
  const w = { ...world({ audience: 20000 }), deals: { deals: [{ id: "d1", with: "Booking.com", venture: "Z-Call", status: "accepted", signed: "2016-01-01", pay: { amount: 10 } }], offers: [{ id: "o2", kind: "whole", who: "Corvane Group", what: "Z-Call", money: 5000000, date: D, until: "2016-03-31" }] } };
  const sold = acceptOffer(w, "o2", { date: D, player: P });
  assert.deepEqual([sold.ventures.ventures[0].stage, sold.ventures.ventures[0].soldTo, company(sold).bank, sold.deals.deals[0].status], ["closed", "Corvane Group", 5000000, "ended"]);
  assert.ok(firstOffer(world({ audience: 20000 }), "whole"), "somebody wants one that pays");
});

test("floated, its price moves every skip about what it is worth, and his shares are bought and sold at it", () => {
  assert.equal(floatCompany(world(), "Z Corpo", 20, { date: D, player: P }).deals.floats, undefined, "too small");
  let w = floatCompany(world({ value: 10000000, audience: 40000 }), "Z Corpo", 20, { date: D, player: P });
  assert.deepEqual([company(w).stake, company(w).bank, floatOf(w, "Z Corpo").price], [80, 2000000, 1]);
  const seen = [];
  let from = D;
  for (const to of ["2016-04-01", "2016-05-01", "2016-06-01", "2016-07-01", "2016-08-01", "2016-09-01"]) {
    w = withCompanyWorths(w, { date: to }).world;
    w = settleInvestors(w, from, to, { before: w }).world;
    from = to;
    const one = floatOf(w, "Z Corpo");
    seen.push(one.price);
    assert.ok(Math.abs(company(w).value - one.price * SHARES) < 1000);
    assert.ok(one.mood > 0.5 && one.mood < 2);
    assert.ok(Math.abs(one.base - 40000 * 5 * 0.7 * 60) < 400000, `its own worth is never compounded: ${one.base}`);
  }
  assert.ok(new Set(seen).size >= 5, seen.join());
  const sold = tradeShares(w, "Z Corpo", -10, { date: from, player: P });
  assert.equal(company(sold).stake, 70);
  assert.ok(Math.abs(fortuneOf(sold, P) - 1000 - floatOf(w, "Z Corpo").price * SHARES * 0.1) < 1);
  assert.equal(tradeShares(w, "Z Corpo", 10, { date: from, player: P }), w, "he cannot buy what he cannot pay for");
  // A worth he set himself is not run away with either.
  const his = world({ value: 90000000, audience: 10 });
  let own = floatCompany({ ...his, character: { ...his.character, businesses: his.character.businesses.map((b) => ({ ...b, worthAuto: 0 })) } }, "Z Corpo", 10, { date: D, player: P });
  for (const to of ["2016-04-01", "2016-05-01", "2016-06-01"]) own = settleInvestors(withCompanyWorths(own, { date: to }).world, D, to, { before: own }).world;
  assert.equal(floatOf(own, "Z Corpo").base, 90000000);
});

test("a big moment comes once, when his numbers reach it, and waits for his yes", () => {
  assert.equal(momentDue({ fame: 0, worth: 0, users: 0, quality: 0, built: true, mark: 1, size: "robot" }), "");
  const w = world({ fame: 22, value: 0, builds: [{ name: "Regent", size: "robot", mark: 1, status: "ready" }] });
  const asked = momentComing(w, { player: P, date: D });
  assert.deepEqual([asked.size, asked.build, asked.venture], ["inventor", "Regent", "Z-Call"]);
  assert.match(skipPressBlock(w, { player: P, to: D }), /invited to London Young Inventor of the Year/);
  const after = settlePress(w, D, { before: w, player: P }).world;
  assert.equal(after.deals.press[0].status, "asked");
  assert.equal(pressComing(after, "2016-06-01").length, 0, "it is his to answer");
  assert.equal(settlePress(after, "2016-04-01", { before: after, player: P }).world.deals.press.length, 1, "once");
  const yes = answerPress(after, after.deals.press[0].id, true, { date: D });
  assert.match(skipPressBlock(playedOut(yes, after.deals.press[0].id), { player: P, to: "2016-04-01" }), /has lived its night already/);
  const done = settlePress(yes, "2016-04-01", { before: yes, player: P });
  assert.ok(["bad", "fine", "good", "great"].includes(done.world.deals.press[0].verdict));
  const listed = { ...w, deals: { press: Array.from({ length: 30 }, (_, n) => ({ id: `l${n}`, kind: "moment", size: "richlist", outlet: "The Rich List", status: "waiting", sure: true, date: D })) } };
  assert.ok(pressComing(listed, D).every((one) => one.verdict !== "bad"), "nobody fails to be on a list they are on");
  assert.ok(Object.values(MOMENTS).every((moment) => moment.title && moment.days > 0));
  assert.deepEqual(normalizeDeals(after.deals).moments, ["inventor"]);
});

test("a better home: bigger parties, bigger builds, and more from his people", () => {
  assert.equal(homeKindOf(world().character), "room");
  const party = (home, fortune) => throwParty(world({ home, fortune }), { mention: "Z-Call" }, { date: D, player: P });
  assert.equal(fortuneOf(party("", 1000), P), 850, "paid as it is set");
  assert.equal(party("tower", 1000).deals.press, undefined, "not one he cannot pay for");
  const called = party("", 1000);
  assert.equal(fortuneOf(answerPress(called, called.deals.press[0].id, false, { date: D, player: P }), P), 1000, "and given back where he calls it off");
  const brings = (home) => { let sum = 0; for (let n = 0; n < 40; n += 1) { const w = { ...world({ home }), deals: { press: [{ id: `p${n}`, kind: "party", size: home || "room", venture: "Z-Call", status: "waiting", date: D }] } }; const after = settlePress(w, D, { before: w, player: P }).world; sum += personStatValue(after, "Public profile") + personStatValue(after, "Connections") - 5; } return sum / 40; };
  assert.ok(brings("") < brings("warehouse") && brings("warehouse") < brings("tower") && brings("tower") < brings("island"));
  assert.deepEqual([homeFits(world().character, "machine"), homeFits(world().character, "giant"), homeFits(world({ home: "tower" }).character, "giant"), homeFits(world({ home: "tower" }).character, "colossus"), homeFits(world({ home: "island" }).character, "colossus")], [true, false, true, false, true]);
  const refused = fileCharacterReply(world({ fortune: 9e6 }), "[CHARACTER] build add | name: Goliath | does: walks | size: giant", { player: P, date: D });
  assert.equal(normalizeCharacter(refused.world.character).builds, undefined);
  assert.ok(refused.notes.some((note) => /needs a warehouse/.test(note)), refused.notes.join());
  const moved = fileCharacterReply(world({ fortune: 1e6 }), `[CHARACTER] item add | name: The Foundry | category: Properties | location: London | price: ${HOME_KINDS.warehouse.cost} | value: ${HOME_KINDS.warehouse.cost} | upkeep: 18000 | home: yes | kind of place: warehouse`, { player: P, date: D });
  assert.equal(homeKindOf(moved.world.character), "warehouse");
  assert.equal(fortuneOf(moved.world, P), 550000);
  const big = { kind: "app", stage: "launched", audience: 50000, owner: "Z Corpo" };
  const needs = (home) => staffNeeded(big, boostOf(big, venturesOwners(world({ home }), P)));
  assert.deepEqual([needs(""), needs("warehouse"), needs("tower")], [10, 8, 6]);
  assert.equal(showBuild(world({ builds: [{ name: "Goliath", size: "giant", mark: 1, status: "ready" }] }), { build: "Goliath", place: "stage" }, { date: D }).deals.press.length, 1);
});

test("he buys back only what the public holds: a gift and an investor's slice are never taken (B-7)", () => {
  const start = world({ value: 10000000, fortune: 50000000, deals: { gifts: [{ company: "Z Corpo", who: "Sophie Test", percent: 20 }], offers: [{ id: "o1", kind: "slice", who: "Example Capital", what: "Z Corpo", percent: 10, share: 10, money: 1000, status: "accepted", date: D }] } });
  start.character.businesses[0].stake = 70;
  const of = (w) => Object.fromEntries(shareholdersOf(w, "Z Corpo", P).map((row) => [row.kind, row.percent]));
  // New shares, the company paid: everyone's part shrinks alike, and the public has what was paid for.
  const listed = floatCompany(start, "Z Corpo", 20, { date: D, player: P });
  assert.deepEqual(of(listed), { him: 56, public: 20, gift: 16, investor: 8 });
  assert.equal(company(listed).bank, 2000000);
  assert.equal(publicPart(listed.deals, company(listed)), 20);
  const bought = tradeShares(listed, "Z Corpo", 100, { date: D, player: P });
  assert.deepEqual(of(bought), { him: 76, gift: 16, investor: 8 });
  assert.equal(tradeShares(bought, "Z Corpo", 5, { date: D, player: P }), bought, "nothing left to buy");
  // For his own pocket: that much of the whole, out of his part alone.
  const own = floatCompany(start, "Z Corpo", 20, { date: D, player: P, into: "him" });
  assert.deepEqual(of(own), { him: 50, public: 20, gift: 20, investor: 10 });
  assert.equal(Math.round(fortuneOf(own, P)), 52000000);
  start.character.businesses[0] = { ...start.character.businesses[0], stake: 15 };
  const small = floatCompany(start, "Z Corpo", 40, { date: D, player: P, into: "him" });
  assert.deepEqual([company(small).stake, Math.round(fortuneOf(small, P))], [0, 51500000], "never more than he has");
});

test("one that came and ran out within the same skip is gone when it ends, and doesn't wait for an answer", () => {
  const w = world(), { from, found } = firstOffer(w, "slice"), of = (to) => settleInvestors(w, from, to, { before: w }).world.deals.offers.find((offer) => offer.id === found.id).status;
  assert.equal(of(found.until), "offered", "on its last day it is still open"); assert.equal(of(addGameDays(found.until, 1)), "gone"); assert.equal(of(addGameDays(from, 365)), "gone");
});
