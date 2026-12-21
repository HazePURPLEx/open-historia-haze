// A company's cash over a window, from what was posted (businessAccounts.js). The business plan, Agent 4.
// Invented test data only.
import test from "node:test";
import assert from "node:assert/strict";
import { companyCashDelta, personalCashDelta, reconcileCompanyCash } from "./businessAccounts.js";
import { resolveBusinessOffer, ownershipOf } from "./businessOffers.js";
import { COMPANY_BOOKS_MOST, fileCharacterReply, fortuneOf, normalizeCharacter, withMoneyIn, withMoneyOut } from "./character.js";
import { normalizeDeals, walkAway } from "./deals.js";
import { normalizeInvestors } from "./investors.js";

const P = "Test Player";
const start = (bank = 1000) => ({
  countryStats: { [P]: { customStats: { fortune: 500 } } },
  character: { settings: { fortuneStat: "fortune" }, businesses: [{ id: "biz-a", name: "Testco Ltd", kind: "software", stake: 90, value: 300000, account: true, bank, status: "running", books: [] }] },
  deals: {
    gifts: [{ company: "Testco Ltd", who: "Pat Example", percent: 10, date: "2016-01-01" }],
    offers: [{ id: "offer-t1", kind: "slice", who: "Example Capital", what: "Testco Ltd", percent: 10, money: 30000, status: "offered", date: "2016-01-03", until: "2016-02-02" }],
    deals: [{ id: "deal-copy", with: "Example Capital", about: "£30,000 for 10% of Testco Ltd", status: "talking", turn: "him", terms: [], offers: {}, history: [], offerId: "offer-t1" }],
  },
});
const bank = (world) => normalizeCharacter(world.character).businesses[0].bank;

// The finance half of the plan's shared check: £1,000 in the company and £500 of his own, 90/10; £200 put in on day
// one; £350 taken and £140 spent in the week; the linked investment refused from either screen.
const week = (refuse) => {
  let world = start();
  const opening = world;
  world = fileCharacterReply(world, "[CHARACTER] business money | name: Testco Ltd | amount: 200 | from: him", { player: P, date: "2016-01-02" }).world;
  world = withMoneyIn(world, P, { amount: 350, text: "Testapp, 7 days", date: "2016-01-08", company: "Testco Ltd", taxable: true }).world;
  world = withMoneyOut(world, P, { amount: 140, text: "Staff and marketing, 7 days", date: "2016-01-08", company: "Testco Ltd", taxable: true }).world;
  world = refuse(world);
  return { opening, world };
};
const fromInvestors = (world) => resolveBusinessOffer(world, { offerId: "offer-t1", decision: "refuse", date: "2016-01-05", player: P }).world;
const fromDeals = (world) => ({ ...world, deals: walkAway(normalizeDeals(world.deals), "deal-copy", { date: "2016-01-05" }) });

test("the shared week: £1,410 in the company, £300 his, £410 more cash, 90/10, no open copy of the offer", () => {
  for (const [screen, refuse] of [["Investors", fromInvestors], ["Deals", fromDeals]]) {
    const { opening, world } = week(refuse);
    assert.equal(bank(world), 1410, screen);
    assert.equal(fortuneOf(world, P), 300, screen);
    assert.equal(companyCashDelta(world, "Testco Ltd", "2016-01-01", "2016-01-08"), 410, screen);
    assert.deepEqual(reconcileCompanyCash(opening, world, "Testco Ltd"), { opening: 1000, credits: 550, debits: 140, closing: 1410, lines: 3, matches: true });
    const owned = ownershipOf(world, "Testco Ltd");
    assert.deepEqual([owned.him, owned.holders.map((one) => [one.who, one.percent])], [90, [["Pat Example", 10]]], screen);
    assert.equal(normalizeInvestors(world.deals).offers[0].status, "refused", screen);
    assert.equal(normalizeDeals(world.deals).deals[0].status, "declined", screen);
    // Read again, and saved and loaded: the same.
    const reloaded = JSON.parse(JSON.stringify(world));
    assert.equal(companyCashDelta(reloaded, "Testco Ltd", "2016-01-01", "2016-01-08"), 410);
    assert.equal(bank(reloaded), 1410);
  }
});

test("the window leaves out its opening date and takes in its closing one", () => {
  const { world } = week(fromInvestors);
  assert.equal(companyCashDelta(world, "Testco Ltd", "2016-01-02", "2016-01-08"), 210, "the day-one transfer is the opening date");
  assert.equal(companyCashDelta(world, "Testco Ltd", "2016-01-01", "2016-01-07"), 200, "only the transfer by the 7th");
  assert.equal(companyCashDelta(world, "Testco Ltd", "2016-01-08", "2016-01-08"), 0);
  assert.equal(companyCashDelta(world, "Testco Ltd", "2016-01-08", "2016-01-01"), null, "backwards");
  assert.equal(companyCashDelta(world, "Nobody Ltd", "2016-01-01", "2016-01-08"), null);
});

test("full books that may have lost the window's start cannot tell it: null, never a part sum", () => {
  const books = Array.from({ length: COMPANY_BOOKS_MOST }, (_, index) => ({ date: `2016-02-${String(index % 28 + 1).padStart(2, "0")}`, text: `line ${index}`, amount: 10 }));
  books.sort((a, b) => a.date.localeCompare(b.date));
  const world = { character: { businesses: [{ name: "Testco Ltd", account: true, bank: 400, books }] } };
  assert.equal(companyCashDelta(world, "Testco Ltd", "2016-01-15", "2016-02-28"), null);
  assert.equal(companyCashDelta(world, "Testco Ltd", "2016-02-01", "2016-02-28"), books.filter((line) => line.date > "2016-02-01").length * 10, "after the oldest kept line, the books are whole");
  const undated = { character: { businesses: [{ name: "Testco Ltd", account: true, bank: 10, books: [{ date: "", text: "old", amount: 10 }] }] } };
  assert.equal(companyCashDelta(undated, "Testco Ltd", "2016-01-01", "2016-02-01"), null);
});

test("what it could not pay is not posted: the books and the balance still agree, and the shortfall shows", () => {
  const opening = start(100);
  const short = withMoneyOut(opening, P, { amount: 140, text: "Staff, 7 days", date: "2016-01-08", company: "Testco Ltd", taxable: true });
  assert.equal(short.paid, 100);
  assert.deepEqual(reconcileCompanyCash(opening, short.world, "Testco Ltd"), { opening: 100, credits: 0, debits: 100, closing: 0, lines: 1, matches: true });
  assert.equal(companyCashDelta(short.world, "Testco Ltd", "2016-01-01", "2016-01-08"), -100);
});

test("a balance changed with no line of its own does not reconcile", () => {
  const opening = start();
  const silent = { ...opening, character: { ...opening.character, businesses: [{ ...opening.character.businesses[0], bank: 1500 }] } };
  assert.equal(reconcileCompanyCash(opening, silent, "Testco Ltd").matches, false);
});

test("his own money over the same window, from his ledger: the £200 he put in", () => {
  const { world } = week(fromInvestors);
  assert.equal(personalCashDelta(world, "2016-01-01", "2016-01-08"), -200);
});
